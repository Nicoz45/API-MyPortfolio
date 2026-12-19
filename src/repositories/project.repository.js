import Project from "../Models/Project.model.js";
import User from "../Models/User.model.js";

class ProjectRepository {
    static async createProject(project_data) {
        try {
            const projectCreated = await Project.create(project_data)
            return projectCreated
        } catch (error) {
            throw new Error(`Error creating project: ${error.message}`)
        }
    }

    static async getProjectById(projectId) {
        try {
            const project = await Project.findById(projectId).populate("owner", "username email");
            return project;
        } catch (error) {
            throw new Error(`Error getting project: ${error.message}`);
        }
    }

    static async getProjectsByOwner(ownerId) {
        try {
            const projects = await Project.find({ owner: ownerId, visibility: "public" }).populate("owner", "username email")
            return projects
        } catch (error) {
            throw new Error(`Error getting projects by owner: ${error.message}`)
        }
    }

    static async getMyProjects(ownerId) {
        try {
            const myProjects = await Project.find({ owner: ownerId })
                .populate("owner", "username email")
            return myProjects
        } catch (error) {
            throw new Error(`Error getting projects: ${error.message}`)
        }
    }

    static async getPublicProjects(page = 1, limit = 10) {
        try {
            const skip = (page - 1) * limit
            // 
            // Para paginar correctamente, necesitamos el total de proyectos públicos para calcular el total de páginas
            // Sin embargo, para optimizar la consulta, podemos ejecutar ambas operaciones (contar y obtener) en paralelo usando Promise.all
            // Esto evita hacer dos consultas secuenciales a la base de datos, lo que mejora el rendimiento
            // Primero obtenemos el total de proyectos públicos
            // Luego obtenemos la página actual de proyectos públicos usando skip y limit para paginar correctamente
            // De esta forma, podemos retornar tanto los proyectos como el total en una sola respuesta, lo que facilita la implementación de la paginación en el frontend
            const [projects, total] = await Promise.all([
                Project.find({ visibility: "public" })
                    .populate("owner", "username email")
                    .skip(skip)
                    .limit(limit),
                Project.countDocuments({ visibility: "public" })
            ])

            return { projects, total, page, limit, totalPages: Math.ceil(total / limit) }
        } catch (error) {
            throw new Error(`Error getting public projects: ${error.message}`)
        }
    }

    static async updateProject(projectId, updateData) {
        try {
            const projectUpdated = await Project.findByIdAndUpdate(projectId, updateData, { returnDocument: "after", runValidators: true })
            return projectUpdated
        } catch (error) {
            throw new Error(`Error updating project: ${error.message}`)
        }
    }

    static async deleteProject(projectId) {
        try {
            const projectDeleted = await Project.findByIdAndDelete(projectId)
            return projectDeleted
        } catch (error) {
            throw new Error(`Error deleting project: ${error.message}`)
        }
    }

    static async addStar(projectId, userId) {
        try {
            const project = await Project.findByIdAndUpdate(
                projectId,
                {
                    $inc: { stars: 1 },
                    $addToSet: { starredBy: userId }
                },
                { returnDocument: "after" }
            );
            return project
        } catch (error) {
            throw new Error(`Error adding star: ${error.message}`)
        }
    }

    static async removeStar(projectId, userId) {
        try {
            const project = await Project.findByIdAndUpdate(
                projectId,
                {
                    $inc: { stars: -1 }, $pull: { starredBy: userId }
                },
                { returnDocument: "after" }
            )
            return project
        } catch (error) {
            throw new Error(`Error removing star: ${error.message}`)
        }
    }

    static async findByTechStack(technology) {
        try {
            const projects = await Project.find({ techStack: technology, visibility: "public" }).populate("owner", "username email")
            return projects
        } catch (error) {
            throw new Error(`Error finding projects by tech: ${error.message}`)
        }
    }

    static async searchPublicProjects(searchTerm, limit = 10) {
        try {
            const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
            const regex = new RegExp(escapedTerm, "i")

            const matchingOwners = await User.find({
                active: true,
                "preferences.profileVisibility": "public",
                username: regex
            }).select("_id")

            const projects = await Project.find({
                visibility: "public",
                $or: [
                    { title: regex },
                    { techStack: regex },
                    { owner: {$in: matchingOwners.map(owner => owner._id)} }
                ]
            }).populate("owner", "username fullName avatar")
                .sort({ updatedAt: -1 })
                .limit(limit)

            return projects
        } catch (error) {
            throw new Error(`Error searching public projects: ${error.message}`)
        }
    }
}

export default ProjectRepository
import { Router } from "express";
import { authenticateUser, optionalAuth, requiredVerifiedEmail } from "../middlewares/authMiddleware.js";
import { canModifyProject, canViewProject, checkProjectLimits, loadProject } from "../middlewares/project.middleware.js";
import ProjectController from "../controllers/project.controller.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { createProjectSchema, updateProjectSchema } from "../schemas/project.schema.js";
import { searchQuerySchema } from "../schemas/search.schema.js";
import { Query } from "mongoose";


export const projectRoutes = Router()

// Públicas - no requieren autenticación
projectRoutes.get("/public", ProjectController.getPublicProjects)
projectRoutes.get("/search",
    validateRequest(searchQuerySchema, {location: Query}),
    ProjectController.searchPublicProjects
)
projectRoutes.get("/tech/:tech", ProjectController.getProjectsByTech)
// opcionalmente buscar por dueño
projectRoutes.get("/owner/:owner", ProjectController.getByOwner)

projectRoutes.get("/mine",
    authenticateUser,
    ProjectController.getMyProjects
)
// GET / :id > carga el proyecto, verifica visibilidad
projectRoutes.get("/:id",
    optionalAuth,
    loadProject,
    canViewProject,
    ProjectController.getById
)

// Creación y modificación requieren usuario autenticado */
projectRoutes.post("/",
    authenticateUser,
    requiredVerifiedEmail,
    checkProjectLimits,
    validateRequest(createProjectSchema),
    ProjectController.createProject
)

projectRoutes.put("/:id",
    authenticateUser,
    requiredVerifiedEmail,
    loadProject,
    canModifyProject,
    validateRequest(updateProjectSchema),
    ProjectController.updateProject
)

projectRoutes.delete("/:id",
    authenticateUser,
    requiredVerifiedEmail,
    loadProject,
    canModifyProject,
    ProjectController.deleteProject
)

// Star / unstar
projectRoutes.post("/:id/star",
    authenticateUser,
    requiredVerifiedEmail,
    loadProject,
    canViewProject,
    ProjectController.toggleStar
)



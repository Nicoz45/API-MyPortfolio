export const serializePublicProject = (project) => {
    return {
        _id: project._id,
        owner: project.owner,
        title: project.title,
        description: project.description,
        techStack: project.techStack,
        stars: project.stars,
        repositoryLink: project.repositoryLink,
        liveDemoLink: project.liveDemoLink
    }
}
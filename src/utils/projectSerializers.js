const serializePublicProject = (project) => {
    return {
        owner: project.owner,
        title: project.title,
        description: project.description,
        techStack: project.techStack,
        stars: project.stars,
        repositoryLink: project.repositoryLink,
        liveDemoLink: project.liveDemoLink
    }
}
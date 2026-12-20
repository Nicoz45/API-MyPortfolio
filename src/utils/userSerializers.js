
export const serializeOwnProfile = (user) => {
    return {
        _id: user._id,
        fullName: user.fullName,
        bio: user.bio,
        avatar: user.avatar,
        website: user.website,
        github: user.github,
        linkedin: user.linkedin,
        preferences: {
            emailNotifications: user.preferences?.emailNotifications ?? true,
            profileVisibility: user.preferences?.profileVisibility ?? 'public'
        },
        email: user.email,
        username: user.username,
        verified_email: user.verified_email,
        role: user.role
    }
}

export const serializePublicProfile = (user) => {
    return{
        fullName: user.fullName,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        website: user.website,
        github: user.github,
        linkedin: user.linkedin
    }
}
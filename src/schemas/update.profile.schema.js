import joi from "joi"

const urlRule = joi.string()
    .uri({ scheme: ['http', 'https'] })
    .allow('', null)
    .message('Enter a valid http or https URL')

export const updateProfileSchema = joi.object({
    fullName: joi.string()
        .min(2)
        .max(100)
        .allow('', null)
        .trim()
        .messages({
            'string.min': 'Full Name must be at least 2 characters long',
            'string.max': 'Full Name must be at most 100 characters long'
        }),
    bio: joi.string()
        .max(500)
        .allow('', null)
        .trim()
        .messages({
            'string.max': 'Bio must be at most 500 characters long'
        }),
    avatar: urlRule,
    website: urlRule,
    github: urlRule,
    linkedin: urlRule,
    preferences: joi.object({
        emailNotifications: joi.boolean()
            .required(),
        profileVisibility: joi.string()
            .valid('public', 'private')
            .required()
    })
}).min(1)
import joi from "joi";

export const searchQuerySchema = joi.object({
    query: joi.string().trim().min(2).max(100).required(),
    limit: joi.number().integer().min(1).max(20).default(10)
}).unknown(false)
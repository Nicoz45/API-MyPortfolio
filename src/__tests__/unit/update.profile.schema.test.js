import {describe, expect, test} from "@jest/globals"
import express from "express"
import request from "supertest"
import { validateRequest } from "../../middlewares/validateRequest.js"
import { updateProfileSchema } from "../../schemas/update.profile.schema"

const app = express()
app.use(express.json())
app.put("/profile", validateRequest(updateProfileSchema), (req, res) => {
    res.status(200).json({ok: true})
})

describe("updateProfileSchema", () => {
    test("acepta una actualizacion parcial y recorta espacios", () =>{
        const {error, value} = updateProfileSchema.validate({
            fullName: " Nico "
        })

        expect(error).toBeUndefined()
        expect(value.fullName).toBe("Nico")
    })

    test("rechaza un objeto vacio", () => {
        const {error} = updateProfileSchema.validate({})

        expect(error).toBeDefined()
    })

    test("rechaza una URL invalida", () => {
        const {error} = updateProfileSchema.validate({
            website: "url-invalida"
        })

        expect(error).toBeDefined()
    })

    test("responde 400 si preferences tiene una sola clave", async () => {
        const response = await request(app)
            .put("/profile")
            .send({preferences: {emailNotifications: true}})

        console.log(`HTTP ${response.status} - ${response.body.message}`, response.body.errors)
        expect(response.status).toBe(400)
    })

    test("responde 400 si preferences esta vacio", async () => {
        const response = await request(app)
            .put("/profile")
            .send({preferences: {}})

        console.log(`HTTP ${response.status} - ${response.body.message}`, response.body.errors)
        expect(response.status).toBe(400)
    })

    test("acepta preferences con ambas claves validas", async () => {
        const response = await request(app)
            .put("/profile")
            .send({
                preferences: {
                    emailNotifications: true,
                    profileVisibility: "public"
                }
            })

        expect(response.status).toBe(200)
        expect(response.body.ok).toBe(true)
    })
})
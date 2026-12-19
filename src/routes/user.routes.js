import {Router} from "express";
import { authenticateUser, requiredMinRole } from "../middlewares/authMiddleware.js";
import { ROLES } from "../constants/roles.constants.js";
import UserController from "../controllers/user.controller.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { createUserSchema } from "../schemas/auth.schema.js";
import { updateProfileSchema } from "../schemas/update.profile.schema.js";
import { searchQuerySchema } from "../schemas/search.schema.js";

export const userRoutes = Router();

console.log("✅ user Routes initialized");

userRoutes.get("/search",
    validateRequest(searchQuerySchema, {location: "query"}),
    UserController.searchPublicUsers
)

// solo admins pueden ver/crear/borrar usuarios directamente
userRoutes.post("/", 
    authenticateUser,
    requiredMinRole(ROLES.ADMIN),
    validateRequest(createUserSchema),
    UserController.createUser
)

userRoutes.get("/", 
    authenticateUser,
    requiredMinRole(ROLES.ADMIN),
    UserController.getAll
)

userRoutes.get("/email/:email",
    authenticateUser,
    requiredMinRole(ROLES.MOD),
    UserController.getByEmail
)

// eL GET por username va a ser publico (portafolio)
userRoutes.get("/username/:username",
    UserController.getByUsername
)

userRoutes.get("/me", 
    authenticateUser,
    UserController.getMyProfile
)

userRoutes.get("/:user_id",
    authenticateUser,
    UserController.getById
)

userRoutes.put("/me",
    authenticateUser,
    validateRequest(updateProfileSchema),
    UserController.updateMyProfile
)

userRoutes.delete("/:user_id",
    authenticateUser,
    requiredMinRole(ROLES.ADMIN),
    UserController.deleteById
)



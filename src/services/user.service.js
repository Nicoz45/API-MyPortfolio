import UserRepository from "../repositories/user.repository.js";
import { ServerError } from "./Error.service.js";
import mongoose from "mongoose";
import bcrypt from "bcrypt"
import { ROLES } from "../constants/roles.constants.js";

class UserService {
    static async createUser(userData) {
        try {
            if (!userData || typeof userData !== "object" || Array.isArray(userData)) {
                throw new ServerError(400, "User data is required");
            }

            const { email, username, password } = userData
            const role = userData.role || ROLES.USER

            const permittedRoles = Object.values(ROLES)

            if(!permittedRoles.includes(role)){
                throw new ServerError(400, "Invalid Role")
            }

            const existingEmail = await UserRepository.getByEmail(email);
            if (existingEmail) {
                throw new ServerError(400, "Email already in use");
            }

            const existingUsername = await UserRepository.getByUsername(username);
            if (existingUsername) {
                console.error(400, "Username already in use")
                throw new ServerError(400, "Username already in use");
            }

            const hashedPassword = await bcrypt.hash(password, 12)

            const userCreated = await UserRepository.createUser({
                username: username,
                email: email,
                passwordHash: hashedPassword,
                role: role,
                verified_email: true
            });
            return userCreated;
        } catch (error) {
            if (error instanceof ServerError) {
                throw error;
            }
            console.error("Unexpected error in UserService.createUser:", error);
            throw new ServerError(500, error.message || "Error creating user");
        }
    }

    static async getById(user_id) {
        try {
            const userFound = await UserRepository.getById(user_id);
            if (!userFound) {
                throw new ServerError(404, "The User ID does not exist");
            }
            return userFound;
        } catch (error) {
            if (error instanceof ServerError) {
                throw error;
            }
            console.error("Unexpected error in UserService.getById:", error);
            throw new ServerError(500, error.message || "Error getting user by ID");
        }
    }

    static async getAllUsers() {
        try {
            const allUsers = await UserRepository.getAll();
            return allUsers;
        } catch (error) {
            if (error instanceof ServerError) {
                throw error;
            }
            console.error("Unexpected error in UserService.getAllUsers:", error);
            throw new ServerError(500, error.message || "Error getting all users");
        }
    }

    static async getByEmail(email) {
        try {
            if (!email) {
                throw new ServerError(400, "Email is required");
            }
            const userFound = await UserRepository.getByEmail(email);
            return userFound;
        } catch (error) {
            if (error instanceof ServerError) {
                throw error;
            }
            console.error("Unexpected error in UserService.getByEmail:", error);
            throw new ServerError(500, error.message || "Error getting user by email");
        }
    }

    static async getByUsername(username) {
        try {
            if (!username) {
                throw new ServerError(400, "Username is required");
            }
            const userFound = await UserRepository.getByUsername(username)

            if(!userFound){
                throw new ServerError(404, "User not found")
            }

            if(userFound.preferences?.profileVisibility === "private"){
                throw new ServerError(404, "User not found")
            }

            return userFound
        } catch (error) {
            if (error instanceof ServerError) {
                throw error
            }
            console.error("Unexpected error in UserService.getByUsername:", error);
            throw new ServerError(500, error.message || "Error getting user by username");
        }
    }

    static async searchPublicUsers(searchTerm, limit){
        try {
            return await UserRepository.searchPublicUsers(searchTerm, limit)
        } catch (error) {
            if(error instanceof ServerError){
                throw error
            }
            console.error("Unexpected error in UserService.getByUsername:", error)
            throw new ServerError(500, error.message || "Error searching public users")
        }
    }

    static async deleteUserById(user_id) {
        try {
            if (!mongoose.Types.ObjectId.isValid(user_id)) {
                console.error("Invalid user ID")
                throw new ServerError(400, "Invalid user ID");
            }
            const userToDelete = await UserRepository.getById(user_id);
            if (!userToDelete) {
                throw new ServerError(404, "User not found");
            }
            await UserRepository.deleteById(user_id);
            return userToDelete;
        } catch (error) {
            if (error instanceof ServerError) {
                throw error;
            }
            console.error("Unexpected error in UserService.deleteUserById:", error);
            throw new ServerError(500, error.message || "Error deleting user");
        }
    }

    static async updateUser(user_id, update_user) {
        try {
            if (!mongoose.Types.ObjectId.isValid(user_id)) {
                throw new ServerError(400, "Invalid user ID");
            }
            if (!update_user || typeof update_user !== "object" || Array.isArray(update_user)) {
                throw new ServerError(400, "Update data is required");
            }

            const userUpdated = await UserRepository.updateById(user_id, update_user);
            if (!userUpdated) {
                throw new ServerError(404, "User not found");
            }
            return userUpdated;
        } catch (error) {
            if (error instanceof ServerError) {
                throw error;
            }
            console.error("Unexpected error in UserService.updateUser:", error);
            throw new ServerError(500, error.message || "Error updating user");
        }
    }
}

export default UserService;

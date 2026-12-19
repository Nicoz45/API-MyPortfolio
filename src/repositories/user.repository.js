import User from "../Models/User.model.js";

class UserRepository {
    static async createUser(userData) {
        try {
            const user = await User.create(userData)
            console.log("User created:", user)
            return user
        } catch (error) {
            console.error("Error creating user:", error)
            throw new Error("Could not create user")
        }
    }

    static async getById(user_id) {
        try {
            const userFound = await User.findById(user_id)
            return userFound
        } catch (error) {
            console.error("Error getting user by ID:", error)
            throw new Error("Could not get user by ID")
        }
    }

    static async getAll() {
        try {
            const allUsers = await User.find({ active: true })
            return allUsers
        } catch (error) {
            console.error("Error getting all users:", error)
            throw new Error("Could not get all users")
        }
    }

    static async getByEmail(email, { includePasswordHash = false } = {}) {
        try {
            const query = User.findOne({ email: email, active: true })
            if (includePasswordHash) query.select("+passwordHash")
            const userFound = await query
            return userFound
        } catch (error) {
            console.error("Error getting user by email:", error)
            throw new Error("Could not get user by email")
        }
    }

    static async getByUsername(username, { includePasswordHash = false } = {}) {
        try {
            const query = User.findOne({ username: username, active: true })
            if (includePasswordHash) query.select("+passwordHash")
            const userFound = await query
            return userFound
        } catch (error) {
            console.error("Error getting user by username:", error)
            throw new Error("Could not get user by username")
        }
    }

    static async deleteById(user_id) {
        try {
            const result = await User.findByIdAndDelete(user_id)
            return result
        } catch (error) {
            console.error("Error deleting user by ID:", error)
            throw new Error("Could not delete user by ID")
        }
    }

    static async updateById(user_id, update_data) {
        try {
            const userUpdated = await User.findByIdAndUpdate(user_id, update_data, { returnDocument: "after", runValidators: true })
            return userUpdated
        } catch (error) {
            console.error("Error updating user by ID:", error)
            throw new Error("Could not update user by ID")
        }
    }

    static async searchPublicUsers(searchTerm, limit = 10) {
        try {
            const escapedTerm = searchTerm.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
            const regex = new RegExp(escapedTerm, "i")

            const users = await User.find({
                active: true,
                "preferences.profileVisibility": "public",
                $or: [
                    { username: regex },
                    { fullName: regex }
                ]
            }).select("username fullName avatar bio website github linkedin")
                .sort({username: 1 })
                .limit(limit)

            return users
        } catch (error) {
            console.error("Error searching public users", error)
            throw new Error("Could not search public users")
        }
    }
}

export default UserRepository
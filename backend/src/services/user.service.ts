import { UserModel } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import type { IUser } from "../types/index.js";

export const getUser = (email: string) => {
    return UserModel.findOne({ email })
};

export const createUser = (user: Partial<IUser>) => {
    if (!user.name || !user.email) throw new ApiError(400, "Name and email are required");
    return UserModel.create(user);
}

export const updateUser = (userId: string, updateData: Partial<IUser>) => {
    if (!userId) throw new ApiError(400, "User ID is required for update");
    if (!updateData || Object.keys(updateData).length === 0) throw new ApiError(400, "Update data is required");
    return UserModel.updateOne({ _id: userId }, { $set: updateData });
}
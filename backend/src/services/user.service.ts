import { UserModel } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";

interface IUser {
    name: string;
    email: string;
    picture: string;
}

export const getUser = (email: string) => {
    return UserModel.findOne({ email })
};

export const createUser = (user: IUser) => {
    if (!user.name || !user.email) throw new ApiError(400, "Name and email are required");
    return UserModel.create(user);
}
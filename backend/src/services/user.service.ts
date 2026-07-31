import { UserModel } from "../models/user.model.js";

export const getUser = (email: string) => {
    return UserModel.findOne({ email })
};
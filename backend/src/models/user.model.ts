import { Schema, model } from 'mongoose';
import type { IUser } from '../types/index.js';

const userSchema = new Schema<IUser>({
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    profilePicture: { type: String, required: false },
    fav_games: [{
        name: { type: String, required: false },
        level: { type: Number, required: false }
    }],
}, { timestamps: true });

export const UserModel = model<IUser>('User', userSchema);
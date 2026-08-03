import { Schema, model } from 'mongoose';
import type { IUser } from '../types/index.js';

const userSchema = new Schema<IUser>({
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    profilePicture: { type: String, required: false },
    fav_games: [{
        _id: false,
        name: {
             type: String,
             trim: true,
            },
        level: {
            type: Number,
            min: 1,
        }
    }],
}, { timestamps: true });

export const UserModel = model<IUser>('User', userSchema);
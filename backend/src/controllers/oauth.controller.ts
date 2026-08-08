import type { Request, Response } from 'express';
import { verifyFirebaseToken } from '../services/firebase.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createUser, getUser } from '../services/user.service.js';
import { signAccessToken } from '../utils/jwt.js';

export const handleGoogleLogin = asyncHandler(
    async (req: Request, res: Response) => {
        const { token } = req.body;

        if (!token) throw new ApiError(400, "Token is required")

        const decoded = await verifyFirebaseToken(token);

        if (!decoded.email) throw new ApiError(400, "Email is required")

        let user = await getUser(decoded.email);

        const payload = {
            name: decoded.name,
            email: decoded.email,
            picture: decoded.picture || ""
        }

        if (!user) {
            const newUser = await createUser(payload);
            user = newUser;
        }

        const accessToken = signAccessToken({ userId: user._id.toString() });

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        });

        res.status(200).json(new ApiResponse(200, "Login successful", { ...user.toObject(), accessToken }));
    }
)

export const handleLogout = asyncHandler(
    async (req: Request, res: Response) => {
        res.clearCookie('accessToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        });

        res.status(200).json(new ApiResponse(200, "logout successfull"));
    }
)
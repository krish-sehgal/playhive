import type { NextFunction, Request, Response } from 'express';
import { verifyFirebaseToken } from '../services/firebase.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getUser } from '../services/user.service.js';

export const handleGoogleLogin = asyncHandler(
    async (req: Request, res: Response) => {
        const { token } = req.body;

        if (!token) throw new ApiError(400, "Token is required")

        const userInfo = await verifyFirebaseToken(token);

        if (!userInfo.email) throw new ApiError(400, "Email is required")

        const userInDb = await getUser(userInfo.email);

        if (!userInDb) throw new ApiError(400, "Email is required")

        res.status(200).json(new ApiResponse(200, "Login successful", userInDb));
    }
)
import type { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';

export const getMe = asyncHandler(
    async (req: Request, res: Response) => {
        const user = req.user;
        res.json(new ApiResponse(200, "User data retrieved successfully", user));
    }
)
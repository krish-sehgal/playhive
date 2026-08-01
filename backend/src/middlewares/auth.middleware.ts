import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/jwt.js';
import type { Request, Response, NextFunction } from 'express';

const authMiddleware = asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
        const token =
            req.cookies.accessToken ??
            (req.headers.authorization?.startsWith("Bearer ")
                ? req.headers.authorization.substring(7)
                : undefined);

        if (!token) {
            throw new ApiError(401, 'Access token is missing.');
        }

        const decoded = verifyAccessToken(token);

        if (!decoded || !decoded.userId) {
            throw new ApiError(401, 'Invalid access token.');
        }

        req.user = decoded;

        next();
    }
);

export default authMiddleware;

import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError.js';

const ACCESS_TOKEN_TTL = '15m';

export interface JwtPayload {
    userId: string;
}

function getAccessSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new ApiError(500, 'JWT_SECRET is not set in environment variables.');
    return secret;
}

export function signAccessToken(payload: JwtPayload): string {
    return jwt.sign(payload, getAccessSecret(), { expiresIn: ACCESS_TOKEN_TTL });
}

export function verifyAccessToken(token: string): JwtPayload {
    return jwt.verify(token, getAccessSecret()) as JwtPayload;
}
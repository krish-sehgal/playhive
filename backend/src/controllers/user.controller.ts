import type { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import { updateUser } from '../services/user.service.js';

export const getMe = asyncHandler(
    async (req: Request, res: Response) => {
        const user = req.user;
        res.json(new ApiResponse(200, "User data retrieved successfully", user));
    }
)

export const updateGames = asyncHandler(
    async (req: Request, res: Response) => {
        const { fav_games } = req.body;

        if (
            !fav_games || 
            !Array.isArray(fav_games) ||
            fav_games.length === 0 ||
            !fav_games.every(
                game =>
                    typeof game === 'object' &&
                    typeof game.name === 'string' &&
                    game.name.trim() !== '' &&
                    typeof game.level === 'number' &&
                    game.level >= 1
            )
        ) {
            throw new ApiError(400, "Invalid favorite games data. It should be a non-empty array.");
        }
        if ( fav_games.length > 2){
            throw new ApiError(400, "You can only have a maximum of 2 favorite games.");
        }
        // duplicate check


        if (!req.user) {
            throw new ApiError(401, "Unauthorized. User not found.");
        }

        const updatedUser = await updateUser(req.user.userId, { fav_games });

        res.status(200).json(new ApiResponse(200, "favorite games updated successfully", updatedUser));
    }
)
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import type { Request, Response } from "express";
import { writePost } from "../services/post.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import { GAME_NAMES } from "../types/index.js";

export const createPost = asyncHandler(
    async (req: Request, res: Response) => {
        if (!req.user || !req.user.userId) {
            throw new ApiError(401, 'Unauthorized');
        }

        const { game_name, expected_players_level, schedule_datetime, venue_location } = req.body;

        if (!game_name || !expected_players_level || !schedule_datetime || !venue_location) {
            throw new ApiError(400, 'Missing required fields');
        }
        if (typeof game_name !== 'string'
            || !GAME_NAMES.includes(game_name as typeof GAME_NAMES[number])) {
            throw new ApiError(400, 'Invalid game name');
        }
        if (typeof expected_players_level !== 'string'
            || !['beginner', 'intermediate', 'advanced'].includes(expected_players_level)) {
            throw new ApiError(400, 'Invalid expected players level');
        }
        if (typeof schedule_datetime !== "string" ||
            isNaN(Date.parse(schedule_datetime))) {
            throw new ApiError(400, 'Invalid schedule datetime');
        }
        if (new Date(schedule_datetime) <= new Date()) {
            throw new ApiError(400, "Schedule must be in the future");
        }
        if (typeof venue_location !== 'object'
            || !Array.isArray(venue_location.coordinates)
            || venue_location.coordinates.length !== 2
            || !venue_location.coordinates.every((coord: number) => typeof coord === 'number')
            || venue_location.type !== 'Point') {
            throw new ApiError(400, 'Invalid venue location');
        }

        const [longitude, latitude] = venue_location.coordinates;

        if (
            longitude < -180 ||
            longitude > 180 ||
            latitude < -90 ||
            latitude > 90
        ) {
            throw new ApiError(400, "Invalid coordinates");
        }

        const scheduleDate = new Date(schedule_datetime);

        const post = await writePost(req.user.userId, game_name as typeof GAME_NAMES[number], expected_players_level as 'beginner' | 'intermediate' | 'advanced', scheduleDate, venue_location);

        res.status(201).json(new ApiResponse(201, 'Post created successfully', post));

    }
)
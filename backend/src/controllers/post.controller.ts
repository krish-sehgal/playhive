import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import { writePost, readNearbyPosts, getPost } from "../services/post.service.js";
import { GAME_NAMES } from "../types/index.js";
import mongoose from "mongoose";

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

export const listNearbyPosts = asyncHandler(
    async (req: Request, res: Response) => {
        const { latitude, longitude, radius } = req.query;

        const lat = Number(latitude);
        const lng = Number(longitude);
        const rad = Number(radius);

        if (
            typeof lat !== 'number'
            || isNaN(lat)
            || lat < -90
            || lat > 90
        ) {
            throw new ApiError(400, 'Invalid latitude');
        }
        if (
            typeof lng !== 'number'
            || isNaN(lng)
            || lng < -180
            || lng > 180
        ) {
            throw new ApiError(400, 'Invalid longitude');
        }
        if (
            typeof rad !== 'number'
            || isNaN(rad)
            || rad <= 0
        ) {
            throw new ApiError(400, 'Invalid radius');
        }

        const posts = await readNearbyPosts(lat, lng, rad);

        res.status(200).json(new ApiResponse(200, 'Nearby posts retrieved successfully', posts));
    }
)

export const findPost = asyncHandler(
    async (req, res) => {
        const id = typeof req.params.id === 'string' ? req.params.id : undefined;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            throw new ApiError(400, "Invalid post ID");
        }

        const post = await getPost(id);

        if (!post) {
            throw new ApiError(404, "Post not found");
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                "Post fetched successfully",
                post
            )
        );
    }
)
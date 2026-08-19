import type { Request, Response } from "express";
import mongoose from "mongoose";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { writePost, readNearbyPosts, getPost, joinPost, findScheduleConflict, TWO_HOURS_MS } from "../services/post.service.js";
import { GAME_NAMES } from "../types/index.js";

export const createPost = asyncHandler(
    async (req: Request, res: Response) => {
        if (!req.user || !req.user.userId) {
            throw new ApiError(401, 'Unauthorized');
        }

        const { game_name, expected_players_level, schedule_datetime, venue_location, max_players, venue_name } = req.body;

        if (!game_name || !expected_players_level || !schedule_datetime || !venue_location || !max_players || !venue_name) {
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
        if (!Number.isInteger(max_players)
            || max_players < 2
            || max_players > 30
        ){
            throw new ApiError(400, 'Invalid maximum number of players');
        }

        if (typeof venue_name !== 'string'
            || venue_name.trim().length === 0) {
            throw new ApiError(400, 'Invalid venue name');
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

        const conflict = await findScheduleConflict(req.user.userId, scheduleDate);

        if (conflict) {
            throw new ApiError(409, "You already have a game within 2 hours of this one.");
        }

        const post = await writePost(req.user.userId, game_name as typeof GAME_NAMES[number], expected_players_level as 'beginner' | 'intermediate' | 'advanced', scheduleDate, venue_location, venue_name, max_players);

        res.status(201).json(new ApiResponse(201, 'Post created successfully', post));

    }
)

export const listNearbyPosts = asyncHandler(
    async (req: Request, res: Response) => {
        if (!req.user || !req.user.userId) {
            throw new ApiError(401, 'Unauthorized');
        }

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

        const posts = await readNearbyPosts(lat, lng, rad, req.user.userId);

        res.status(200).json(new ApiResponse(200, 'Nearby posts retrieved successfully', posts));
    }
)

export const findPost = asyncHandler(
    async (req, res) => {
        if (!req.user || !req.user.userId) {
            throw new ApiError(401, 'Unauthorized');
        }

        const id = typeof req.params.id === 'string' ? req.params.id : undefined;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            throw new ApiError(400, "Invalid post ID");
        }

        const post = await getPost(id);

        if (!post) {
            throw new ApiError(404, "Post not found");
        }

        const now = Date.now();
        const schedule = new Date(post.schedule_datetime).getTime();
        const isParticipant =
            post.creator._id.toString() === req.user.userId
            || (post.players ?? []).some((player) => player._id.toString() === req.user!.userId);

        if (now >= schedule && (now >= schedule + TWO_HOURS_MS || !isParticipant)) {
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

export const joinGame = asyncHandler(
    async (req: Request, res: Response) => {
        if (!req.user || !req.user.userId) {
            throw new ApiError(401, 'Unauthorized');
        }

        const id = typeof req.params.id === 'string' ? req.params.id : undefined;

        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            throw new ApiError(400, 'Invalid post ID');
        }

        const post = await getPost(id);

        if (!post) {
            throw new ApiError(404, 'Post not found');
        }

        if (post.creator._id.toString() === req.user.userId) {
            throw new ApiError(400, 'You cannot join your own game');
        }

        const players = post.players ?? [];

        if (players.some((player) => player._id.toString() === req.user!.userId)) {
            throw new ApiError(409, 'You have already joined this game');
        }

        if (players.length >= post.max_players - 1) {
            throw new ApiError(400, 'Game is already full');
        }

        const conflict = await findScheduleConflict(req.user.userId, post.schedule_datetime);

        if (conflict) {
            throw new ApiError(409, "You already have a game within 2 hours of this one.");
        }

        const updatedPost = await joinPost(id, req.user.userId);

        return res.status(200).json(
            new ApiResponse(
                200,
                "Joined game successfully",
                updatedPost
            )
        );
    }
)
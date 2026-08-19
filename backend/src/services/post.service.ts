import { Types } from "mongoose";
import Post from "../models/post.model.js";
import type { IPopulatedPost } from "../types/index.js";

export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export const findScheduleConflict = (userId: string, schedule: Date) => {
    const lowerBound = new Date(Math.max(schedule.getTime() - TWO_HOURS_MS, Date.now()));
    return Post.findOne({
        $or: [{ creator: userId }, { players: userId }],
        schedule_datetime: { $gte: lowerBound, $lte: new Date(schedule.getTime() + TWO_HOURS_MS) },
    });
}

export const writePost = (
    userId: Types.ObjectId,
    game_name: "football" | "cricket" | "badminton" | "basketball" | "tennis" | "frisbee",
    expected_players_level: "beginner" | "intermediate" | "advanced",
    schedule_datetime: Date,
    venue_location: {
        type: "Point";
        coordinates: [number, number]
    },
    venue_name: string,
    max_players: number
) => {
    return Post.create({
        game_name,
        expected_players_level,
        creator: userId,
        schedule_datetime: new Date(schedule_datetime),
        venue_location,
        venue_name,
        max_players
    });
}

export const readNearbyPosts = (
    latitude: number,
    longitude: number,
    radius: number,
    userId: string
) => {
    const now = new Date();
    const twoHoursAgo = new Date(Date.now() - TWO_HOURS_MS);

    return Post.aggregate([
        {
            $geoNear: {
                near: {
                    type: "Point",
                    coordinates: [longitude, latitude]
                },
                distanceField: "distance",
                maxDistance: radius,
                spherical: true
            }
        },
        {
            $match: {
                $or: [
                    { schedule_datetime: { $gte: now } },
                    { schedule_datetime: { $gte: twoHoursAgo }, players: new Types.ObjectId(userId) }
                ]
            }
        }
    ]);
}

export const getPost = (id: string): Promise<IPopulatedPost | null> => {
    return Post.findById(id)
        .populate("creator", "name profilePicture")
        .populate("players", "name profilePicture")
        .lean<IPopulatedPost>();
}

export const joinPost = (
    postId: string,
    userId: string
): Promise<IPopulatedPost | null> => {
    return Post.findByIdAndUpdate(
        postId,
        { $addToSet: { players: userId } },
        { new: true }
    )
        .populate("creator", "name profilePicture")
        .populate("players", "name profilePicture")
        .lean<IPopulatedPost>();
}
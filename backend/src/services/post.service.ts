import type { Types } from "mongoose";
import Post from "../models/post.model.js";
import type { IPopulatedPost } from "../types/index.js";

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
    radius: number
) => {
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
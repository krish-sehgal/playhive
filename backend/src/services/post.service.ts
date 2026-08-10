import type { ObjectId } from "mongoose";
import Post from "../models/post.model.js";

export const writePost = (
    userId: ObjectId,
    game_name: "football" | "cricket" | "badminton" | "basketball" | "tennis" | "frisbee",
    expected_players_level: "beginner" | "intermediate" | "advanced",
    schedule_datetime: Date,
    venue_location: {
        type: "Point";
        coordinates: [number, number]
    }
) => {
    return Post.create({
        game_name,
        expected_players_level,
        creator: userId,
        schedule_datetime: new Date(schedule_datetime),
        venue_location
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

export const getPost = (id: string) => {
    return Post.findById(id)
        .populate("creator", "name profilePicture")
        .lean();
}
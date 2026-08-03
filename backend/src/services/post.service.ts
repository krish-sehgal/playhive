import type { ObjectId } from "mongoose";
import Post from "../models/post.model.js";

export const writePost = (
    userId: ObjectId,
    game_name: "badminton" | "frisbee",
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
import type { ObjectId } from "mongoose";

export interface IUser {
    email: string;
    name: string;
    profilePicture?: string;
    fav_games?: {
        name: string;
        level: number;
    }[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IPost {
    game_name: 'badminton' | 'frisbee';
    expected_players_level: 'beginner' | 'intermediate' | 'advanced';
    creator: ObjectId;
    schedule_datetime: Date;
    venue_location: {
        type: 'Point';
        coordinates: [number, number];
    };
    createdAt?: Date;
    updatedAt?: Date;
}

export const GAME_NAMES = [
    "badminton",
    "frisbee",
] as const;

import type { Types } from "mongoose";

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
    game_name: 'football' | 'cricket' | 'badminton' | 'basketball' | 'tennis' | 'frisbee';
    expected_players_level: 'beginner' | 'intermediate' | 'advanced';
    creator: Types.ObjectId;
    schedule_datetime: Date;
    venue_location: {
        type: 'Point';
        coordinates: [number, number];
    };
    venue_name: string;
    max_players: number;
    players: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IPopulatedPost {
    _id: Types.ObjectId;
    game_name: 'football' | 'cricket' | 'badminton' | 'basketball' | 'tennis' | 'frisbee';
    expected_players_level: 'beginner' | 'intermediate' | 'advanced';
    creator: {
        _id: Types.ObjectId;
        name: string;
        profilePicture?: string;
    };
    schedule_datetime: Date;
    venue_location: {
        type: 'Point';
        coordinates: [number, number];
    };
    venue_name: string;
    max_players: number;
    players: {
        _id: Types.ObjectId;
        name: string;
        profilePicture?: string;
    }[];
    createdAt?: Date;
    updatedAt?: Date;
}

export const GAME_NAMES = [
    "football",
    "cricket",
    "badminton",
    "basketball",
    "tennis",
    "frisbee",
] as const;

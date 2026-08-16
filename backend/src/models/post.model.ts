import { Schema, model } from 'mongoose';
import type { IPost } from '../types/index.js';

const postSchema = new Schema<IPost>({
    game_name: {
        type: String,
        enum: ['football', 'cricket', 'badminton', 'basketball', 'tennis', 'frisbee'],
        required: true,
        trim: true
    },
    expected_players_level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        required: true
    },
    creator: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    schedule_datetime: {
        type: Date,
        required: true
    },
    venue_location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
            default: 'Point'
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
    venue_name: {
        type: String,
        required: true,
        trim: true
    },
    max_players: {
        type: Number,
        max: 30,
        min: 2,
        required: true
    },
    players: {
        type: [Schema.Types.ObjectId],
        ref: 'User',
        default: []
    }
}, {
    timestamps: true
});

postSchema.index({ venue_location: '2dsphere' })

postSchema.index({ game_name: 1, expected_players_level: 1, schedule_datetime: 1 });

const Post = model<IPost>('Post', postSchema);
export default Post;
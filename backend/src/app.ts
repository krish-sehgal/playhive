import express from 'express';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import cors from 'cors';

import ApiResponse from './utils/ApiResponse.js';
import ApiError from './utils/ApiError.js';
import errorHandler from './middlewares/error.middleware.js';
import oauthRouter from './routes/oauth.route.js';
import userRouter from './routes/user.route.js';
import authMiddleware from './middlewares/auth.middleware.js';
import postRouter from './routes/post.route.js';

const app = express();

app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended: true, limit: "16kb"}));
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
app.use(cookieParser());
app.use(morgan('dev'));

app.use('/api/v1/oauth', oauthRouter);
app.use('/api/v1/user', authMiddleware, userRouter);
app.use('/api/v1/post', authMiddleware, postRouter);

app.get('/health', (req, res) => {
    res.json(
        new ApiResponse(200, "Server is running")
    )
})

app.use((req, res, next) => {
    next(new ApiError(404, 'Route not found'))
})

app.use(errorHandler)

export default app
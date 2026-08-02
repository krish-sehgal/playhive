import { Router } from 'express';
import { getMe, updateGames } from '../controllers/user.controller.js';

const userRouter = Router();

userRouter.get('/me', getMe);
userRouter.patch('/update-games', updateGames);

export default userRouter;
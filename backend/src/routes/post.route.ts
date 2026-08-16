import { Router } from "express";
import { createPost, findPost, joinGame, listNearbyPosts } from "../controllers/post.controller.js";

const postRouter = Router();

postRouter.post('/create', createPost);
postRouter.get('/list/nearby', listNearbyPosts);
postRouter.get('/:id', findPost);
postRouter.post('/:id/join', joinGame);

export default postRouter;
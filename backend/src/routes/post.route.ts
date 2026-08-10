import { Router } from "express";
import { createPost, findPost, listNearbyPosts } from "../controllers/post.controller.js";

const postRouter = Router();

postRouter.post('/create', createPost);
postRouter.get('/list/nearby', listNearbyPosts);
postRouter.get('/:id', findPost);

export default postRouter;
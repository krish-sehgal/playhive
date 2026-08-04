import { Router } from "express";
import { createPost, listNearbyPosts } from "../controllers/post.controller.js";

const postRouter = Router();

postRouter.post('/create', createPost);
postRouter.get('/list/nearby', listNearbyPosts);

export default postRouter;
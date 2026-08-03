import { Router } from "express";
import { createPost } from "../controllers/post.controller.js";

const postRouter = Router();

postRouter.post('/create', createPost);

// postRouter.get('/list', (req, res) => {
//     res.send('List nearby posts route');
// })

export default postRouter;
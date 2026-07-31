import { Router } from 'express';
import { handleGoogleLogin } from '../controllers/oauth.controller.js';

const oauthRouter = Router();

oauthRouter.post('/google/login', handleGoogleLogin);

export default oauthRouter
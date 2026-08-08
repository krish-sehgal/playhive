import { Router } from 'express';
import { handleGoogleLogin, handleLogout } from '../controllers/oauth.controller.js';

const oauthRouter = Router();

oauthRouter.post('/google/login', handleGoogleLogin);
oauthRouter.post('/logout', handleLogout);

export default oauthRouter
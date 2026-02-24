// routes/messageRouter.js

import { Router } from 'express';
import * as messageController from '../controllers/messageController.js';
import * as middleware from '../middleware/sessionMiddleware.js';


const messageRouter = Router();

// Middleware chain to ensure session is valid and active for all message routes
const sessionMiddleware = [middleware.sessionNameValidation, middleware.sessionValidation, middleware.apikey];

// Note: The 'messageKey' object is expected in the request body for most of these routes.

messageRouter.post('/react/:sessionId', sessionMiddleware, messageController.react);
messageRouter.post('/delete/:sessionId', sessionMiddleware, messageController.deleteMessage);
messageRouter.post('/forward/:sessionId', sessionMiddleware, messageController.forwardMessage);
messageRouter.post('/download-media/:sessionId', sessionMiddleware, messageController.downloadMedia);
messageRouter.post('/get-quoted/:sessionId', sessionMiddleware, messageController.getQuotedMessage);
messageRouter.post('/star/:sessionId', sessionMiddleware, messageController.starMessage);
messageRouter.post('/unstar/:sessionId', sessionMiddleware, messageController.unstarMessage);
messageRouter.post('/get-mentions/:sessionId', sessionMiddleware, messageController.getMentions);
messageRouter.post('/reply/:sessionId', sessionMiddleware, messageController.reply);



export default messageRouter;
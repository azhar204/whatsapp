// routes/clientRouter.js

import { Router } from 'express';
import * as clientController from '../controllers/clientController.js';
import * as middleware from '../middleware/sessionMiddleware.js';
import multer from "multer";
export const upload = multer({ storage: multer.memoryStorage() });

const clientRouter = Router();

// All routes in this file require a valid session ID and an active, connected session.
// The middleware chain will handle this validation.
const sessionMiddleware = [middleware.sessionNameValidation, middleware.sessionValidation, middleware.apikey];


clientRouter.post("/send-message/:sessionId", upload.single("file"), sessionMiddleware, clientController.sendMessage);


clientRouter.post('/send-seen/:sessionId', sessionMiddleware, clientController.sendSeen);
clientRouter.post('/send-typing/:sessionId', sessionMiddleware, clientController.sendTyping);
clientRouter.post('/send-recording/:sessionId', sessionMiddleware, clientController.sendRecording);


clientRouter.post('/is-on-whatsapp/:sessionId', sessionMiddleware, clientController.isOnWhatsApp);
clientRouter.get('/profile-picture/:sessionId', sessionMiddleware, clientController.getProfilePicture);
clientRouter.post('/update-status/:sessionId', sessionMiddleware, clientController.updateStatus);
clientRouter.get('/blocklist/:sessionId', sessionMiddleware, clientController.getBlocklist);
clientRouter.post('/is-registered/:sessionId', sessionMiddleware, clientController.isRegisteredUser);


// --- Group Routes ---
clientRouter.post('/create-group/:sessionId', sessionMiddleware, clientController.createGroup);
clientRouter.post('/group-info/:sessionId', sessionMiddleware, clientController.getGroupInviteInfo);
clientRouter.post('/accept-invite/:sessionId', sessionMiddleware, clientController.acceptInvite);
clientRouter.post('/update-group-subject/:sessionId', sessionMiddleware, clientController.updateGroupSubject);
// Add other group management routes here (e.g., add/remove participants)

// --- Chat Management ---
clientRouter.post('/archive-chat/:sessionId', sessionMiddleware, clientController.archiveChat);
clientRouter.post('/unarchive-chat/:sessionId', sessionMiddleware, clientController.unarchiveChat);
clientRouter.post('/pin-chat/:sessionId', sessionMiddleware, clientController.pinChat);
clientRouter.post('/unpin-chat/:sessionId', sessionMiddleware, clientController.unpinChat);


export default clientRouter;
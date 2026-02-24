// routes/sessionRouter.js

import { Router } from 'express';
import * as sessionController from '../controllers/sessionController.js';
import * as middleware from '../middleware/sessionMiddleware.js';

const sessionRouter = Router();

sessionRouter.use(middleware.apikey)

sessionRouter.get('/start/:sessionId', middleware.sessionNameValidation, sessionController.startSession);
sessionRouter.get('/status/:sessionId', middleware.sessionNameValidation, sessionController.statusSession);
sessionRouter.get('/qr/:sessionId', middleware.sessionNameValidation, sessionController.sessionQrCode);
sessionRouter.get('/qr/:sessionId/image', middleware.sessionNameValidation, sessionController.sessionQrCodeImage);
sessionRouter.get('/restart/:sessionId', middleware.sessionNameValidation, sessionController.restartSession);
sessionRouter.get('/terminate/:sessionId', middleware.sessionNameValidation, sessionController.terminateSession);
sessionRouter.get('/summary', sessionController.getSessionsSummary); // NEW: Get all sessions summary
sessionRouter.get('/terminateAll', sessionController.terminateAllSessions);

// Removed: terminateInactive (since we don't have inactive session concept in the new implementation)

export default sessionRouter;
// routes/sessionRouter.js

import { Router } from 'express';
import * as metaController from '../controllers/metaController.js';
import * as middleware from "../middleware/sessionMiddleware.js"


const metaRouter = Router();



metaRouter.get('/messages', middleware.apikey ,metaController.GetMessages);

metaRouter.post('/message', middleware.apikey, metaController.postMessage);

metaRouter.get('/handleMetaAuth', metaController.handleZohoAuth);

metaRouter.post('/postPhoneNumberId',middleware.apikey ,metaController.postPhoneNumberId);

metaRouter.get('/getPhoneNumberId',middleware.apikey, metaController.getPhoneNumberId);





export default metaRouter;
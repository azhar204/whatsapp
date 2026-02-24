// routes/sessionRouter.js

import { Router } from 'express';
import * as creatorController from '../controllers/creatorCntroller.js';
import * as middleware from "../middleware/sessionMiddleware.js"


// import { zohoController } from '../controllers/zohoController.js';

const creatorRouter = Router();


creatorRouter.get("/check", creatorController.check);
creatorRouter.get("/oauth", creatorController.handleAuthCreator);



export default creatorRouter;
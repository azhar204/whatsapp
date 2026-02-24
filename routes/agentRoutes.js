// routes/sessionRouter.js

import { Router } from 'express';
import * as agentController from '../controllers/agentController.js';
import * as middleware from "../middleware/sessionMiddleware.js"


// import { zohoController } from '../controllers/zohoController.js';

const agentRouter = Router();


agentRouter.post('/postAgent', agentController.postAgentTriggerToDB);
agentRouter.delete('/deleteAgent', agentController.deleteAgentTriggerFromDB);
agentRouter.post('/updateWebhookUrl', agentController.updateAgentWebhookUrl);



export default agentRouter;
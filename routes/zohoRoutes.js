// routes/sessionRouter.js

import { Router } from 'express';
import * as zohoController from '../controllers/zohoController.js';
import * as middleware from "../middleware/sessionMiddleware.js"


// import { zohoController } from '../controllers/zohoController.js';

const zohoRouter = Router();
// zohoRouter.use(middleware.apikey);

zohoRouter.post('/postDB', middleware.apikey, zohoController.postToDB)
zohoRouter.get('/getRecords', middleware.apikey, zohoController.getZohoData)
// zohoRouter.get('/getRecordByOrgId',middleware.apikey, zohoController.getZohoData)

zohoRouter.post('/updateTokens', middleware.apikey, zohoController.updateTokens)
zohoRouter.post('/getRecord', middleware.apikey, zohoController.getRecord);
zohoRouter.post('/delete', middleware.apikey, zohoController.deleteRecord);
zohoRouter.get('/getStatusQueue', middleware.apikey, zohoController.getStatusQueue);
zohoRouter.get('/getLeadQueue', middleware.apikey, zohoController.getLeadQueue);

zohoRouter.post('/postMessageId', middleware.apikey, zohoController.postMessageId);

zohoRouter.get('/checkMessageIdz', middleware.apikey, zohoController.checkMessageIdzArray);
zohoRouter.get('/handleAuth', zohoController.handleZohoAuth);
zohoRouter.post('/getOrgUsersStatusInfo', middleware.apikey, zohoController.getOrgSessionUsers);
zohoRouter.post('/putWebhook', middleware.apikey, zohoController.putWebHook);
zohoRouter.post('/toggleStatus', middleware.apikey, zohoController.toggleWhatsappStatus);
zohoRouter.post('/getAdmin', middleware.apikey, zohoController.getOrdAdmin);
zohoRouter.post('/postRole', middleware.apikey, zohoController.postRole);





zohoRouter.post('/getSessionUser', middleware.apikey, zohoController.getOrgSessionUsersExtended);


zohoRouter.post("/getZohoLeads", middleware.apikey, zohoController.getAllZohoLeads)
zohoRouter.post("/getZohoUsers", middleware.apikey, zohoController.getAllZohoUsers)



export default zohoRouter;
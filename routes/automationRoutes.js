import express from "express";

import * as automationController from "../controllers/automationController.js";

const automationRouter = express.Router();


automationRouter.post("/webhook", automationController.postWebhook)



export default automationRouter;

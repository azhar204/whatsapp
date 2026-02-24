// routes/sessionRouter.js

import { Router } from 'express';

import * as middleware from "../middleware/sessionMiddleware.js"

import * as authController from "../controllers/authController.js";

// import { zohoController } from '../controllers/zohoController.js';

const authRouter = Router();


authRouter.post("/register", authController.registerAuth );
authRouter.post("/login", authController.loginAuth );
authRouter.get("/getRecords", authController.getAllAuthRecords );



export default authRouter;
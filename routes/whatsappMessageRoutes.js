
import * as whatsappController from '../controllers/whatsappMessageController.js';
import * as middleware from '../middleware/sessionMiddleware.js';


import multer from "multer";
const upload = multer({ storage: multer.memoryStorage() });



import { Router } from 'express';

const whatsappMessageRouter = Router();


whatsappMessageRouter.use(middleware.apikey)

whatsappMessageRouter.get('/messages', whatsappController.GetMessages);
whatsappMessageRouter.post('/deleteMessage', whatsappController.deleteMessage);
whatsappMessageRouter.post('/message', whatsappController.postMessage);
whatsappMessageRouter.post('/getAllNumberMessages', whatsappController.getAllMessagesByNumber);
whatsappMessageRouter.get('/countMessages', whatsappController.countAllMessages);
whatsappMessageRouter.get('/getSessionFileNames', whatsappController.getSessionFileNames);
whatsappMessageRouter.delete('/deleteFilesByPath', whatsappController.deleteFilesByPath);
whatsappMessageRouter.get('/getAllMessages', whatsappController.getAllMessages);
whatsappMessageRouter.delete('/deleteAllMessages', whatsappController.deleteAllMessages);
whatsappMessageRouter.delete('/deleteMessagesByNumber', whatsappController.deleteMessagesByNumber);
whatsappMessageRouter.delete('/deleteSessionFiles', whatsappController.deleteSessionFilz);
whatsappMessageRouter.post('/getAllMessages', whatsappController.getAllSessionMessages1);
whatsappMessageRouter.post('/getAllMessagesWithSession', whatsappController.getAllSessionMessagesWithSession);
// whatsappMessageRouter.delete('/filterMessages', whatsappController.filterUnWantedMessages);






whatsappMessageRouter.post('/createFileRecord', upload.single('file'),whatsappController.createFileRecord);



whatsappMessageRouter.post('/fileReply', upload.single('file'),whatsappController.pursueReplyWithFile);










export default whatsappMessageRouter;
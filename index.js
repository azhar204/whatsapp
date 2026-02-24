// // index.js
// import express from 'express';
// import sessionRouter from './routes/sessionRouter.js';
// import sessionManager from './services/sessionManager.js';
// import clientRouter from './routes/clientRouter.js';
// import messageRouter from './routes/messageRouter.js';
// import zohoRouter from './routes/zohoRoutes.js';
// import agentRouter from './routes/agentRoutes.js';



// import cors from "cors"
// import { app, server } from './zohoHanlder/main.js';
// import { updateAccessTokens } from './zohoHanlder/interval.js';
// import { createLead } from './zohoHanlder/createLead.js';
// import { UpdateStausToZohoCRM } from './zohoHanlder/updateStatusToZohoCRM.js';
// import { get } from 'http';
// import { getIpAddress, getPhoneNumberIdAndWhatsappAccessTokenByOrgId, getWhatsappTokenAndAccessToken } from './zohoHanlder/utils.js';
// import { connectDB } from './dbConnection/dbConnect.js';
// import whatsappMessageRouter from './routes/whatsappMessageRoutes.js';
// import { FILE_UPLOAD_PATH, widgetFilePath } from './constant.js';
// import { createMetaMessageRecord, deleteFilteredMessages, fillNullNumbers, fillNullOrgId, findMessageById, findOrgIdBySessionId, GetAllMetaMessages } from './models/message.js';
// import authRouter from './routes/authRoutes.js';
// import automationRouter from './routes/automationRoutes.js';
// import creatorRouter from './routes/creatorRoutes.js';
// import metaRouter from './routes/metaRoutes.js';
// import multer from 'multer';
// import fs from 'fs';
// import axios from 'axios';
// import FormData from 'form-data';
// import ffmpeg from "fluent-ffmpeg";
// import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";


// import path from 'path';
// import os from 'os';





// //  const server = createServer(app);


// // const io = new Server(server, {
// //   cors: {
// //     origin: "*",
// //     methods: ["GET", "POST"],
// //     credentials: true,
// //   },
// // });

// const PORT = 8000;


// // const ipAddress = "192.168.10.37";

// app.use(express.json());
// // let corse = [ '*', 'http://127.0.0.1:5501' ]
// app.use(cors({ origin: '*' }));


// // Main route for health check
// app.get('/', (req, res) => {
//     let obj = {
//         message: "Server Is Running",
//         success: true
//     }
//     res.send(obj);
// });


// app.get('/qr', (req, res) => {
//     res.sendFile('/qr.html', { root: '.' });
// })

// // Use the session router for all session-related endpoints
// app.use('/session', sessionRouter);

// // Use the client router for all client-related actions
// app.use('/client', clientRouter);

// app.use('/message', messageRouter);

// app.use('/zoho', zohoRouter);

// app.use('/agent', agentRouter);

// app.use('/whatsapp-message', whatsappMessageRouter);

// app.use('/files', express.static(FILE_UPLOAD_PATH));

// app.use('/app', express.static(widgetFilePath));

// app.use('/auth', authRouter);

// app.use('/automation', automationRouter);

// app.use('/creator', creatorRouter);

// app.use('/meta', metaRouter);

// app.get('/callback', (req, res) => {
//     if (req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === "aneer321") {
//         res.status(200).send(req.query["hub.challenge"]);
//     } else {
//         res.sendStatus(403);
//     }
// })


// app.post("/callback", async (req, res) => {
//     const payload = req.body;
//     console.log("Meta Webhook Payload: ", payload);

//     try {
//         let messageObj = payload.entry[0].changes[0].value;
//         let entityId=messageObj.metadata.phone_number_id;
//         console.log("phone number entityId",entityId);
//         console.log("obj",messageObj);

//         // let entityId = payload.entry[0].id;
//         // console.log("entity",entityId);

//         let { accessToken, _, baseUrl } = await getWhatsappTokenAndAccessToken(entityId);
//         console.log("Access Token: ", accessToken);
//         console.log("BaseUrl: ", baseUrl);


//         let mediaId = "";
//         let caption = "";

//         let messages = messageObj.messages[0];

//         console.log(" Messages:  ", messages);


//         let context = messages?.context;

//         console.log("Context: ", context);

//         let isReply = false;
//         let replyMessageId;
//         console.log("Context: ", context);


//         if (context) {
//             console.log("Reply Message ...");
//             isReply = true;
//             replyMessageId = context.id;
//             console.log("replyMessageId: ", replyMessageId);
//             console.log("Is Reply: ", isReply);
//         }


//         let isMediaMessage = false;
//         let messageType = messages.type;
//         let textBody;

//         let senderNumber = messages.from;
//         let messageId = messages.id;

//         if (messageType === "text") {
//             textBody = messages.text.body;
//         } else if (messageType === "image") {
//             caption = messages.image.caption;
//             mediaId = messages.image.id;
//             isMediaMessage = true;
//         } else if (messageType == "audio") {
//             mediaId = messages.audio.id;
//             isMediaMessage = true;

//         } else if (messageType == "video") {
//             caption = messages.video.caption;
//             mediaId = messages.video.id;
//             isMediaMessage = true;

//         } else if (messageType == "document") {
//             caption = messages.document.caption;
//             mediaId = messages.document.id;
//             isMediaMessage = true;
//         }

//         console.log("Message Type: ", messageType);
//         console.log("Media ID: ", mediaId);
//         console.log("Caption: ", caption);

//         console.log("Is Reply: ", isReply);

//         let newData = {
//             sessionId: entityId,
//             number: senderNumber,
//             messageId: messageId,
//             messageType: "Incoming",
//             message: textBody,
//             type: "text",
//             isMeta: true,
//             mediaId: mediaId,
//             caption: caption
//         }

//         console.log("Is Media Message: ", isMediaMessage);

//         if (isMediaMessage == true) {
//             newData.type = "media";
//         }

//         if (isReply) {
//             console.log("Getting Reply Messsage ...");

//             let message = await findMessageById(replyMessageId);
//             console.log("Reply Message: ", message);

//             if (message != false && message.type === "text") {
//                 newData.replyMessage = message.message;
//                  newData.isReply = true;

//             } else if (message != false && message.type === "media") {
//                 newData.replyMessage = message.mediaId;
//                 newData.isReply = true;

//             }
//             else if (message == false) {
//                 newData.replyMessage = replyMessageId;
//                 newData.isReply = true;
//             }
//         }

//         let getOrgId = await findOrgIdBySessionId(entityId);
//         console.log("OrgId: 123", getOrgId);

//         if (getOrgId != false) {
//             newData.orgId = getOrgId.orgId;
//         }

//         let createMessage = await createMetaMessageRecord(newData);

//         console.log("Created Message: ", createMessage);

//         let personName = senderNumber
//         checkPhoneQueue(senderNumber, personName, accessToken, baseUrl, false);
//         await createLead();


//         return res.json({ success: true }).status(200);
//     } catch (error) {
//         return res.json({ success: false, error: error.message }).status(500);
//     }
// })



// ///////////////////////////


// const UPLOAD_DIR = path.join(os.tmpdir(), 'whatsapp-uploads');

// if (!fs.existsSync(UPLOAD_DIR)) {
//     fs.mkdirSync(UPLOAD_DIR, { recursive: true });
// }


// const storage = multer.diskStorage({
//     destination: function (req, file, cb) {
//         cb(null, UPLOAD_DIR);
//     },
//     filename: function (req, file, cb) {
//         const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//         cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
//     }
// });


// const upload = multer({ storage: storage });

// ffmpeg.setFfmpegPath(ffmpegInstaller.path);

// const convertToOgg = (inputPath) => {
//     return new Promise((resolve, reject) => {
//         const outputPath = inputPath + ".ogg";
//         ffmpeg(inputPath)
//             .toFormat('ogg')
//             .audioCodec('libopus')
//             .audioChannels(1)
//             .audioFrequency(48000)
//             .on('error', reject)
//             .on('end', () => resolve(outputPath))
//             .save(outputPath);
//     });
// };


// // ==================== SEND MESSAGE ====================
// // app.post("/api/send", upload.single("file"), async (req, res) => {
// //     const { to, text, replyToId, type, orgId } = req.body;
// //     const file = req.file;

// //     console.log("File :: ", file);

// //     const { whatsappToken, phoneNumberId } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);

// //     if (!whatsappToken || !phoneNumberId) {
// //         return res.status(400).json({ error: "Invalid organization ID or missing WhatsApp credentials." });
// //     }

// //     console.log(` SEND: to=${to}, text="${text}", type=${type}`);

// //     if (!to) return res.status(400).json({ error: "Recipient required" });

// //     let filesToCleanup = [];

// //     try {
// //         let payload = {
// //             messaging_product: "whatsapp",
// //             recipient_type: "individual",
// //             to
// //         };

// //         console.log("First Pass!");

// //         let replyContextData = null;
// //         let replyToMetaId = null;

// //         // if (replyToId) {
// //         //     try {
// //         //         // const originalMsg = await Message.findById(replyToId);
// //         //         const originalMsg = await findMessageById(replyToId);

// //         //         if (originalMsg?.metaMessageId) {
// //         //             replyToMetaId = originalMsg.messageId;
// //         //             payload.context = { message_id: originalMsg.messageId };
// //         //             replyContextData = {
// //         //                 senderName: originalMsg.isIncoming ? String(originalMsg.from) : "You",
// //         //                 body: String(originalMsg.message || "Message"),
// //         //                 type: String(originalMsg.type || "text")
// //         //             };
// //         //         }
// //         //     } catch (e) {
// //         //         console.log("Error: ", e);

// //         //     }
// //         // }

// //         if (replyToId) {
// //     try {
// //         const originalMsg = await findMessageById(replyToId);
        
// //         if (originalMsg?.messageId) {  // Use messageId (the Meta ID), not metaMessageId
// //             replyToMetaId = originalMsg.messageId;
// //             payload.context = { message_id: originalMsg.messageId }; // ✅ This is correct
// //             replyContextData = {
// //                 senderName: originalMsg.isIncoming ? String(originalMsg.from) : "You",
// //                 body: String(originalMsg.message || "Message"),
// //                 type: String(originalMsg.type || "text")
// //             };
// //         }
// //     } catch (e) {
// //         console.log("Reply context error: ", e);
// //     }
// // }
// //         console.log("Second Pass!");

// //         let savedMediaId = null;
// //         let messageType = "text";

// //         if (file) {
// //             filesToCleanup.push(file.path);

// //             let finalFilePath = file.path;
// //             let finalMimeType = file.mimetype;
// //             let finalFileName = file.originalname;

// //             log("Original File Path: ", finalFilePath);
// //             log("Original Mime Type: ", finalMimeType);


// //             if (type === "audio" || file.mimetype.includes("audio") || file.mimetype.includes("webm")) {

// //                 try {
// //                     console.log("");

// //                     const oggPath = await convertToOgg(file.path);
// //                     finalFilePath = oggPath;
// //                     finalMimeType = "audio/ogg; codecs=opus";
// //                     finalFileName = "voice.ogg";
// //                     filesToCleanup.push(oggPath);
// //                 } catch (e) {
// //                     return res.status(500).json({ error: "Audio conversion failed" });
// //                 }
// //             }

// //             const formData = new FormData();
// //             formData.append("messaging_product", "whatsapp");
// //             formData.append("file", fs.createReadStream(finalFilePath), {
// //                 filename: finalFileName,
// //                 contentType: finalMimeType
// //             });

// //             console.log("Form Data: ", formData);

// //             try {
// //                 const uploadRes = await axios.post(
// //                     `https://graph.facebook.com/v22.0/${phoneNumberId}/media`,
// //                     formData,
// //                     {
// //                         headers: {
// //                             Authorization: `Bearer ${whatsappToken}`,
// //                             ...formData.getHeaders()
// //                         },
// //                         maxBodyLength: Infinity
// //                     }
// //                 );
// //                 savedMediaId = uploadRes.data.id;
// //             } catch (e) {
// //                 console.log("Error uploading media: ", e);

// //                 return res.status(500).json({ error: "Media upload failed" });
// //             }

// //             if (type === "audio" || finalMimeType.includes("audio")) messageType = "audio";
// //             else if (type === "video" || finalMimeType.startsWith("video")) messageType = "video";
// //             else if (type === "image" || finalMimeType.startsWith("image")) messageType = "image";
// //             else messageType = "document";

// //             payload.type = messageType;

// //             console.log("Forth Pass!");


// //             payload[messageType] =
// //                 { id: savedMediaId };

// //             if (text && messageType !== "audio") {
// //                 payload[messageType].caption = text;
// //             }

// //         } else if (text) {
// //             payload.type = "text";
// //             payload.text = { body: text };
// //         } else {
// //             return res.status(400).json({ error: "No content" });
// //         }


// //         if(replyToId){
// //             let requestData = {
// //             messaging_product: "whatsapp",
// //             recipient_type: "individual",
// //             to: to,
// //             context: {
// //               message_id: replyToId,
// //             },
// //             type: "text",
// //             text: {
// //               body: text,
// //             },
// //           };

// //           payload = requestData;
// //         }
        

// //         const sendRes = await axios.post(
// //             `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`,
// //             payload,
// //             { headers: { Authorization: `Bearer ${whatsappToken}` } }
// //         );

// //         console.log("Meta Whatsapp Send Payload ::: ", sendRes.data.messages[0]);


// //         const metaMessageId = sendRes.data.messages[0].id;

// //         console.log("Fifth Pass!");


// //         let newData = {
// //             sessionId: "1615828336081278",
// //             number: to,
// //             messageId: metaMessageId,
// //             messageType: "Outgoing",
// //             message: text || '',
// //             type: messageType,
// //             isMeta: true,
// //             mediaId: savedMediaId,
// //             caption: (messageType !== 'text' && text) ? text : ''
// //         };

// //         if (replyContextData) {
// //             newData.replyMessage = replyContextData.body;
// //         }

// //         let getOrgId = await findOrgIdBySessionId(process.env.PHONE_NUMBER_ID);
// //         if (getOrgId != false) {
// //             newData.orgId = getOrgId.orgId;
// //         }

// //         await createMetaMessageRecord(newData);
// //         console.log("Created Outgoing Message Record: ", newData);


// //         res.json({ success: true, messageId: metaMessageId });

// //     } catch (error) {
// //         console.error("❌ SEND ERROR:", error.response?.data || error.message);
// //         res.status(500).json({ error: "Send failed", details: error.message });
// //     } finally {
// //         filesToCleanup.forEach(f => { try { fs.unlinkSync(f); } catch { } });
// //     }
// // });

// app.post("/api/send", upload.single("file"), async (req, res) => {
//     const { to, text, replyToId, type, orgId } = req.body;
//     const file = req.file;

//     console.log("File :: ", file);

//     const { whatsappToken, phoneNumberId } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);

//     if (!whatsappToken || !phoneNumberId) {
//         return res.status(400).json({ error: "Invalid organization ID or missing WhatsApp credentials." });
//     }

//     console.log(` SEND: to=${to}, text="${text}", type=${type}`);

//     if (!to) return res.status(400).json({ error: "Recipient required" });

//     let filesToCleanup = [];

//     try {
//         let payload = {
//             messaging_product: "whatsapp",
//             recipient_type: "individual",
//             to
//         };

//         console.log("First Pass!");

//         let replyContextData = null;

//         if (replyToId) {
//             try {
//                 const originalMsg = await findMessageById(replyToId);
                
//                 console.log("Found original message:", {
//                     id: originalMsg?._id,
//                     messageId: originalMsg?.messageId,
//                     message: originalMsg?.message
//                 });

//                 if (originalMsg?.messageId) {
//                     // ✅ Use Meta's message ID (wamid.HBgM...)
//                     payload.context = { message_id: originalMsg.messageId };
                    
//                     replyContextData = {
//                         senderName: originalMsg.isIncoming ? String(originalMsg.from) : "You",
//                         body: String(originalMsg.message || "Message"),
//                         type: String(originalMsg.type || "text")
//                     };
                    
//                     console.log("Set reply context with message_id:", originalMsg.messageId);
//                 } else {
//                     console.log("Warning: Original message found but no messageId field");
//                 }
//             } catch (e) {
//                 console.log("Error fetching reply message: ", e);
//             }
//         }
        
//         console.log("Second Pass!");

//         let savedMediaId = null;
//         let messageType = "text";

//         if (file) {
//             filesToCleanup.push(file.path);

//             let finalFilePath = file.path;
//             let finalMimeType = file.mimetype;
//             let finalFileName = file.originalname;

//             console.log("Original File Path: ", finalFilePath);
//             console.log("Original Mime Type: ", finalMimeType);

//             if (type === "audio" || file.mimetype.includes("audio") || file.mimetype.includes("webm")) {
//                 try {
//                     const oggPath = await convertToOgg(file.path);
//                     finalFilePath = oggPath;
//                     finalMimeType = "audio/ogg; codecs=opus";
//                     finalFileName = "voice.ogg";
//                     filesToCleanup.push(oggPath);
//                 } catch (e) {
//                     return res.status(500).json({ error: "Audio conversion failed" });
//                 }
//             }

//             const formData = new FormData();
//             formData.append("messaging_product", "whatsapp");
//             formData.append("file", fs.createReadStream(finalFilePath), {
//                 filename: finalFileName,
//                 contentType: finalMimeType
//             });

//             try {
//                 const uploadRes = await axios.post(
//                     `https://graph.facebook.com/v22.0/${phoneNumberId}/media`,
//                     formData,
//                     {
//                         headers: {
//                             Authorization: `Bearer ${whatsappToken}`,
//                             ...formData.getHeaders()
//                         },
//                         maxBodyLength: Infinity
//                     }
//                 );
//                 savedMediaId = uploadRes.data.id;
//             } catch (e) {
//                 console.log("Error uploading media: ", e);
//                 return res.status(500).json({ error: "Media upload failed" });
//             }

//             if (type === "audio" || finalMimeType.includes("audio")) messageType = "audio";
//             else if (type === "video" || finalMimeType.startsWith("video")) messageType = "video";
//             else if (type === "image" || finalMimeType.startsWith("image")) messageType = "image";
//             else messageType = "document";

//             payload.type = messageType;
//             payload[messageType] = { id: savedMediaId };

//             if (text && messageType !== "audio") {
//                 payload[messageType].caption = text;
//             }

//         } else if (text) {
//             payload.type = "text";
//             payload.text = { body: text };
//         } else {
//             return res.status(400).json({ error: "No content" });
//         }

//         // ❌ DELETED: The second if(replyToId) block that was overwriting payload!

//         // Debug: Verify final payload before sending
//         console.log("Final Payload:: ", JSON.stringify(payload, null, 2));

//         const sendRes = await axios.post(
//             `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`,
//             payload,
//             { headers: { Authorization: `Bearer ${whatsappToken}` } }
//         );

//         console.log("Meta Whatsapp Send Response ::: ", sendRes.data.messages[0]);

//         const metaMessageId = sendRes.data.messages[0].id;

//         console.log("Fifth Pass!");

//         let newData = {
//             sessionId: phoneNumberId,
//             number: to,
//             messageId: metaMessageId,
//             messageType: "Outgoing",
//             message: text || '',
//             type: messageType,
//             isMeta: true,
//             mediaId: savedMediaId,
//             caption: (messageType !== 'text' && text) ? text : '',
//             isReply: !!replyToId  
//         };

//         if (replyContextData) {
//             newData.replyMessage = replyContextData.body;
//         }

//         let getOrgId = await findOrgIdBySessionId(phoneNumberId);
//         if (getOrgId != false) {
//             newData.orgId = getOrgId.orgId;
//         }

//         await createMetaMessageRecord(newData);
//         console.log("Created Outgoing Message Record: ", newData);

//         res.json({ success: true, messageId: metaMessageId });

//     } catch (error) {
//         console.error("❌ SEND ERROR:", error.response?.data || error.message);
//         res.status(500).json({ error: "Send failed", details: error.message });
//     } finally {
//         filesToCleanup.forEach(f => { try { fs.unlinkSync(f); } catch (e) { console.log("Error deleting file: ", e); } });
//     }
// });

// app.post("/api/send-template", async (req, res) => {
//     const { to, templateName, language, orgId } = req.body;

//     const { whatsappToken, phoneNumberId } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);


//     try {
//         const response = await axios.post(
//             `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`,
//             {
//                 messaging_product: "whatsapp",
//                 to: to,
//                 type: "template",
//                 template: {
//                     name: templateName,
//                     language: { code: language || "en_US" }
//                 }
//             },
//             { headers: { Authorization: `Bearer ${whatsappToken}` } }
//         );

//         console.log("✅ Template sent to:", to);
//         res.json({ success: true, data: response.data });

//     } catch (error) {
//         console.error("❌ Error:", error.response?.data || error.message);
//         res.status(500).json({ success: false, error: error.response?.data });
//     }
// });

// // app.get("/api/media/:mediaId", async (req, res) => {
// //     try {
// //         const { mediaId } = req.params;
// //////////////////////////////////////new media
// // ==================== FINAL STABLE MEDIA ROUTE ====================

// // ==================== STREAMING MEDIA ROUTE (FIXED FOR TUNNELS) ====================
// app.get("/api/media/:mediaId", async (req, res) => {
//     // 1. CORS Headers (Sabse pehle)
//     res.setHeader("Access-Control-Allow-Origin", "*");
//     res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
//     res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

//     try {
//         const { mediaId } = req.params;
//         const { orgId } = req.query;

//         if (!mediaId || mediaId === "undefined") return res.status(404).send("No ID");

//         // 2. Token Fetch
//         const { whatsappToken } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);
//         if (!whatsappToken) return res.status(401).send("Unauthorized");

//         // 3. Get URL from Meta
//         const urlRes = await axios.get(
//             `https://graph.facebook.com/v22.0/${mediaId}`,
//             { headers: { Authorization: `Bearer ${whatsappToken}` } }
//         );

//         const mediaUrl = urlRes.data.url;

//         // 4. STREAM REQUEST (Bina buffer kiye data aage bhejo)
//         const response = await axios({
//             method: 'GET',
//             url: mediaUrl,
//             responseType: 'stream', // <--- Stream Mode ON
//             headers: { 
//                 Authorization: `Bearer ${whatsappToken}`,
//                 "User-Agent": "curl/7.64.1"
//             }
//         });

//         // 5. Set Correct Headers
//         if (response.headers['content-type']) {
//             res.setHeader("Content-Type", response.headers['content-type']);
//         }
//         if (response.headers['content-length']) {
//             res.setHeader("Content-Length", response.headers['content-length']);
//         }
        
//         // *** SABSE IMPORTANT FIX ***
//         // Meta data ko compress karta hai, lekin hum usay khol ke bhej rahe hain.
//         // Agar yeh header nahi hataya to 'Protocol Error' aayega.
//         res.removeHeader("content-encoding");
//         res.removeHeader("transfer-encoding");
        
//         // Cache Control
//         res.setHeader("Cache-Control", "public, max-age=31536000");

//         // 6. Pipe Data (Direct Meta -> Node -> Frontend)
//         response.data.pipe(res);

//         // Error Handling
//         response.data.on('error', (err) => {
//             console.error("Stream Error:", err);
//             if(!res.headersSent) res.status(500).end();
//         });

//     } catch (e) {
//         console.error("Media Route Error:", e.message);
//         if (!res.headersSent) res.status(500).send("Failed");
//     }
// });
// //         const { orgId } = req.query;

// //         if (!mediaId || mediaId === "undefined") return res.status(404).send("No media");

// //         console.log("MediaId: ", mediaId, " OrgId: ", orgId);


// //         const { whatsappToken, _ } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);

// //         console.log("Whatsapp token: ", whatsappToken);


// //         const urlRes = await axios.get(
// //             `https://graph.facebook.com/v22.0/${mediaId}`,
// //             { headers: { Authorization: `Bearer ${whatsappToken}` } }
// //         );

// //         const stream = await axios({
// //             method: "GET",
// //             url: urlRes.data.url,
// //             responseType: "stream",
// //             headers: { Authorization: `Bearer ${whatsappToken}` }
// //         });



// //         res.setHeader("Content-Type", urlRes.data.mime_type);
// //         stream.data.pipe(res);
// //     } catch (e) {
// //         res.status(404).send("Media not found");
// //     }
// // });


// // app.get("/api/media/:mediaId", async (req, res) => {
// //   try {
// //     const { mediaId } = req.params;
// //     if (!mediaId || mediaId === "undefined") return res.status(404).send("No media");

// //     // const { whatsappToken, phoneNumberId } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);

// //     const urlRes = await axios.get(
// //       `https://graph.facebook.com/v22.0/${mediaId}`,
// //       { headers: { Authorization: `Bearer EAAQZBh1xCJNwBQpNjLQIP7SRwEeuaxAXnji6MJEHZADHnj1EtEwgPNRP62vsMTC8iSvkgFsOEQdINPrDvsK9QZCMOlJfqmmvtDUPjmj3NZAzqMha0gfr50bPggJQlhIaM8NpfF9Q4ONU6UmWTfdicwGgVva7oowljrXDbWbzhgKuyUHVjpAflI4VUryObQZDZD` } }
// //     );

// //     const stream = await axios({
// //       method: "GET",
// //       url: urlRes.data.url,
// //       responseType: "stream",
// //       headers: { Authorization: `Bearer EAAQZBh1xCJNwBQpNjLQIP7SRwEeuaxAXnji6MJEHZADHnj1EtEwgPNRP62vsMTC8iSvkgFsOEQdINPrDvsK9QZCMOlJfqmmvtDUPjmj3NZAzqMha0gfr50bPggJQlhIaM8NpfF9Q4ONU6UmWTfdicwGgVva7oowljrXDbWbzhgKuyUHVjpAflI4VUryObQZDZD"` }
// //     });



// //     res.setHeader("Content-Type", urlRes.data.mime_type);
// //     stream.data.pipe(res);
// //   } catch (e) {
// //     res.status(404).send("Media not found");
// //   }
// // });

// app.get("/api/messages", async (req, res) => {
//     try {
//         const { sessionId, number, page, perPage } = req.query;

//         if (!sessionId || !number) {
//             return res.status(400).json({ error: 'sessionId and number are required parameters.' });
//         }

//         const messages = await GetAllMetaMessages(sessionId, number, parseInt(page), parseInt(perPage));
//         res.status(200).json(messages);

//     } catch (error) {
//         console.error(`Failed !!! `, error);
//         res.status(500).json({ error: 'Server Error.' });

//     }
// });

// // app.listen(PORT  ,async () => {
// //     console.log(`Server is running on port ${PORT}`);
// //     // Optional: Restore sessions on startup
// //     await sessionManager.restoreSessions();
// // });


// setInterval(updateAccessTokens, 15 * 60 * 1000);


// setInterval(createLead, 5 * 60 * 1000); // 5 minutes in milliseconds

// setInterval(UpdateStausToZohoCRM, 5 * 60 * 1000); // 5 minutes in milliseconds

// setInterval(fillNullNumbers, 100 * 60 * 1000); // 100 minutes in miliseconds

// setInterval(fillNullOrgId, 100 * 60 * 1000); // 100 minutes in miliseconds

// setInterval(deleteFilteredMessages, 1 * 60 * 1000); // 100 minutes in miliseconds



// let ipAddr = getIpAddress();



// ipAddr = ipAddr != null ? ipAddr : 'localhost';


// // server.listen(PORT, ipAddr , async () => {
// //     console.log(`Server is running on port http://${ipAddr}:${PORT}`);
// //     await connectDB()
// //     await sessionManager.restoreSessions();
// //     // await updateAccessTokens();
// // });

// server.listen(PORT, async () => {
//     console.log(`Server is running on port http://localhost:${PORT}`);
//     await connectDB()
//     await sessionManager.restoreSessions();
//     // await updateAccessTokens();
// });





// // server.listen(PORT ,'192.168.100.206', async () => {
// //     console.log(`Server is running on http://192.168.100.206:${PORT}`);
// //     // Optional: Restore sessions on startup
// //     await sessionManager.restoreSessions();
// //     // await updateAccessTokens();
// // });





import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from "cors";
import path from 'path';
import os from 'os';
import fs from 'fs';
import axios from 'axios';
import multer from 'multer';
import ffmpeg from "fluent-ffmpeg";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";

// === IMPORT ALIASING TO FIX NODE 22 ERROR ===
import NodeFormData from 'form-data'; // <--- Yeh naam change kiya hai

import sessionRouter from './routes/sessionRouter.js';
import clientRouter from './routes/clientRouter.js';
import messageRouter from './routes/messageRouter.js';
import zohoRouter from './routes/zohoRoutes.js';
import agentRouter from './routes/agentRoutes.js';
import whatsappMessageRouter from './routes/whatsappMessageRoutes.js';
import authRouter from './routes/authRoutes.js';
import automationRouter from './routes/automationRoutes.js';
import creatorRouter from './routes/creatorRoutes.js';
import metaRouter from './routes/metaRoutes.js';
import { connectDB } from './dbConnection/dbConnect.js';
import { updateAccessTokens } from './zohoHanlder/interval.js';
import { createLead } from './zohoHanlder/createLead.js';
import { UpdateStausToZohoCRM } from './zohoHanlder/updateStatusToZohoCRM.js';
import { getPhoneNumberIdAndWhatsappAccessTokenByOrgId } from './zohoHanlder/utils.js';
import { createMetaMessageRecord, deleteFilteredMessages, fillNullNumbers, fillNullOrgId, findMessageById, findOrgIdBySessionId, GetAllMetaMessages } from './models/message.js';
import { FILE_UPLOAD_PATH, widgetFilePath } from './constant.js';

const app = express();
const server = createServer(app);

const PORT = 8000;

// ==================== 1. CONFIGURATION ====================
app.use(cors({ origin: '*' }));
app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
        credentials: true
    },
    transports: ['polling', 'websocket']
});

io.on("connection", (socket) => {
    console.log("✅ Socket Connected:", socket.id);
    socket.on("disconnect", () => console.log("❌ Socket Disconnected"));
});

// ==================== 2. LOCAL UPLOAD STORAGE (FIX ENOENT) ====================
// Temp folder hata kar local folder use kar rahe hain
const UPLOAD_DIR = path.join(process.cwd(), 'local_uploads'); 

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_')) // Spaces hata diye
});
const upload = multer({ storage: storage });

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const convertToOgg = (inputPath) => {
    return new Promise((resolve, reject) => {
        const outputPath = inputPath + ".ogg";
        ffmpeg(inputPath)
            .toFormat('ogg')
            .audioCodec('libopus')
            .on('error', reject)
            .on('end', () => resolve(outputPath))
            .save(outputPath);
    });
};

// ==================== 3. ROUTES ====================
app.get('/', (req, res) => res.send({ message: "Server Running", success: true }));
app.get('/qr', (req, res) => res.sendFile('/qr.html', { root: '.' }));

app.use('/session', sessionRouter);
app.use('/client', clientRouter);
app.use('/message', messageRouter);
app.use('/zoho', zohoRouter);
app.use('/agent', agentRouter);
app.use('/whatsapp-message', whatsappMessageRouter);
app.use('/files', express.static(FILE_UPLOAD_PATH));
app.use('/app', express.static(widgetFilePath));
app.use('/auth', authRouter);
app.use('/automation', automationRouter);
app.use('/creator', creatorRouter);
app.use('/meta', metaRouter);

app.get('/callback', (req, res) => {
    if (req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === "aneer321") {
        res.status(200).send(req.query["hub.challenge"]);
    } else res.sendStatus(403);
});

app.post("/callback", async (req, res) => {
    const payload = req.body;
    try {
        let messageObj = payload.entry?.[0]?.changes?.[0]?.value;
        if (!messageObj || !messageObj.messages) return res.sendStatus(200);

        let entityId = messageObj.metadata.phone_number_id;
        let messages = messageObj.messages[0];
        
        let isReply = !!messages.context;
        let replyMessageId = messages.context ? messages.context.id : null;
        
        let messageType = messages.type;
        let textBody, caption, mediaId;
        
        if (messageType === "text") textBody = messages.text.body;
        else if (messageType === "image") { caption = messages.image.caption; mediaId = messages.image.id; }
        else if (messageType === "audio") { mediaId = messages.audio.id; }
        else if (messageType === "video") { caption = messages.video.caption; mediaId = messages.video.id; }
        else if (messageType === "document") { caption = messages.document.caption; mediaId = messages.document.id; }

        let newData = {
            sessionId: entityId,
            number: messages.from,
            messageId: messages.id,
            messageType: "Incoming",
            message: textBody,
            type: messageType === "text" ? "text" : messageType,
            isMeta: true,
            mediaId: mediaId,
            caption: caption,
            isReply: isReply
        };

        if (isReply) {
            let message = await findMessageById(replyMessageId);
            newData.replyMessage = message ? (message.message || "Media") : "Media";
        }

        let getOrgId = await findOrgIdBySessionId(entityId);
        if (getOrgId) newData.orgId = getOrgId.orgId;

        await createMetaMessageRecord(newData);
        io.emit("message:new", newData);

        res.json({ success: true });
    } catch (error) {
        console.error("Webhook Error:", error);
        res.json({ success: false });
    }
});

// ==================== 4. SEND API (FIXED FOR NODE 22) ====================
app.post("/api/send", upload.single("file"), async (req, res) => {
    const { to, text, replyToId, type, orgId } = req.body;
    const file = req.file;
    const { whatsappToken, phoneNumberId } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);
    if (!whatsappToken) return res.status(400).json({ error: "Invalid Token" });

    let filesToCleanup = [];
    try {
        let payload = { messaging_product: "whatsapp", recipient_type: "individual", to };
        if (replyToId) {
            const originalMsg = await findMessageById(replyToId);
            if (originalMsg?.messageId) payload.context = { message_id: originalMsg.messageId };
        }

        let savedMediaId = null;
        let messageType = "text";

        if (file) {
            filesToCleanup.push(file.path);
            let finalPath = file.path;
            let finalMime = file.mimetype;
            let finalName = file.originalname;

            if (type === "audio" || file.mimetype.includes("audio")) {
                try {
                    finalPath = await convertToOgg(file.path);
                    finalMime = "audio/ogg";
                    filesToCleanup.push(finalPath);
                } catch(e){}
            }

            // --- FIX FOR NODE 22 BLOB ERROR ---
            const formData = new NodeFormData(); // Use the aliased Import
            formData.append("messaging_product", "whatsapp");
            formData.append("file", fs.createReadStream(finalPath), { filename: finalName, contentType: finalMime });

            const uploadRes = await axios.post(`https://graph.facebook.com/v22.0/${phoneNumberId}/media`, formData, { headers: { Authorization: `Bearer ${whatsappToken}`, ...formData.getHeaders() } });
            savedMediaId = uploadRes.data.id;

            if (type === "audio" || finalMime.includes("audio")) messageType = "audio";
            else if (type === "video" || finalMime.startsWith("video")) messageType = "video";
            else if (type === "image") messageType = "image";
            else messageType = "document";

            payload.type = messageType;
            payload[messageType] = { id: savedMediaId };
            if (text && messageType !== "audio") payload[messageType].caption = text;
        } else {
            payload.type = "text";
            payload.text = { body: text };
        }

        const sendRes = await axios.post(`https://graph.facebook.com/v22.0/${phoneNumberId}/messages`, payload, { headers: { Authorization: `Bearer ${whatsappToken}` } });
        const metaMessageId = sendRes.data.messages[0].id;

        let newData = {
            sessionId: phoneNumberId, number: to, messageId: metaMessageId, messageType: "Outgoing",
            message: text || '', type: messageType, isMeta: true, mediaId: savedMediaId,
            caption: text, isReply: !!replyToId, orgId
        };

        await createMetaMessageRecord(newData);
        io.emit("message:new", newData);
        res.json({ success: true, messageId: metaMessageId });

    } catch (e) {
        console.error("Send Error Details:", e.response?.data || e.message);
        res.status(500).json({ error: "Failed to send message" });
    } finally {
        // Cleanup with delay to ensure stream is closed
        setTimeout(() => {
            filesToCleanup.forEach(f => { try { fs.unlinkSync(f); } catch {} });
        }, 1000);
    }
});

app.get("/api/media/:mediaId", async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    try {
        const { mediaId } = req.params;
        const { orgId } = req.query;
        const { whatsappToken } = await getPhoneNumberIdAndWhatsappAccessTokenByOrgId(orgId);
        
        if (!whatsappToken) return res.status(401).send("No Token");

        const urlRes = await axios.get(`https://graph.facebook.com/v22.0/${mediaId}`, { headers: { Authorization: `Bearer ${whatsappToken}` } });
        
        const response = await axios({
            method: 'GET',
            url: urlRes.data.url,
            responseType: 'stream',
            headers: { Authorization: `Bearer ${whatsappToken}`, "User-Agent": "curl/7.64.1" }
        });

        if (response.headers['content-type']) res.setHeader("Content-Type", response.headers['content-type']);
        if (response.headers['content-length']) res.setHeader("Content-Length", response.headers['content-length']);
        res.removeHeader("content-encoding");
        res.setHeader("Cache-Control", "public, max-age=31536000");

        response.data.pipe(res);
    } catch (e) {
        if (!res.headersSent) res.status(500).send("Error");
    }
});

app.get("/api/messages", async (req, res) => {
    try {
        const { sessionId, number, page, perPage } = req.query;
        const messages = await GetAllMetaMessages(sessionId, number, parseInt(page), parseInt(perPage));
        res.status(200).json(messages);
    } catch (e) { res.status(500).json({ error: 'Server Error' }); }
});

setInterval(updateAccessTokens, 15 * 60 * 1000);
setInterval(createLead, 5 * 60 * 1000);
setInterval(UpdateStausToZohoCRM, 5 * 60 * 1000);
setInterval(fillNullNumbers, 100 * 60 * 1000);
setInterval(fillNullOrgId, 100 * 60 * 1000);
setInterval(deleteFilteredMessages, 1 * 60 * 1000);

server.listen(PORT, async () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
    await connectDB();
});
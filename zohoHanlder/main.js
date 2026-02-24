/**
 * @typedef {Object} WhatsappMessage
 * @property {string} [messageType]
 * @property {string} [fileUrl]
 * @property {string} [number]
 * @property {string} sessionId
 * @property {string} [Status]
 * @property {string} [messageId]
 * @property {string} [replyMessage]
 * @property {string} [message]
 * @property {string} [type]
 */


/** @type {WhatsappMessage} */


import axios from 'axios';
import express from 'express';


import { checkReplyMessage, extractKeysFromReply, findContactAndUpdate, findLeadAndUpdate, extractFileFromWhatsapp, sessionIdObjectExtract, readDataFromFile, saveDataToFile, getCurrentTime, isPresentMessageId, saveFileToStorage, readTriggerDataFromFile, saveTriggerDataToFile, findAgentSocketId, getOrgOwnerSocketInfo, findOwnerMultiStatus } from './utils.js';
import { checkPhoneQueue, createLead } from './createLead.js';
import { fileTypeFromBuffer } from "file-type"
import { whatsappModuleName } from '../constant.js';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { AddToStatusQueue, UpdateStausToZohoCRM } from './updateStatusToZohoCRM.js';
import { createMessageRecord, findMessageById, getMessagesByNumber, getPhoneSenderNumber, updateStatusById } from '../models/message.js';
import { log } from 'console';

import { jidNormalizedUser } from "@whiskeysockets/baileys";




export const app = express();

export const server = createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
        credentials: true,
    },
});


io.on("connection", (socket) => {

    // console.log("Socket Connected ::: ", socket.id);


    socket.on("MADAAA_Call", async (payload) => {
        console.log("Payload for MADAA Call ::: ", payload);
        const storedData = await readDataFromFile();
        console.log("Stored Data ::: ", storedData);

        let isExitsUser = false;


        for (let i in storedData) {
            // let count = 1;


            if (storedData[i].id == payload.userId) {
                isExitsUser = true;
                console.log("User Exits Updating Socket ID ... ", isExitsUser);
                break;
            }
        }

        if (isExitsUser == false) {
            console.log("User Not Exits Creating ... ", isExitsUser);

            let newObj = {};
            for (let i in storedData) {
                if (storedData[i].orgId == payload.orgId) {
                    newObj.id = payload.userId;
                    newObj.primaryEmail = payload.email;
                    newObj.accessToken = storedData[i].accessToken;
                    newObj.refreshToken = storedData[i].refreshToken;
                    newObj.clientId = storedData[i].clientId;
                    newObj.secretId = storedData[i].secretId;
                    newObj.baseUrl = storedData[i].baseUrl;
                    newObj.orgId = payload.orgId;
                    newObj.socketId = socket.id;
                    newObj.multi = storedData[i].multi;

                    newObj.status = "connected";
                    storedData.push(newObj);
                    await saveDataToFile(storedData);
                    break;

                }
            }
        }


    });

    socket.on('meta-register', async (payload) => {
        console.log("Meta Register Payload ::: ", payload);
        const storedData = await readDataFromFile();
        for (let i in storedData) {
            if (storedData[i].orgId == payload.orgId) {
                if (!Array.isArray(storedData[i].socketInfo)) {
                    storedData[i].socketInfo = [];
                }

                const existingUserIndex = storedData[j].socketInfo.findIndex(
                    (user) => user.userId == payload.userId
                );

                if (existingUserIndex !== -1) {
                    // Update existing user
                    storedData[i].socketInfo[existingUserIndex].socketId = socket.id;
                    storedData[i].socketInfo[existingUserIndex].status = "connected";
                    console.log("Socket ID updated for existing user.");
                } else {
                    // Add new user
                    storedData[i].socketInfo.push({
                        userEmail: payload.email,
                        userId: payload.userId,
                        socketId: socket.id,
                        status: "connected",
                    });
                    console.log("New user added to socketInfo.");
                }


            }
        }
        await saveDataToFile(storedData);

    })

    socket.on("register-agent", async (payload) => {
        const data = await readTriggerDataFromFile();
        console.log("Emit From Agent CRM Called .... ");

        // console.log("Agent Data: ", data);
        for (let i = 0; i < data.length; i++) {
            if (data[i].agentId == payload.agentId) {
                data[i].socketId = socket.id;
                data[i].status = "connected";

                await saveTriggerDataToFile(data);
                break;
            }
        }
    })



    socket.on("register-user", async (payload) => {

        const storedData = await readDataFromFile();

        for (let i in storedData) {

            if (storedData[i].id == payload.userId) {
                if (storedData[i].multi == true || storedData[i].multi == "true") {
                    storedData[i].socketId = socket.id;
                    storedData[i].status = "connected";
                }
                if (storedData[i].multi == false || storedData[i].multi == "false") {
                    for (let j in storedData) {
                        if (storedData[j].orgId == payload.orgId && storedData[j].role == "admin") {
                            if (!Array.isArray(storedData[j].socketInfo)) {
                                storedData[j].socketInfo = [];
                            }
                            const existingUserIndex = storedData[j].socketInfo.findIndex(
                                (user) => user.userId == payload.userId
                            );

                            if (existingUserIndex !== -1) {
                                // Update existing user
                                storedData[j].socketInfo[existingUserIndex].socketId = socket.id;
                                console.log("Socket ID updated for existing user.");
                            } else {
                                // Add new user
                                storedData[j].socketInfo.push({
                                    userEmail: payload.email,
                                    userId: payload.userId,
                                    socketId: socket.id,
                                });
                                console.log("New user added to socketInfo.");
                            }
                        }
                    }
                }


            }
        }

        await saveDataToFile(storedData);

    });

    socket.on("disconnect", async () => {
        // console.log(`Client disconnected: ${socket.id}`);
        const storedData = readDataFromFile();
        for (let i in storedData) {
            if (storedData[i].socketId == socket.id) {
                storedData[i].status = "disconnected";
            }
        }

        for (let i in storedData) {
            if (storedData[i].role == "admin") {
                if (!Array.isArray(storedData[i].socketInfo)) {
                    storedData[i].socketInfo = [];
                }
                for (let j in storedData[i].socketInfo) {
                    if (storedData[i].socketInfo[j].socketId == socket.id) {
                        storedData[i].socketInfo[j].status = "disconnected";
                    }
                }
            }
        }

        saveDataToFile(storedData);

        const agentData = await readTriggerDataFromFile();
        for (let i in agentData) {
            if (agentData[i].socketId == socket.id) {
                agentData[i].status = "disconnected";
                await saveTriggerDataToFile(agentData);
                break;
            }
        }
    });
});


async function handleIncomingMessage(message, sessionId, isAgent) {
    try {
        let messageid = message.key.id || "No ID"

        if (isAgent) {
            const findAgentId = await findAgentSocketId(sessionId);
            console.log("-----------------------");
            console.log("Sending Data To Agent Via Socket ", sessionId);

            let obj = {
                messageId: messageid,
            }

            console.log("Obj :: ", obj);

            console.log("Socket Agent ID ::: ", findAgentId);



            io.to(findAgentId).emit("whastapp-message", obj);

            console.log("-----------------------");

        }

        console.log("Handle incoming Message ::: ", message);


        /** @type {WhatsappMessage} */
        let newData = {}

        if (sessionId == undefined || sessionId == null) {
            return false;
        }

        let sessionIdObject = await sessionIdObjectExtract(sessionId);

        if (sessionIdObject == undefined || sessionIdObject == null) {
            return false;
        }



        let accessToken = sessionIdObject.accessToken;

        let socketId = null;

        let findOwner = await findOwnerMultiStatus(sessionIdObject.orgId);

        let multi = findOwner.multi;

        if (multi == false || multi == "false") {
            let sessionUsers = findOwner.socketInfo;
            for (let i in sessionUsers) {
                if (sessionUsers[i].userId == sessionId && sessionUsers[i].status == "connected") {
                    socketId = sessionUsers[i].socketId;
                }
            }
        } else {
            if (sessionIdObject.status == "connected") {
                socketId = sessionIdObject.socketId
            }
        }

        let baseUrl = sessionIdObject.baseUrl;
        baseUrl = baseUrl.split(".")[2];
        let personName = message.pushName || "No Name"
        let senderNumber;
        if (message?.key?.senderPn != undefined) {
            senderNumber = message?.key?.senderPn.split("@")[0]
        } else {
            senderNumber = message.key.remoteJid.split("@")[0]
        }
        let messageType = message.key.fromMe ? "Outgoing" : "Incoming";

        let deviceId = message.key.remoteJid;

        if (deviceId.startsWith("9")) {
            deviceId = message.key.senderLid
        }


        if ((senderNumber == "No Number" || senderNumber == "status") || (senderNumber.length < 8 || senderNumber.length > 13)) {
            return false;
        }

        let isReply = await checkReplyMessage(message.message);

        let mapData = {};
        let socketBody = {};



        if (isReply) {
            let { content, repliedMessageId } = await extractKeysFromReply(message.message);

            const repliedMessage = await findMessageById(repliedMessageId);

            newData = {
                sessionId: sessionId,
                messageId: messageid,
                message: content,
                type: "text",
                fileUrl: "",
                number: senderNumber,
                messageType: messageType,
                status: "received",
                deviceId: deviceId
            }

            socketBody = {
                sessionId: sessionId,
                messageId: messageid,
                message: content,
                type: "text",
                fileUrl: "",
                number: senderNumber,
                messageType: messageType,
                status: "received",
                time: getCurrentTime(),

            }

            console.log("Replied Message ::: ", repliedMessage);

            if (repliedMessage.type == 'text') {
                newData.replyMessage = repliedMessage.message;
                socketBody.replyMessage = repliedMessage.message;
            } else {
                newData.replyMessage = repliedMessage.fileUrl;
                socketBody.replyMessage = repliedMessage.fileUrl;
            }

        } else {
            let content = message.message.conversation || "No Content"


            socketBody = {
                sessionId: sessionId,
                messageId: messageid,
                message: content,
                type: "text",
                fileUrl: "",
                number: senderNumber,
                messageType: messageType,
                Status: "received",
                time: getCurrentTime()

            }

            newData = {
                sessionId: sessionId,
                messageId: messageid,
                message: content,
                type: "text",
                number: senderNumber,
                messageType: messageType,
                Status: "received",
                deviceId: deviceId
            }
        }


        await createMessageRecord(newData);

        if (socketId != null) {
            console.log("Socket Id: ", socketId, " Emitting Message: ", socketBody);
            io.to(socketId).emit("whastapp-message", socketBody);

        }

        console.log("Base URl before passing ...", baseUrl);


        checkPhoneQueue(senderNumber, personName, accessToken, baseUrl, false);
        await createLead();

    } catch (error) {
        console.log("Error While Incoming MEssage ::: ", error);

    }
}


async function handleIncomingFiles(message, fileBuffer, sessionId, isAgent) {

    console.log("Handle Incoming Function Triggered!!!");

    let messageid = message.key.id || "No ID"

    if (isAgent) {
        const findAgentId = await findAgentSocketId(sessionId);
        io.to(findAgentId).emit("whastapp-message", {
            messageId: messageid,
        });
    }


    /** @type {WhatsappMessage} */
    let newData = {}

    if (sessionId == undefined || sessionId == null) {
        return false;
    }

    let sessionIdObject = await sessionIdObjectExtract(sessionId);


    if (sessionIdObject == undefined || sessionIdObject == null) {
        return false;
    }

    let accessToken = sessionIdObject.accessToken;
    let baseUrl = sessionIdObject.baseUrl;


    let socketId = null;

    let findOwner = await findOwnerMultiStatus(sessionIdObject.orgId);

    let multi = findOwner.multi;

    if (multi == false || multi == "false") {
        let sessionUsers = findOwner.socketInfo;
        for (let i in sessionUsers) {
            if (sessionUsers[i].userId == sessionId && sessionUsers[i].status == "connected") {
                socketId = sessionUsers[i].socketId;
            }
        }
    } else {
        if (sessionIdObject.status == "connected") {
            socketId = sessionIdObject.socketId
        }
    }


    baseUrl = baseUrl.split(".")[2];
    let personName = message.pushName || "No Name"
    // let messageid = message.key.id || "No ID"
    let senderNumber;

    if (message?.key?.senderPn != undefined) {
        senderNumber = message?.key?.senderPn.split("@")[0]
    } else {
        senderNumber = message.key.remoteJid.split("@")[0]
    }

    if ((senderNumber == "No Number" || senderNumber == "status") || (senderNumber.length < 8 || senderNumber.length > 13)) {
        return false;
    }

    let messageType = message.key.fromMe ? "Outgoing" : "Incoming";

    let variableName = "";
    let filename = ""
    let caption = "";

    if (message.message.imageMessage) {
        variableName = "imageMessage";
        filename = "image";
        caption = message.message.imageMessage.caption || "";
    } else if (message.message.videoMessage) {
        variableName = "videoMessage";
        filename = "video";
        caption = message.message.videoMessage.caption || "";
    } else if (message.message.documentMessage) {
        variableName = "documentMessage";
        filename = message.message.documentMessage.fileName || "document";
        caption = message.message.documentMessage.caption || "";
    } else if (message.message.audioMessage) {
        variableName = "audioMessage";
        filename = "audio";
        caption = message.message.audioMessage.caption || "";
    }

    let deviceId = message.key.remoteJid;
    if (deviceId.startsWith("9")) {
        deviceId = message.key.senderLid
    }



    const checkFiletype = await fileTypeFromBuffer(fileBuffer);

    const filePath = await saveFileToStorage(fileBuffer, checkFiletype, sessionId);
    console.log("File Path ::: ", filePath);



    // let fileBlob = new Blob([fileBuffer], { type: checkFiletype.mime })




    let isReply = await checkReplyMessage(message.message[variableName], true);


    let mapData = {};
    let socketBody = {};

    if (isReply) {

        socketBody = {
            sessionId: sessionId,
            messageId: messageid,
            type: "file",
            fileUrl: filePath,
            number: senderNumber,
            messageType: messageType,
            status: "received",
            time: getCurrentTime()

        };



        const repliedMessage = await findMessageById(message.message[variableName].contextInfo.stanzaId);
        console.log("Replied Message ::: ", repliedMessage);

        newData = {
            sessionId: sessionId,
            messageId: messageid,
            type: "file",
            fileUrl: filePath,
            number: senderNumber,
            messageType: messageType,
            deviceId: deviceId,

            status: "received",
            fileType: message.message[variableName].mimetype,
        }

        if (repliedMessage.type == 'text') {
            newData.replyMessage = repliedMessage.message;
            socketBody.replyMessage = repliedMessage.message;
        } else {
            newData.replyMessage = repliedMessage.fileUrl;
            socketBody.replyMessage = repliedMessage.fileUrl;
        }


    } else {

        socketBody = {
            sessionId: sessionId,
            messageId: messageid,
            type: "file",
            fileUrl: filePath,
            number: senderNumber,
            messageType: messageType,
            deviceId: deviceId,

            Status: "received",
            time: getCurrentTime(),
            fileType: message.message[variableName].mimetype,

        };

        newData = {
            sessionId: sessionId,
            messageId: messageid,
            message: "",
            type: "file",
            fileUrl: filePath,
            number: senderNumber,
            messageType: messageType,
            Status: "received"
        }

    }

    if (socketId != null) {
        console.log("Socket Id: ", socketId, " Emitting Message: ", socketBody);
        io.to(socketId).emit("whastapp-message", socketBody);

    }

    await createMessageRecord(newData);

    checkPhoneQueue(senderNumber, personName, accessToken, baseUrl, false);
    await createLead();

}



async function handleOutgoingMessage(message, sessionId) {
    try {

        // console.log("Message ::: ", message);


        console.log("Handle outgoing message: ", message);
        // /** @type {WhatsappMessage} */
        let newData = {}

        if (sessionId == undefined || sessionId == null) {
            console.log("Session Id is not defined");

            return false;
        }
        let sessionIdObject = await sessionIdObjectExtract(sessionId);

        if (sessionIdObject == undefined || sessionIdObject == null) {
            console.log("Session ID is not found in data.jsony");

            return false;
        }

        // console.log("sessionIdObject ::: ", sessionIdObject);


        let accessToken = sessionIdObject.accessToken;
        let baseUrl = sessionIdObject.baseUrl;
        let moduleName = sessionIdObject.moduleName;
        // let accessToken = sessionId.accessToken;

        baseUrl = baseUrl.split(".")[2];
        let personName = message.pushName || "No Name"
        let messageid = message.key.id || "No ID";

        let deviceId = message.key.remoteJid;

        let messageType = message.key.fromMe ? "Outgoing" : "Incoming";

        console.log("Person Name :: ", personName);
        console.log("messageid :: ", messageid);
        console.log("Device Id :: ", deviceId);
        console.log("Message Type :: ", messageType);


        let isReply = await checkReplyMessage(message.message);

        console.log("Is Reply :: ", isReply);

        let { number } = await getPhoneSenderNumber(deviceId, sessionId);

        console.log("Number Extracted ::: ", number);

        if (isReply) {

            let content = message.message.extendedTextMessage.text;

            console.log("Reply Message ID ::: ", message.message.extendedTextMessage.contextInfo.stanzaId);

            const repliedMessage = await findMessageById(message.message.extendedTextMessage.contextInfo.stanzaId);


            if (repliedMessage == null) {
                return false
            }

            newData = {
                sessionId: sessionId,
                messageId: messageid,
                message: content,
                type: "text",
                fileUrl: "",
                messageType: messageType,
                Status: "sent",
                deviceId: deviceId,
                number: number

            }


            // console.log("Replied Message ::: ", repliedMessage);

            if (repliedMessage.type == 'text') {
                newData.replyMessage = repliedMessage.message;
            } else {
                newData.replyMessage = repliedMessage.fileUrl;

            }


        } else {
            let content = message.message.conversation || "No Content"

            console.log("Content :: ", content);


            newData = {
                sessionId: sessionId,
                messageId: messageid,
                message: content,
                type: "text",
                fileUrl: "",
                messageType: messageType,
                status: "sent",
                deviceId: deviceId,
                number: number

            }
        }

        console.log("New Data ::: ", newData);

        await createMessageRecord(newData);

    } catch (error) {
        console.log("Wishing You All the best ::: ", error);

    }


}


async function handleOutgoingFiles(message, fileBuffer, sessionId) {
    try {

        console.log("Handle Outgoing Files ::: ", message);


        if (sessionId == undefined || sessionId == null) {
            return false;
        }
        let sessionIdObject = await sessionIdObjectExtract(sessionId);

        if (sessionIdObject == undefined || sessionIdObject == null) {
            return false;
        }

        console.log("Session Id object: ", sessionIdObject);


        let accessToken = sessionIdObject.accessToken;
        let baseUrl = sessionIdObject.baseUrl;
        let moduleName = sessionIdObject.moduleName;
        // let accessToken = sessionId.accessToken;
        baseUrl = baseUrl.split(".")[2];
        let personName = message.pushName || "No Name"
        let messageid = message.key.id || "No ID"
        // let senderNumber = message.key.remoteJid.split("@")[0] || "No Number"
        let deviceId = message.key.remoteJid;
        let messageType = message.key.fromMe ? "Outgoing" : "Incoming";
        let variableName = "";
        let filename = ""
        let caption = "";


        if (message.message.imageMessage) {
            variableName = "imageMessage";
            filename = "image";
            caption = message.message.imageMessage.caption || "";
        } else if (message.message.videoMessage) {
            variableName = "videoMessage";
            filename = "video";
            caption = message.message.videoMessage.caption || "";
        } else if (message.message.documentMessage) {
            variableName = "documentMessage";
            filename = message.message.documentMessage.fileName || "document";
            caption = message.message.documentMessage.caption || "";
        } else if (message.message.audioMessage) {
            variableName = "audioMessage";
            filename = "audio";
            caption = message.message.audioMessage.caption || "";
        }



        const checkFiletype = await fileTypeFromBuffer(fileBuffer);


        const filePath = await saveFileToStorage(fileBuffer, checkFiletype, sessionId);
        console.log("File Path ::: ", filePath);



        let isReply = await checkReplyMessage(message.message[variableName], true);


        console.log("Is Reply ::: ", isReply);


        let newData = {};

        let { number } = await getPhoneSenderNumber(deviceId, sessionId);


        if (isReply == true) {
            //  let { content, repliedMessageId } = await extractKeysFromReply(message.message, true , true);
            // console.log("Reply File ID ::: ", message.message[variableName].contextInfo.stanzaId);

            const repliedMessage = await findMessageById(message.message[variableName].contextInfo.stanzaId);


            console.log("Reply Message Payload Object ::: ", repliedMessage);


            newData = {
                sessionId: sessionId,
                messageId: messageid,
                type: "file",
                fileUrl: filePath,
                number: number,
                messageType: messageType,
                status: "sent",
                fileType: message.message[variableName].mimetype,
                deviceId: deviceId
            }

            if (repliedMessage.type == 'text') {
                newData.replyMessage = repliedMessage.message;
            } else {
                newData.replyMessage = repliedMessage.fileUrl;
            }


        } else {
            newData = {
                sessionId: sessionId,
                messageId: messageid,
                type: "file",
                fileUrl: filePath,
                messageType: messageType,
                number: number,
                status: "sent",
                fileType: message.message[variableName].mimetype,
                deviceId: deviceId
            }

        };

        console.log("NEw Data ::: ", newData);

        await createMessageRecord(newData)



    } catch (error) {
        console.log("Wishing You All the best !!! ", error);

    }

}


async function handleMessageStatus(message, sessionId, isAgent, number = null) {
    console.log("Handle Status Message ::: ", message);

    let messageid = message.key.id || "No ID";


    let status

    if (number == null) {
        status = message.update.status;
    } else {
        status = number
    }


    if (sessionId == undefined || sessionId == null) {
        return false;
    }


    if (isAgent) {
        const findAgentId = await findAgentSocketId(sessionId);
        console.log("-----------------------");
        console.log("Sending Data To Agent Via Socket ", sessionId);

        let obj = {
            messageId: messageid,
            status: status
        }

        console.log("Obj :: ", obj);

        console.log("Socket Agent ID ::: ", findAgentId);



        io.to(findAgentId).emit("whastapp-message", obj);

        console.log("-----------------------");

    }

    console.log("Handle Message Status Function has been called");

    let sessionIdObject = await sessionIdObjectExtract(sessionId);

    if (sessionIdObject == undefined || sessionIdObject == null) {
        return false;
    }


    let accessToken = sessionIdObject.accessToken;
    let baseUrl = sessionIdObject.baseUrl;

    baseUrl = baseUrl.split(".")[2];
    let personName = message.pushName || "No Name"
    let senderNumber = jidNormalizedUser(message.key.remoteJid).split("@")[0] || "No Number"

    console.log("Sender Number for Status ::: ", senderNumber);


    let socketId = null;

    let findOwner = await findOwnerMultiStatus(sessionIdObject.orgId);

    let multi = findOwner.multi;

    if (multi == false || multi == "false") {
        let sessionUsers = findOwner.socketInfo;
        for (let i in sessionUsers) {
            if (sessionUsers[i].userId == sessionId && sessionUsers[i].status == "connected") {
                socketId = sessionUsers[i].socketId;
            }
        }
    } else {
        if (sessionIdObject.status == "connected") {
            socketId = sessionIdObject.socketId
        }
    }

    console.log("Forwarding ...", status);


    if (status == 3 && (status != 4 && status != 2)) {
        await updateStatusById(messageid, 'delivered')
        if (socketId != null) {
            console.log("Socket Id for status send: ", socketId);

            io.to(socketId).emit("whastapp-message",
                {
                    number: senderNumber,
                    status: status,
                    messageId: messageid,
                    From_Me: true,
                }
            );
        }
    }

    if (status == 4 && (status != 3 && status != 2)) {
        await updateStatusById(messageid, 'seen')
        if (socketId != null) {
            console.log("Socket Id for status send: ", socketId);

            io.to(socketId).emit("whastapp-message",
                {
                    number: senderNumber,
                    status: status,
                    messageId: messageid,
                    From_Me: true,
                }
            );


            console.log("___________________________");
        }

    }
}


// export async function sendSocketMessage(sessionId, message, isMedia = false) {

// }

export { handleIncomingMessage, handleIncomingFiles, handleOutgoingMessage, handleOutgoingFiles, handleMessageStatus }

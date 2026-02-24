import { fileTypeFromBuffer } from "file-type";
import { deleteMessageById, getMessagesBySessionId, createMessageRecord, getMessagesByNumber, countMessages, deleteAllMessages1, getAllSessionMessages, getMessagesByNumberAlongWithSessionId } from "../models/message.js";
import { deleteAllSessionFiles, getAllFilesOfSession, deleteSessionFiles, saveDataToFile, saveFileToStorage, processAndSaveFile } from "../zohoHanlder/utils.js";
import axios from "axios";



export async function GetMessages(req, res) {
    try {
        const { sessionId, number, page, perPage } = req.query;

        if (!sessionId || !number) {
            return res.status(400).json({ error: 'sessionId and number are required parameters.' });
        }



        const messages = await getMessagesBySessionId(sessionId, number, parseInt(page), parseInt(perPage));
        res.status(200).json(messages);

    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });

    }
}



export async function deleteMessage(req, res) {
    try {
        console.log("Delete Message Route Hit !!!");

        const { messageId } = req.body;
        console.log("Message Id :: ", messageId);


        const messages = await deleteMessageById(messageId);
        res.status(200).json(messages);

    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}


export async function postMessage(req, res) {

    try {
        const { data } = req.body;

        console.log("Data: ", data);


        const messages = await createMessageRecord(data);
        res.status(200).json(messages);

    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });

    }
}

// getAllFilesOfSession

export async function getAllMessagesByNumber(req, res) {
    try {
        const { number } = req.body;

        const messages = await getMessagesByNumber(number);
        console.log("Messages: ",messages );
        
        res.status(200).json(messages);
    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: ' Whatser create local record Server Error.' });
    }
}

export async function deleteMessagesByNumber(req, res) {
    try {
        const { number } = req.body;


        const messages = await deleteMessagesByNumber(number);
        res.status(200).json(messages);
    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}

export async function deleteAllMessages(req, res) {
    try {
        const messages = await deleteAllMessages1();
        res.status(200).json(messages);
    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}

export async function countAllMessages(req, res) {
    try {
        const count = await countMessages();
        res.status(200).json({ count: count });
    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}

export async function getAllMessages(req, res) {
    try {
        const messages = await getAllMessages();
        res.status(200).json(messages);
    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}

export async function deleteSessionFilz(req, res) {
    try {
        const { sessionId } = req.body;
        const result = await deleteAllSessionFiles(sessionId);
        res.status(200).json(result);
    } catch (error) {
        console.error(`Failed to delete session files: `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}

export async function getSessionFileNames(req, res) {
    try {
        const { sessionId } = req.body;
        if (!sessionId) {
            return res.status(400).json({ error: 'sessionId is required.' });
        }
        const result = await getAllFilesOfSession(sessionId);
        res.status(200).json(result);
    } catch (error) {
        console.error(`Failed to get session file names: `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}

export async function deleteFilesByPath(req, res) {
    try {
        // const { filePaths } = req.body;

        let filePaths = req.body.filePaths;

        console.log("filePath", filePaths)
        // let filePaths = ['1_20251224_1.png']

        if (!filePaths || !Array.isArray(filePaths) || filePaths.length === 0) {
            return res.status(400).json({ error: 'Invalid filePaths array.' });
        }
        console.log("Still There no error");

        const result = await deleteSessionFiles(filePaths);
        res.status(200).json(result);
    } catch (error) {
        console.error(`Failed to get session file names for delete: `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}


export async function createFileRecord(req, res) {
    try {
        const file = req.file.buffer;

        const { messageId, type, messageType, status, number, sessionId } = req.body;

        const checkFiletype = await fileTypeFromBuffer(file);

        let filePath = await saveFileToStorage(file, checkFiletype, sessionId)
        let data = {
            messageId,
            type,
            messageType,
            status,
            number,
            fileUrl: filePath,
            sessionId
        }



        await createMessageRecord(data);

        res.status(200).json(true);


    } catch (error) {
        console.error(`Failed to get session file names: `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}


export async function pursueReplyWithFile(req, res) {
    try {
        const file = req.file.buffer;
        const {  messageType, number, sessionId, replyMessage, replyMessageId } = req.body; 

        console.log("Api hit for reply file");

        console.log("Message Type ::: ", messageType );

        console.log("number ::: ", number );
        console.log("sessionId ::: ", sessionId );
        console.log("replyMessage ::: ", replyMessage );
        console.log("replyMessageId ::: ", replyMessageId );

        const checkFiletype = await fileTypeFromBuffer(file);
        console.log("Original File Type :: ", checkFiletype);

        // --- THIS IS THE ONLY PLACE YOU PROCESS AND SAVE THE FILE ---
        const result = await processAndSaveFile(file, checkFiletype, sessionId);
        console.log("Final Result:", result);

        // let serverFileUrl = "https://whatsapp.fairforse.com/testapi/file/"

        let serverFileUrl = "http://192.168.10.32:8000";

        let apiUrl = "https://whatsapp.fairforse.com/testapi/message/reply/" + sessionId;

        console.log("Apli URL ::: ", apiUrl);
        
        let fileUrl = "";

        let requestData = {};
        if (result.fileCategory == "audio") {
            fileUrl = result.filePath;
            requestData = {
                "jid": `${number}@s.whatsapp.net`,
                "quoted": {
                    "key": {
                        "remoteJid": `${number}@s.whatsapp.net`,
                        "fromMe": true,
                        "id": replyMessageId
                    },
                    "message": {
                        "conversation": replyMessage
                    }
                },
                "audio": {
                    "url": `${serverFileUrl}/${fileUrl}`,
                    "mimetype": "audio/ogg",
                    "ptt": true
                }
            }

        }

        if (result.fileCategory == "image") {
            fileUrl = result.filePath;
            requestData = {
                "jid": `${number}@s.whatsapp.net`,
                "quoted": {
                    "key": {
                        "remoteJid": `${number}@s.whatsapp.net`,
                        "fromMe": true,
                        "id": replyMessageId
                    },
                    "message": {
                        "conversation": replyMessage
                    }
                },
                "image": {
                    "url": `${serverFileUrl}/${fileUrl}`,
                }
            }
        }

        if (result.fileCategory == "document") {
            fileUrl = result.filePath;
            requestData = {
                "jid": `${number}@s.whatsapp.net`,
                "quoted": {
                    "key": {
                        "remoteJid": `${number}@s.whatsapp.net`,
                        "fromMe": true,
                        "id": replyMessageId
                    },
                    "message": {
                        "conversation": replyMessage
                    }
                },
                "document": {
                    "url": `${serverFileUrl}/${fileUrl}`,
                }
            }
        }


        console.log("Requested Data ::: ", requestData);
        


        let sendReplyMessage = await fetch(`http://192.168.10.32:8000/message/${sessionId}`,{
            method:"POST",
            headers:{
                "x-api-key":"FFJt3of4c5itnbmt",
                "content-type":"multipart/form-data"
            },
            body:JSON.stringify(requestData)
        });

        console.log("Responswe Data lllll :: ",sendReplyMessage );
        

        const data = await sendReplyMessage.json();

        console.log("File Sent Response ::: ", data);
        

        let messageIdAfterSend = data.result.key.id;

        let data1 = {
            messageId:messageIdAfterSend,
            type:'file',
            messageType:messageType,
            status:'sent',
            number,
            fileUrl: fileUrl,
            sessionId,
            replyMessage:replyMessage
        }


        await createFileRecord(data1)
        

        res.status(200).json({
            success: true,
            messageId:messageIdAfterSend,
        });

    } catch (error) {
        console.error(`Failed to process file upload: `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}



export async function getAllSessionMessages1 (req, res){
    try {
        const { id } = await req.body;
        const messages = await getAllSessionMessages(id)
        res.status(200).json({
            success: true,
            messages:messages,
        });
    } catch (error) {
        res.status(500).json({ error: 'Server Error.' });
        
    }
}

export async function getAllSessionMessagesWithSession (req, res){
    try {
        const { id, number } = await req.body;
        const messages = await getMessagesByNumberAlongWithSessionId(number, id);
        res.status(200).json({
            success: true,
            messages:messages,
        });
    } catch (error) {
        res.status(500).json({ error: 'Server Error.' });
        
    }
}


// export async function filterUnWantedMessages(req, res){
//     try {
//         console.log("Filter Unwanted Messages API Hit !!!");
//         let messages = await deleteFilteredMessages()
//         console.log("Messages: ", );
        
//         return res.json({messages: messages })
//     } catch (error) {
//         return res.json({error:error })
//     }
// }
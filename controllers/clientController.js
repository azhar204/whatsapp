

import { jidNormalizedUser } from '@whiskeysockets/baileys';
import multer from 'multer';
const upload = multer({ storage: multer.memoryStorage() });
import convertToWhatsAppOgg from "../middleware/convertToWhatsAppOgg.js"

// A helper function to format the JID
export const formatJid = (number, isGroup = false) => { // <-- EXPORTED
    if (number.includes('@')) {
        return number;
    }
    return isGroup ? `${number}@g.us` : `${number}@s.whatsapp.net`;
};


export const sendError = (res, statusCode, message) => { // <-- EXPORTED
    res.status(statusCode).json({ error: message });
};

// export async function sendMessage(req, res) {
//     try {
//         const { sock } = req.session;
//         const { jid, messageType, isGroup = false, ...messageData } = req.body;

//         if (!jid || !messageType) {
//             return sendError(res, 400, 'Recipient JID and messageType are required.');
//         }

//         const formattedJid = formatJid(jid, isGroup);
//         let messageContent = {};

//         // Build the message content based on the messageType
//         switch (messageType) {
//             case 'text':
//                 if (!messageData.text) {
//                     return sendError(res, 400, '`text` is required for messageType "text".');
//                 }
//                 messageContent = { text: messageData.text };
//                 break;
            
//             case 'image':
//             case 'video':
//             case 'document':
//                 if (!messageData.url) {
//                     return sendError(res, 400, '`url` is required for media message types.');
//                 }
//                 messageContent = {
//                     [messageType]: { url: messageData.url },
//                     caption: messageData.caption || '',
//                     mimetype: messageData.mimetype, // Optional: e.g., 'application/pdf'
//                     fileName: messageData.fileName || 'file', // Optional: for documents
//                 };
//                 break;
            
//             case 'audio':
//                 if (!messageData.url) {
//                     return sendError(res, 400, '`url` is required for messageType "audio".');
//                 }
//                 messageContent = {
//                     audio: { url: messageData.url },
//                     mimetype: messageData.mimetype || 'audio/mp4',
//                     ptt: messageData.ptt || false, // Set to true for "recorded" audio
//                 };
//                 break;

//             default:
//                 return sendError(res, 400, `Invalid messageType: "${messageType}". Supported types: text, image, video, audio, document.`);
//         }

//         // --- Handle Quoted/Reply Messages ---
//         // The message options object, which can include the quoted message
//         const messageOptions = {};
//         if (messageData.quotedMessage) {
//             messageOptions.quoted = messageData.quotedMessage;
//         }

//         const result = await sock.sendMessage(formattedJid, messageContent, messageOptions);
        
//         res.status(200).json({ success: true, messageId: result.key.id, result });
//     } catch (error) {
//         console.error('Error sending message:', error);
//         sendError(res, 500, `Failed to send message: ${error.message}`);
//     }
// }


// send message with file type ✅

export async function sendMessage(req, res) {
    console.log("Send Message api triggered !!!", req.body );
    
  try {
    const { sock } = req.session;

    // ✅ Now req.body will contain text fields from FormData
    const { jid, messageType, isGroup = false, text, caption, mimetype, fileName, ptt } = req.body;

    if (!jid || !messageType) {
      return res.status(400).json({ success: false, error: "Recipient JID and messageType are required." });
    }

    const formattedJid = formatJid(jid, isGroup);
    let messageContent = {};

    switch (messageType) {
      case "text":
        messageContent = { text };
        break;

      case "image":
        messageContent = {
          image: req.file.buffer, 
          caption: caption || "",
        };
        break;

      case "video":
        messageContent = {
          video: req.file.buffer,
          caption: caption || "",
        };
        break;
 case "audio": {
        // The audio buffer from the file upload
        const originalAudioBuffer = req.file.buffer;

        console.log("Converting audio for WhatsApp compatibility...");
        const compatibleAudioBuffer = await convertToWhatsAppOgg(originalAudioBuffer);

        messageContent = {
          audio: compatibleAudioBuffer, 
          mimetype: "audio/ogg; codecs=opus",
          ptt: ptt === "true", 
        };
        break;
      }
      case "document":
        messageContent = {
          document: req.file.buffer,
          mimetype: mimetype || req.file.mimetype,
          fileName: fileName || req.file.originalname,
        };
        break;

      default:
        return res.status(400).json({ success: false, error: `Invalid messageType: ${messageType}` });
    }

    const result = await sock.sendMessage(formattedJid, messageContent);
    console.log("Message sent successfully:", result);
    res.status(200).json({ success: true, messageId: result.key.id, result });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}


export async function sendSeen(req, res) {
    try {
        const { sock } = req.session;
        const { jid } = req.body;
        if (!jid) return sendError(res, 400, 'JID is required.');
        
        await sock.sendPresenceUpdate('available', formatJid(jid));
        // await sock.chatRead(formatJid(jid));
        // For specific message read receipt: await sock.readMessages([key]);
        res.status(200).json({ success: true, message: `Presence set to 'available' for ${jid}` });
    } catch (error) {
        console.error('Error setting presence to seen:', error);
        sendError(res, 500, error.message);
    }
}

// export async function sendSeen(req, res) {
//     try {
//         const { sock } = req.session;
//         const { jid } = req.body;
//         if (!jid) return sendError(res, 400, 'JID is required.');

//         await sock.chatRead(formatJid(jid));
//         res.status(200).json({ success: true, message: `Chat marked as read for ${jid}` });
//     } catch (error) {
//         console.error('Error marking chat as read:', error);
//         sendError(res, 500, error.message);
//     }
// }


export async function sendTyping(req, res) {
    try {
        const { sock } = req.session;
        const { jid } = req.body;
        if (!jid) return sendError(res, 400, 'JID is required.');
        
        await sock.sendPresenceUpdate('composing', formatJid(jid));
        res.status(200).json({ success: true, message: `Presence set to 'typing' for ${jid}` });
    } catch (error) {
        console.error('Error setting presence to typing:', error);
        sendError(res, 500, error.message);
    }
}

export async function sendRecording(req, res) {
    try {
        const { sock } = req.session;
        const { jid } = req.body;
        if (!jid) return sendError(res, 400, 'JID is required.');
        
        await sock.sendPresenceUpdate('recording', formatJid(jid));
        res.status(200).json({ success: true, message: `Presence set to 'recording' for ${jid}` });
    } catch (error) {
        console.error('Error setting presence to recording:', error);
        sendError(res, 500, error.message);
    }
}

export async function isOnWhatsApp(req, res) {
    try {
        const { sock } = req.session;
        const { jid } = req.body;
        if (!jid) return sendError(res, 400, 'JID is required.');

        const [result] = await sock.onWhatsApp(jid);
        if (result?.exists) {
            res.status(200).json({ success: true, isOnWhatsApp: true, jid: result.jid });
        } else {
            res.status(200).json({ success: true, isOnWhatsApp: false });
        }
    } catch (error) {
        console.error('Error checking WhatsApp user:', error);
        sendError(res, 500, error.message);
    }
}

export async function isRegisteredUser(req, res) { 
    try {
        const { sock } = req.session;
        const { jid } = req.body;
        if (!jid) return sendError(res, 400, 'JID is required.');

        const [result] = await sock.onWhatsApp(formatJid(jid));

        if (result?.exists) {
            res.status(200).json({ success: true, isRegistered: true, jid: result.jid });
        } else {
            res.status(200).json({ success: true, isRegistered: false, message: 'User is not on WhatsApp.' });
        }
    } catch (error) {
        console.error('Error checking WhatsApp user:', error);
        sendError(res, 500, error.message);
    }
}

export async function getProfilePicture(req, res) {
    try {
        const { sock } = req.session;
        // Use query param for GET request
        const { jid } = req.query; 
        if (!jid) return sendError(res, 400, 'JID is required as a query parameter.');
        
        const url = await sock.profilePictureUrl(formatJid(jid), 'image');
        res.status(200).json({ success: true, url });
    } catch (error) {
        console.error('Error getting profile picture:', error);
        sendError(res, 500, 'Profile picture not found or an error occurred.');
    }
}

export async function updateStatus(req, res) {
    try {
        const { sock } = req.session;
        const { status } = req.body;
        if (status === undefined) return sendError(res, 400, 'Status is required.');

        await sock.updateProfileStatus(status);
        res.status(200).json({ success: true, message: 'Profile status updated.' });
    } catch (error) {
        console.error('Error updating status:', error);
        sendError(res, 500, error.message);
    }
}

// get block list of logged in session ✅
export async function getBlocklist(req, res) {
    try {
        const { sock } = req.session;
        const list = await sock.fetchBlocklist();
        res.status(200).json({ success: true, blocklist: list });
    } catch (error) {
        console.error('Error fetching blocklist:', error);
        sendError(res, 500, error.message);
    }
}

// --- Group Controllers ---
export async function createGroup(req, res) {
    try {
        const { sock } = req.session;
        const { subject, participants } = req.body;
        if (!subject || !participants || !Array.isArray(participants) || participants.length === 0) {
            return sendError(res, 400, 'Group subject and an array of participants are required.');
        }

        const formattedParticipants = participants.map(p => formatJid(p));
        const group = await sock.groupCreate(subject, formattedParticipants);
        res.status(201).json({ success: true, group });
    } catch (error) {
        console.error('Error creating group:', error);
        sendError(res, 500, error.message);
    }
}

export async function getGroupInviteInfo(req, res) {
    try {
        const { sock } = req.session;
        const { inviteCode } = req.body;
        if (!inviteCode) return sendError(res, 400, 'Invite code is required.');
        
        const info = await sock.groupGetInviteInfo(inviteCode);
        res.status(200).json({ success: true, info });
    } catch (error) {
        console.error('Error getting group invite info:', error);
        sendError(res, 500, error.message);
    }
}

export async function acceptInvite(req, res) {
    try {
        const { sock } = req.session;
        const { inviteCode } = req.body;
        if (!inviteCode) return sendError(res, 400, 'Invite code is required.');

        const result = await sock.groupAcceptInvite(inviteCode);
        res.status(200).json({ success: true, gid: result });
    } catch (error) {
        console.error('Error accepting group invite:', error);
        sendError(res, 500, `Failed to accept invite: ${error.message}`);
    }
}

export async function updateGroupSubject(req, res) {
    try {
        const { sock } = req.session;
        const { jid, subject } = req.body;
        if (!jid || !subject) return sendError(res, 400, 'Group JID and new subject are required.');
        
        await sock.groupUpdateSubject(formatJid(jid, true), subject);
        res.status(200).json({ success: true, message: 'Group subject updated.' });
    } catch (error) {
        console.error('Error updating group subject:', error);
        sendError(res, 500, error.message);
    }
}

// --- Chat Management Controllers ---
const modifyChat = async (req, res, modification) => {
    try {
        const { sock } = req.session;
        const { jid } = req.body;
        if (!jid) return sendError(res, 400, 'Chat JID is required.');

        await sock.chatModify(modification, formatJid(jid));
        const action = Object.keys(modification)[0];
        res.status(200).json({ success: true, message: `Chat ${action}d successfully.` });
    } catch (error) {
        console.error(`Error modifying chat:`, error);
        sendError(res, 500, error.message);
    }
}

export const archiveChat = (req, res) => modifyChat(req, res, { archive: true });
export const unarchiveChat = (req, res) => modifyChat(req, res, { archive: false });
export const pinChat = (req, res) => modifyChat(req, res, { pin: true });
export const unpinChat = (req, res) => modifyChat(req, res, { pin: false });
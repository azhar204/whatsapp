// controllers/messageController.js

import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { formatJid, sendError } from './clientController.js';
import fs from 'fs';


/**
 * Validates the presence of a messageKey in the request body.
 * A messageKey is essential for targeting a specific message.
 */
const validateMessageKey = (req, res) => {
    const { messageKey } = req.body;
    if (!messageKey || !messageKey.id || !messageKey.remoteJid) {
        sendError(res, 400, 'A valid messageKey object is required in the request body.');
        return false;
    }
    return true;
};

// --- Message Action Controllers ---

//Payload FOr Messge Reply
// {
//   "jid": "923005645467@s.whatsapp.net",
//   "text": "This is my reply message",
//   "quoted": {
//     "key": {
//       "remoteJid": "923005645467@s.whatsapp.net",
//       "fromMe": true,
//       "id": "AC43797309831311D682D040C5E02E47"
//     },
//     "message": {
//       "conversation": "Tt"
//     }
//   }
// }


// {
//   "jid": "1234567890@s.whatsapp.net",
//   "quoted": {
//     "key": {
//       "remoteJid": "1234567890@s.whatsapp.net",
//       "fromMe": false,
//       "id": "ABCD1234EFGH5678"
//     },
//     "message": {
//       "conversation": "Please send me the document"
//     }
//   },
//   "document": {
//     "url": "https://example.com/sample.pdf",
//     "mimetype": "application/pdf",
//     "fileName": "sample.pdf"
//   }
// }

// {
//   "jid": "1234567890@s.whatsapp.net",
//   "quoted": {
//     "key": {
//       "remoteJid": "1234567890@s.whatsapp.net",
//       "fromMe": false,
//       "id": "ABCD1234EFGH5678"
//     },
//     "message": {
//       "conversation": "Send me a voice note"
//     }
//   },
//   "audio": {
//     "url": "https://example.com/voice.ogg",
//     "mimetype": "audio/ogg; codecs=opus",
//     "ptt": true
//   }
// }


// --------------------------


// export async function reply(req, res) {
//     try {
//         const { sock } = req.session;
//         // CHANGE: We now require the full 'quoted' message object, not just its ID.
//         const { jid, text, quoted } = req.body;

//         // if (!jid || !text || !quoted) {
//         //     return sendError(res, 400, '`jid`, `text`, and the full `quoted` message object are required.');
//         // }

//         // The 'quoted' object, which is the complete original message from the webhook,
//         // is passed directly. This gives Baileys all the context it needs.
//         const result = await sock.sendMessage(formatJid(jid), { text }, { quoted });

//         res.status(200).json({ success: true, message: `Replied to message ${quoted.key.id}`, result });
//     } catch (error) {
//         console.error('Error sending reply:', error);
//         sendError(res, 500, error.message);
//     }
// }

// controllers/messageController.js
// export async function reply(req, res) {
//     try {
//         const { sock } = req.session;
//         const { jid, text, quoted, document, image, audio, video } = req.body;

//         if (!jid || !quoted) {
//             return sendError(res, 400, '`jid` and full `quoted` message object are required.');
//         }

//         // Build message content dynamically
//         let content;
//         if (text) {
//             content = { text };
//         } else if (document) {
//             content = {
//                 document: { url: document.url },
//                 mimetype: document.mimetype,
//                 fileName: document.fileName
//             };
//         } else if (image) {
//             content = {
//                 image: { url: image.url },
//                 caption: image.caption
//             };
//         } else if (audio) {
//             content = {
//                 audio: { url: audio.url },
//                 mimetype: audio.mimetype,
//                 ptt: audio.ptt || false
//             };
//         } else if (video) {
//             content = {
//                 video: { url: video.url },
//                 caption: video.caption
//             };
//         } else {
//             return sendError(res, 400, 'No valid message content provided (text, document, image, audio, video).');
//         }

//         // Send reply
//         const result = await sock.sendMessage(formatJid(jid), content, { quoted });

//         res.status(200).json({
//             success: true,
//             message: `Replied to message ${quoted.key.id}`,
//             result
//         });
//     } catch (error) {
//         console.error('Error sending reply:', error);
//         sendError(res, 500, error.message);
//     }
// }


export async function reply(req, res) {
    try {
        const { sock } = req.session;
        const { jid, text, quoted, document, image, audio, video } = req.body;

        if (!jid || !quoted) {
            return sendError(res, 400, '`jid` and full `quoted` message object are required.');
        }

        let content;

        if (text) {
            // Text reply
            content = { text };
        } else if (document) {
            // Document reply
            if (document.url) {
                content = {
                    document: { url: document.url },
                    mimetype: document.mimetype,
                    fileName: document.fileName
                };
            } else if (document.path) {
                // Local file buffer
                const buffer = fs.readFileSync(document.path);
                content = {
                    document: buffer,
                    mimetype: document.mimetype,
                    fileName: document.fileName
                };
            }
        } else if (image) {
            // Image reply
            if (image.url) {
                content = {
                    image: { url: image.url },
                    caption: image.caption
                };
            } else if (image.path) {
                const buffer = fs.readFileSync(image.path);
                content = {
                    image: buffer,
                    caption: image.caption
                };
            }
        } else if (audio) {
            // Audio reply (voice note if ptt:true)
            if (audio.url) {
                content = {
                    audio: { url: audio.url },
                    mimetype: audio.mimetype,
                    ptt: audio.ptt || false
                };
            } else if (audio.path) {
                const buffer = fs.readFileSync(audio.path);
                content = {
                    audio: buffer,
                    mimetype: audio.mimetype,
                    ptt: audio.ptt || false
                };
            }
        } else if (video) {
            // Video reply
            if (video.url) {
                content = {
                    video: { url: video.url },
                    caption: video.caption
                };
            } else if (video.path) {
                const buffer = fs.readFileSync(video.path);
                content = {
                    video: buffer,
                    caption: video.caption
                };
            }
        } else {
            return sendError(res, 400, 'No valid message content provided (text, document, image, audio, video).');
        }

        const result = await sock.sendMessage(formatJid(jid), content, { quoted });

        res.status(200).json({
            success: true,
            message: `Replied to message ${quoted.key.id}`,
            result
        });
    } catch (error) {
        console.error('Error sending reply:', error);
        sendError(res, 500, error.message);
    }
}




export async function react(req, res) {
    if (!validateMessageKey(req, res)) return;

    try {
        const { sock } = req.session;
        const { messageKey, reaction } = req.body;
        
        if (reaction === undefined) {
            return sendError(res, 400, '`reaction` (emoji) is required.');
        }

        const reactionMessage = {
            react: {
                text: reaction,
                key: messageKey,
            },
        };

        await sock.sendMessage(messageKey.remoteJid, reactionMessage);
        res.status(200).json({ success: true, message: `Reacted with "${reaction}"` });
    } catch (error) {
        console.error('Error reacting to message:', error);
        sendError(res, 500, error.message);
    }
}

export async function deleteMessage(req, res) {
    if (!validateMessageKey(req, res)) return;
    
    try {
        const { sock } = req.session;
        const { messageKey } = req.body;

        await sock.sendMessage(messageKey.remoteJid, { delete: messageKey });
        res.status(200).json({ success: true, message: `Message ${messageKey.id} deleted.` });
    } catch (error) {
        console.error('Error deleting message:', error);
        sendError(res, 500, error.message);
    }
}

export async function forwardMessage(req, res) {
    if (!validateMessageKey(req, res)) return;

    try {
        const { sock } = req.session;
        const { messageKey, jid } = req.body;

        if (!jid) {
            return sendError(res, 400, 'Recipient `jid` for forwarding is required.');
        }

        // To forward, we need the full message object, not just the key
        const { fullMessage } = req.body;
        if (!fullMessage) {
            return sendError(res, 400, '`fullMessage` object (from webhook) is required for forwarding.');
        }
        
        await sock.relayMessage(formatJid(jid), fullMessage.message, { messageId: messageKey.id });
        res.status(200).json({ success: true, message: `Message forwarded to ${jid}.` });
    } catch (error) {
        console.error('Error forwarding message:', error);
        sendError(res, 500, error.message);
    }
}

export async function downloadMedia(req, res) {
    try {
        const { sock } = req.session;
        // Downloading requires the full message object from the webhook
        const { fullMessage } = req.body;

        if (!fullMessage || !fullMessage.message) {
            return sendError(res, 400, '`fullMessage` object (from webhook) is required for downloading media.');
        }

        const stream = await downloadMediaMessage(fullMessage, 'buffer', {});
        
        // Convert buffer to base64 to send in JSON
        const base64 = stream.toString('base64');
        
        res.status(200).json({ success: true, base64 });
    } catch (error)        {
        console.error('Error downloading media:', error);
        sendError(res, 500, 'Failed to download media. Ensure the message contains media.');
    }
}

export async function getQuotedMessage(req, res) {
     if (!validateMessageKey(req, res)) return;

    try {
        const { fullMessage } = req.body;
        if (!fullMessage) {
            return sendError(res, 400, '`fullMessage` object is required to get its quoted message.');
        }

        const quoted = fullMessage.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        
        if (!quoted) {
            return sendError(res, 404, 'The message does not contain a quoted message.');
        }

        res.status(200).json({ success: true, quotedMessage: quoted });
    } catch (error) {
        console.error('Error getting quoted message:', error);
        sendError(res, 500, error.message);
    }
}

// Helper for star/unstar
const modifyStar = async (req, res, star) => {
    if (!validateMessageKey(req, res)) return;

    try {
        const { sock } = req.session;
        const { messageKey } = req.body;

        await sock.chatModify({
            star: {
                messages: [{ id: messageKey.id, fromMe: messageKey.fromMe }],
                star: star,
            }
        }, messageKey.remoteJid);
        
        const action = star ? 'starred' : 'unstarred';
        res.status(200).json({ success: true, message: `Message ${action}.` });
    } catch (error) {
        console.error(`Error ${star ? 'starring' : 'unstarring'} message:`, error);
        sendError(res, 500, error.message);
    }
}

export const starMessage = (req, res) => modifyStar(req, res, true);
export const unstarMessage = (req, res) => modifyStar(req, res, false);

export async function getMentions(req, res) {
    try {
        const { fullMessage } = req.body;
        if (!fullMessage) {
            return sendError(res, 400, '`fullMessage` object is required to get mentions.');
        }

        const mentions = fullMessage.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        res.status(200).json({ success: true, mentions });
    } catch (error) {
        console.error('Error getting mentions:', error);
        sendError(res, 500, error.message);
    }
}
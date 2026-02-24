import fsExtra from 'fs-extra';
import path from 'path';
// --- Baileys imports ---
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers,
  downloadMediaMessage,
  jidNormalizedUser
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
// import qrcode from 'qrcode-terminal';
import { handleIncomingFiles, handleIncomingMessage, handleMessageStatus, handleOutgoingFiles, handleOutgoingMessage } from '../zohoHanlder/main.js';
import { checkSessionIdExistsInAgentDB_extended, isPresentMessageId, readTriggerDataFromFile } from '../zohoHanlder/utils.js';
import axios from 'axios';
import { log } from 'console';

const sessions = new Map();
const SESSIONS_DIR = './sessions/';
const { readdir, remove } = fsExtra;

const sessionManager = {
  addSession: (sessionId, sessionData) => sessions.set(sessionId, sessionData),
  getSession: (sessionId) => sessions.get(sessionId),
  getAllSessions: () => sessions,

  deleteSession: async (sessionId) => {
    const sessionDir = path.join(SESSIONS_DIR, sessionId);
    sessions.delete(sessionId);
    try {
      await remove(sessionDir);
    } catch (err) {
      console.error(`Error deleting session directory for ${sessionId}:`, err);
    }
  },

  /**
   * Enhanced session creation with full Baileys functionality
   */
  async createSession(sessionId) {
    try {
      const sessionPath = path.join(SESSIONS_DIR, sessionId);
      console.log(`[DEBUG] Creating session at path: ${sessionPath}`);

      const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

      // Fetch latest version like your mate does
      const { version, isLatest } = await fetchLatestBaileysVersion();
      console.log(`Using Baileys version: ${version.join(".")}, isLatest: ${isLatest}`);

      const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: "silent" }),
        printQRInTerminal: false,
        browser: Browsers.macOS("Chrome"),
        qrTimeout: 30000,
      });

      const session = {
        sock,
        qr: null,
        status: 'connecting'
      };
      this.addSession(sessionId, session);

      // Enhanced event listeners
      this.attachEventListeners(sock, sessionId, saveCreds, session);

      return session;
    } catch (err) {
      console.error(`[${sessionId}] Error creating session:`, err);
      throw err;
    }
  },

  /**
   * Comprehensive event listeners for session management only
   */
  attachEventListeners(sock, sessionId, saveCreds, session) {
    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      // Handle QR code generation
      if (qr) {
        console.log(`[${sessionId}] QR Code received`);
        session.qr = qr; // Store QR for API access
        // qrcode.generate(qr, { small: true });

        // Update session status
        session.status = 'qr_waiting';
      }

      if (connection === 'close') {
        const boomError = lastDisconnect?.error instanceof Boom ? lastDisconnect.error : new Boom(lastDisconnect?.error);
        const statusCode = boomError.output?.statusCode;

        console.log(`[${sessionId}] Connection closed. Reason: ${statusCode} - ${boomError.message}`);

        session.status = 'closed';
        session.qr = null;

        if (statusCode === DisconnectReason.loggedOut) {
          console.log(`[${sessionId}] Session logged out, cleaning up...`);
          // await this.deleteSession(sessionId);
        } else if (statusCode === DisconnectReason.restartRequired) {
          console.log(`[${sessionId}] Restart required, reconnecting...`);
          setTimeout(() => this.createSession(sessionId), 5000);
        } else {
          console.log(`[${sessionId}] Reconnecting after disconnect...`);
          setTimeout(() => this.createSession(sessionId), 5000);
        }
      }

      if (connection === 'open') {
        console.log(`[${sessionId}] Connection opened successfully.`);
        session.status = 'open';
        session.qr = null; // Clear QR after successful connection

        // Store user info if needed
        session.user = sock.user;
      }

      if (connection === 'connecting') {
        console.log(`[${sessionId}] Connecting...`);
        session.status = 'connecting';
      }
    });

    sock.ev.on('messages.upsert', async (m) => {
      let senderNumber;

      // console.log("Message ::: ", m.messages[0] );

      let normailizatedSenderNumber = jidNormalizedUser(m.messages[0].key.remoteJid);

      console.log("Normal Sender Number ::: ", normailizatedSenderNumber);




      // console.log("realJid :: ", realJid);





      if (m.messages[0].key.fromMe == true) {

        senderNumber = m.messages[0].key.remoteJid.split("@")[0]

      }

      if (m.messages[0].key.fromMe == false) {

        if (m.messages[0]?.key?.senderPn != undefined) {
          senderNumber = m.messages[0]?.key?.senderPn.split("@")[0]
        } else {
          senderNumber = m.messages[0].key.remoteJid.split("@")[0]
        }

      }

      // console.log("Sender Number ::: ", senderNumber);


      // if (senderNumber.length < 14) {

      if (m.messages && m.messages[0].key.fromMe === false) {
        let isFileMessage;

        try {
          isFileMessage = m.messages[0].message.imageMessage || m.messages[0].message.videoMessage || m.messages[0].message.documentMessage || m.messages[0].message.audioMessage;

        } catch (error) {
          console.log("Error While Checking the Message Type");
          console.log("Message Payload :::: ", m.messages[0]);
          isFileMessage = false;
        }

        if (isFileMessage) {

          if (m.messages[0]) {

            let file;
            try {
              file = await downloadMediaMessage(m.messages[0], 'buffer', {}, { logger: null, reuploadRequest: null });

            } catch (error) {
              console.log("Error While Downloading the file");
              console.log("Message Payload :::: ", m.messages[0]);


            }

            let isAgentSocket = false;

            const agentData = await readTriggerDataFromFile();
            for (let i in agentData) {
              if (agentData[i].agentId == sessionId) {
                isAgentSocket = true;
                break;
              }
            }

            await checkSessionIdExistsInAgentDB_extended(sessionId, m, file);



            handleIncomingFiles(m.messages[0], file, sessionId, isAgentSocket);
          }

        } else {



          let isAgentSocket = false;

          const agentData = await readTriggerDataFromFile();
          for (let i in agentData) {
            if (agentData[i].agentId == sessionId) {
              isAgentSocket = true;
              break;
            }
          }

          await checkSessionIdExistsInAgentDB_extended(sessionId, m, null);


          handleIncomingMessage(m.messages[0], sessionId, isAgentSocket);


        }



      }


      if (m.messages && m.messages[0].key.fromMe === true) {


        let isFileMessage
        try {
          isFileMessage = m.messages[0].message.imageMessage || m.messages[0].message.videoMessage || m.messages[0].message.documentMessage || m.messages[0].message.audioMessage;

        } catch (error) {
          console.log("Error while Downling the file");

        }

        let messageId = m.messages[0].key.id

        let checkMessage = await isPresentMessageId(messageId);

        if (checkMessage) {

          console.log("Record is created via CRM ------------------------ ");


          console.log("m.messages[0]: ", m.messages[0].status);

          await handleMessageStatus(m.messages[0], sessionId, false, m.messages[0].status);

          checkSessionIdExistsInAgentDB_extended(sessionId, m, null);


        } else {

          if (isFileMessage && sessionId) {

            let file;
            if (m.messages[0]) {
              try {
                file = await downloadMediaMessage(m.messages[0], 'buffer', {}, { logger: null, reuploadRequest: null });

              } catch (error) {
                
                
              }
              console.log("Record Is not created Via CRM, Let created it");
              
              handleOutgoingFiles(m.messages[0], file, sessionId);
            }


          } else {
            if (sessionId) {
              handleOutgoingMessage(m.messages[0], sessionId);
            }
          }
        }
      }
    });

    sock.ev.on('messages.update', async (m) => {
      console.log("---------------------------");

      console.log("Message Update For Status ::: ", m);
      console.log("---------------------------");

      let isAgentSocket = false;

      const agentData = await readTriggerDataFromFile();
      for (let i in agentData) {
        if (agentData[i].agentId == sessionId) {
          isAgentSocket = true;
          break;
        }
      }

      checkSessionIdExistsInAgentDB_extended(sessionId, m, null);
      handleMessageStatus(m[0], sessionId, isAgentSocket);
    })

    sock.ev.on('contacts.upsert', (contacts) => {
      console.log(`[${sessionId}] Contacts updated:`, contacts.length);
    });
  },

  /**
   * Get session status information
   */
  getSessionStatus(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) {
      return { status: 'not_found' };
    }

    return {
      sessionId,
      status: session.status,
      qr: session.qr ? 'available' : 'not_available',
      jid: session.sock?.user?.id,
      message: this.getStatusMessage(session.status)
    };
  },

  /**
   * Helper function for status messages
   */
  getStatusMessage(status) {
    const messages = {
      'open': 'session_connected',
      'connecting': 'session_connecting',
      'qr_waiting': 'waiting_for_qr_scan',
      'closed': 'session_disconnected',
      'not_found': 'session_not_found'
    };
    return messages[status] || 'unknown_status';
  },

  /**
   * Get QR code for session
   */
  getSessionQr(sessionId) {
    const session = this.getSession(sessionId);
    if (!session || !session.qr) {
      return null;
    }
    return session.qr;
  },

  /**
   * Logout and terminate session
   */
  async logoutSession(sessionId) {
    const session = this.getSession(sessionId);
    if (session && session.sock) {
      try {
        await session.sock.logout();
        return true;
      } catch (error) {
        console.error(`[${sessionId}] Error during logout:`, error);
        // Force delete even if logout fails
        await this.deleteSession(sessionId);
        return false;
      }
    }
    return false;
  },

  /**
   * Restore sessions from file system on startup
   */
  async restoreSessions() {
    try {
      const savedSessionDirs = await readdir(SESSIONS_DIR, { withFileTypes: true });
      const sessionIds = savedSessionDirs
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

      if (sessionIds.length === 0) {
        console.log("No saved sessions found to restore.");
        return;
      }

      console.log(`Found ${sessionIds.length} saved session(s). Attempting to restore...`);

      for (const sessionId of sessionIds) {
        console.log(`Restoring session: ${sessionId}`);
        await this.createSession(sessionId);
      }
    } catch (err) {
      if (err.code === 'ENOENT') {
        console.log('No sessions directory found. A new one will be created on session start.');
      } else {
        console.error('Error during session restoration:', err);
      }
    }
  },

  /**
   * Get all active sessions summary
   */
  getAllSessionsSummary() {
    const summary = {};
    for (const [sessionId, session] of sessions.entries()) {
      summary[sessionId] = {
        status: session.status,
        hasQr: !!session.qr,
        jid: session.sock?.user?.id
      };
    }
    return summary;
  }
};

export default sessionManager;
import fs from "fs";
import hkdf from "futoin-hkdf";
import crypto from "crypto";
import axios from "axios";
import { AGENT_SERVER_URL, AUTH_DATABASE, CREATOR_DATABASE, DATA_FILE, DATA_FILE_1, FILE_UPLOAD_PATH, myServerUrl, SESSION_FILE_PATH } from "../constant.js";
import { messageIdz } from "../globalQueue.js";
import os from "os";
import path from "path";
import { log } from "console";
import bcrypt from "bcryptjs";
import convertToOgg from '../middleware/convertToWhatsAppOgg.js';




const readDataFromFile = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([]));
    }
    const data = fs.readFileSync(DATA_FILE);
    // console.log('Data read from file:', data.toString());


    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading file:", error);
    return [];
  }
};

// readDataFromFile()


const saveDataToFile = (data) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    // console.error("Error writing file:", error);
  }
};

function getCurrentTime() {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const formattedMinutes = minutes < 10 ? "0" + minutes : minutes;
  return `${hours}:${formattedMinutes} ${ampm}`;
}



async function checkReplyMessage(message, isFile = false) {
  let checkReply


  try {

    if (isFile) {


      checkReply = message.contextInfo && message.contextInfo.stanzaId != undefined;

    } else {
      // console.log("Checking for reply in text message::: ", message);

      checkReply = message.extendedTextMessage == null ? false : true;
    }
    return checkReply;
  } catch (error) {
    log("Error in checking reply message: ", error);
    return null;
  }

}

async function extractKeysFromReply(message, isNew = false, isFile = false) {
  console.log("Extracting keys from reply message");

  if (isNew == true) {

    if (isFile) {
      console.log("Checking Reply with file");

      console.log("File Reply ::: ", message.contextInfo.stanzaId);


      return { repliedMessageId: message.contextInfo.stanzaId };
    }


    let simpMessage = message.extendedTextMessage;


    let content = simpMessage.text || "No Content"
    let repliedMessage;
    if (simpMessage.contextInfo && simpMessage.contextInfo) {
      repliedMessage = simpMessage.contextInfo.quotedMessage.conversation || "No Replied Message Found"


    }
    // console.log(`Content: ${content} | Replied Message ID: ${repliedMessageId}`);

    // let repliedSenderNumber = message.contextInfo.participant.split("@")[0] || "No Replied Number"
    console.log("Returning Content : ", content, " Reply MEssgae :: ", repliedMessage);

    return { content, repliedMessage }
  }


  else {
    let simpMessage = message.extendedTextMessage;


    let content = simpMessage.text || "No Content"
    let repliedMessageId;
    if (simpMessage.contextInfo && simpMessage.contextInfo.stanzaId) {
      repliedMessageId = simpMessage.contextInfo.stanzaId || "No Replied ID"
    }
    // console.log(`Content: ${content} | Replied Message ID: ${repliedMessageId}`);

    // let repliedSenderNumber = message.contextInfo.participant.split("@")[0] || "No Replied Number"

    return { content, repliedMessageId }
  }


}


async function findContactAndUpdate(accessToken, phoneNumber, baseUrl, recordId) {
  const searchContact = await axios.get(
    `https://www.zohoapis.${baseUrl}/crm/v7/Contacts/search?phone=${phoneNumber}`,
    {
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
        Accept: "application/json",
      },
    }
  );
  let structuredData = {};
  if (searchContact.status == 200) {
    console.log("Record Found in Contact");
    const contactId = searchContact.data.data[0].id;
    structuredData = {
      data: [
        {
          whatsappintegrationwithzohocrm0__Contact_Name: {
            id: contactId,
          },
          Owner: { id: searchContact.data.data[0].Owner.id },
        },
      ],
    };

    await axios.put(
      `https://www.zohoapis.${baseUrl}/crm/v7/whatsappintegrationwithzohocrm0__WhatsApp_Massages/${recordId}`,
      structuredData,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${accessToken}`,
          Accept: "application/json",
        },
      }
    );
    return true;
  } else {
    return false;
  }
}


async function findLeadAndUpdate(accessToken, phoneNumber, baseUrl, recordId, moduleName, notifyName) {
  const searchLead = await axios.get(
    `https://www.zohoapis.${baseUrl}/crm/v7/Leads/search?phone=${phoneNumber}`,
    {
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
        Accept: "application/json",
      },
    }
  );

  if (searchLead.status == 200) {
    const leadId = searchLead.data.data[0].id;
    const signalsData = {
      signals: [
        {
          signal_namespace:
            "whatsappintegrationwithzohocrm0__whatsappnotification",
          id: leadId,
          subject: `Message from ${phoneNumber}`,
          message: `Message Received from ${notifyName}`,
          actions: [
            {
              type: "link",
              open_in: "same window",
              display_name: "View Message",
              url: `https://crm.zoho.com/crm/tab/${moduleName}/${recordId}`,
            },
          ],
        },
      ],
    };

    try {


      const postSignal = await axios.post(`https://www.zohoapis.${baseUrl}/crm/v2/signals/notifications`, signalsData, {
        headers: {
          Authorization: `Zoho-oauthtoken ${accessToken}`,
          "Content-Type": "application/json"
        }
      })

      console.log("Post Signal Response: ", postSignal.data);


    } catch (error) {
      console.log("Error in Posting Signal: ", error);
    }

    let structuredData = {
      data: [
        {
          whatsappintegrationwithzohocrm0__Lead_Name: { id: leadId },
          Owner: { id: searchLead.data.data[0].Owner.id },
        },
      ],
    };

    await axios.put(`https://www.zohoapis.${baseUrl}/crm/v7/whatsappintegrationwithzohocrm0__WhatsApp_Massages/${recordId}`, structuredData, {
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
        "Content-Type": "application/json",
      },
    });
    // console.log('Whatsapp Record Updated with Lead', putWhatsapp.data);
    return true;

  } else {
    return false;
  }
}

async function extractFileFromWhatsapp(url, mediaKey, variableName) {




  let response = await fetch(url, { method: "GET" });
  let buffer = Buffer.from(await response.arrayBuffer());

  // console.log("Get File: ", getFile.data);

  let infoStr = {
    imageMessage: "WhatsApp Image Keys",
    videoMessage: "WhatsApp Video Keys",
    audioMessage: "WhatsApp Audio Keys",
    documentMessage: "WhatsApp Document Keys",
  }[variableName];

  const mediaKeyBase64 = Buffer.from(mediaKey, "base64");

  const expandedKey = hkdf(mediaKeyBase64, 112, {
    salt: Buffer.alloc(0),
    info: Buffer.from(infoStr),
    hash: "SHA-256",
  });
  const iv = expandedKey.slice(0, 16);
  const cipherKey = expandedKey.slice(16, 48);
  const macKey = expandedKey.slice(48, 80);

  const fileData = buffer.slice(0, buffer.byteLength - 10);
  const hmac = buffer.slice(buffer.byteLength - 10);


  const calculatedMac = crypto
    .createHmac("sha256", macKey)
    .update(Buffer.concat([iv, fileData]))
    .digest()
    .slice(0, 10);



  if (!calculatedMac.equals(hmac)) {
    console.log("Something went wrong");


    return res.json({ message: "Decreption Failed" });
  }


  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    cipherKey,
    iv
  );
  const decrypted = Buffer.concat([
    decipher.update(fileData),
    decipher.final(),
  ]);



  // console.log("Decrypted: ", decrypted);

  return decrypted;

  // let fileBlob = new Blob([decrypted], { type: "image/jpeg" });
  // console.log("File Blob: ", fileBlob);

}


async function sessionIdObjectExtract(sessionId) {
  // console.log("Finding Session Object for ID: ", sessionId);

  const data = await readDataFromFile();

  // console.log("Data: ", data);


  let sessionObj = data.find(item => item.id === sessionId);

  // console.log("Session Object: ", sessionObj);
  return sessionObj;


}


async function isPresentMessageId(messageId) {
  const timeout = 5000; // 5 seconds
  const interval = 1000; // Check every 1 second
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {

    console.log(messageId);


    if (messageIdz.includes(messageId)) {
      // Remove the messageId from the array
      const index = messageIdz.indexOf(messageId);
      if (index > -1) {
        messageIdz.splice(index, 1);
      }
      console.log("Found messageId in array, returning true");

      return true;
    }

    console.log("Checking for messageId...");
    await new Promise(resolve => setTimeout(resolve, interval));
  }

  console.log("Timeout reached, messageId not found, returning false");

  return false;
}




const readTriggerDataFromFile = () => {
  try {
    if (!fs.existsSync(DATA_FILE_1)) {
      fs.writeFileSync(DATA_FILE_1, JSON.stringify([]));
    }
    const data = fs.readFileSync(DATA_FILE_1);
    // console.log('Data read from file:', data.toString());


    return JSON.parse(data);

  } catch (error) {
    console.error("Error reading file:", error);
    return [];
  }
};






const saveTriggerDataToFile = (data) => {
  try {
    fs.writeFileSync(DATA_FILE_1, JSON.stringify(data, null, 2));
  } catch (error) {
    // console.error("Error writing file:", error);
  }
};


const checkSessionStatus = async (sessionId) => {
  const check = await axios.get(`${myServerUrl}/session/status/${sessionId}`, {
    headers: {
      'x-api-key': 'FFJt3of4c5itnbmt'
    }
  })
  return check.data?.status || "Not Found";
}

const checkSessionIdExistsInAgentDB_extended = async (id, message, file = null) => {
  console.log(`Function call with parameters ${id} , message: ${message}`);




  const data = await readTriggerDataFromFile();

  let obj = {
    id,
    message,
    file: file != null ? file : null
  }

  // let url = `${AGENT_SERVER_URL}api/zoho-webhook/whatsapp`;



  for (let i = 0; i < data.length; i++) {

    if (data[i].agentId === id) {

      try {
        const res = await axios.post(AGENT_SERVER_URL, obj)

        console.log("Response: ", res);


      } catch (error) {
        console.log("Integration Server Error");
        console.log("Error MEssage: ", error.message);

      }

    }
  }
  return true;
}


function getIpAddress() {
  const interfaces = os.networkInterfaces();

  const wifi = interfaces['Wi-Fi'];
  let ipAddress = null;

  for (let i in wifi) {
    if (wifi[i].family == 'IPv4') {
      ipAddress = wifi[i].address;
    }
  }

  return ipAddress;
}



async function saveFileToStorage(fileBuffer, checkFiletype, sessionId) {

  const currentDate = new Date().toISOString().split("T")[0].replace(/-/g, "");
  const randomNum = Math.floor(Math.random() * 3) + 1;
  const filename = `${sessionId}_${currentDate}_${randomNum}.${checkFiletype.ext}`;
  const filePath = path.join(FILE_UPLOAD_PATH, filename);
  fs.writeFileSync(filePath, fileBuffer);
  return `files/${filename}`;
}

async function deleteAllSessionFiles(sessionId) {
  const files = fs.readdirSync(FILE_UPLOAD_PATH);

  files.forEach(file => {
    if (file.startsWith(sessionId + "_")) {
      const filePath = path.join(FILE_UPLOAD_PATH, file);
      fs.unlinkSync(filePath);
      console.log(`Deleted file: ${filePath}`);
    }
  });
}


async function getAllFilesOfSession(sessionId) {
  console.log("Trigger Sesson File Names for Session ID: ", sessionId);

  const files = fs.readdirSync(FILE_UPLOAD_PATH);
  const fileNames = [];
  files.forEach(file => {
    if (file.startsWith(sessionId + "_")) {
      const filePath = path.join(FILE_UPLOAD_PATH, file);
      fileNames.push(filePath);
      console.log("File Path :: ", filePath);

    }
  });
  return fileNames;
}

async function deleteSessionFiles(path = []) {
  try {

    if (path.length > 0) {
      path.forEach(filePath => {

        console.log("file upload Path :: ", FILE_UPLOAD_PATH);

        const filePath1 = `${FILE_UPLOAD_PATH}/${filePath}`;

        console.log("File Path ::: ", filePath1);


        if (fs.existsSync(filePath1)) {
          fs.unlinkSync(filePath1);
          console.log(`Deleted file: ${filePath1}`);
        }
      });
    }
  } catch (error) {
    console.error("Error deleting session files:", error);
  }
}


async function findAgentSocketId(sessionId) {
  const data = await readTriggerDataFromFile();
  for (let i = 0; i < data.length; i++) {
    if (data[i].agentId === sessionId) {
      return data[i].socketId || null;
    }
  }
  return null;
}

const readSessionInfos = () => {
  try {
    if (!fs.existsSync(SESSION_FILE_PATH)) {
      fs.writeFileSync(SESSION_FILE_PATH, JSON.stringify([]));
    }
    const data = fs.readFileSync(SESSION_FILE_PATH);
    // console.log('Data read from file:', data.toString());


    return JSON.parse(data);

  } catch (error) {
    console.error("Error reading file:", error);
    return [];
  }
};


const saveSessionInfos = (data) => {
  try {
    fs.writeFileSync(SESSION_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (error) {
    // console.error("Error writing file:", error);
  }
};

async function writeSessionInfo(sessionId) {
  let sessionInfos = readSessionInfos();

  for (let i in sessionInfos) {
    if (sessionInfos[i].id === sessionId) {
      return;
    }
  }

  sessionInfos.push({ id: sessionId });
  saveSessionInfos(sessionInfos);
}

async function getOrgOwnerSocketInfo(orgId) {
  const data = await readDataFromFile();
  for (let i in data) {
    if (data[i].id === orgId && data[i].role === "admin") {
      if (!Array.isArray(data[i].socketInfo)) {
        data[i].socketInfo = [];
      }
      return data[i]
    }
  }
}


async function readAuthDatabase() {
  try {
    if (!fs.existsSync(AUTH_DATABASE)) {
      fs.writeFileSync(AUTH_DATABASE, JSON.stringify([]));
    }
    const data = fs.readFileSync(AUTH_DATABASE);

    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading file:", error);
    return [];
  }
}

const saveAuthDataBase = (data) => {
  try {
    fs.writeFileSync(AUTH_DATABASE, JSON.stringify(data, null, 2));
  } catch (error) {
    // console.error("Error writing file:", error);
  }
};


const getAuthData = async (email) => {
  let isFound = false;
  const authDatabase = await readAuthDatabase();
  for (let i in authDatabase) {
    if (authDatabase[i].email === email) {
      isFound = true;
      return authDatabase[i];
    }
  }
  if (!isFound) {
    return false;
  }
}

const saveAuthData = async (authData) => {
  let authDatabase = await getAuthData(authData.email);
  if (!authDatabase) {

    let hashedPassword = await bcrypt.hash(authData.password, 10);
    authDatabase = {
      email: authData.email,
      password: hashedPassword,
    };
    let currentAuthDatabase = await readAuthDatabase();
    currentAuthDatabase.push(authDatabase);
    saveAuthDataBase(currentAuthDatabase);
    return true
  } else {
    return false;
  }
}

const createWehookUrlInFile = (webhookUrl) => {
  try {
    let webhookData = {
      webhookUrl: webhookUrl
    }
    fs.writeFileSync(SESSION_FILE_PATH, JSON.stringify(webhookData, null, 2));
    return true;
  } catch (error) {
    // console.error("Error writing file:", error);
    return false;
  }
}


async function processAndSaveFile(fileBuffer, checkFiletype, sessionId) {
  let bufferToSave = fileBuffer;
  let finalFileType = checkFiletype;
  let wasConverted = false;
  let fileCategory = 'unknown';


  if (checkFiletype && checkFiletype.ext === 'webm') {
    console.log("🔄 Detected WebM file. Assuming it's audio and starting conversion to OGG...");
    fileCategory = 'audio';
    try {
      const convertedBuffer = await convertToOgg(fileBuffer);
      bufferToSave = convertedBuffer;
      finalFileType = { ext: 'ogg', mime: 'audio/ogg' };
      wasConverted = true;
      console.log("✅ Conversion to OGG successful.");
    } catch (error) {
      console.error("❌ Conversion failed. Using original WebM file.", error);
    }
  }
  // 2. Handle Other Audio Files
  else if (checkFiletype && checkFiletype.mime.includes('audio/')) {
    console.log("🎵 Detected standard audio file. No conversion needed.");
    fileCategory = 'audio';

  }

  else if (checkFiletype && checkFiletype.mime.includes('image/')) {
    console.log("🖼️ Detected image file. No conversion needed.");
    fileCategory = 'image';
    // You could add logic here to resize/compress images if needed
  }
  // 4. Handle Video Files
  else if (checkFiletype && checkFiletype.mime.includes('video/')) {
    console.log("🎬 Detected video file. No conversion needed.");
    fileCategory = 'video';
    // You could add logic here to transcode videos if needed
  }
  // 5. Handle Document Files (using a list of common document mime types)
  else if (checkFiletype && isDocument(checkFiletype.mime)) {
    console.log("📄 Detected document file. No conversion needed.");
    fileCategory = 'document';
  }

  else {
    console.warn("⚠️ Unknown or unsupported file type. Proceeding with caution.");

  }



  const filePath = await saveFileToStorage(bufferToSave, finalFileType, sessionId);


  return {
    filePath: filePath,
    fileType: finalFileType,
    fileCategory: fileCategory, // New field
    wasConverted: wasConverted,
  };
}

/**
 * Helper function to check if a mime type is a document.
 * @param {string} mimeType - The mime type to check.
 * @returns {boolean} - True if it's a document, false otherwise.
 */
function isDocument(mimeType) {
  const documentMimeTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
    'text/plain',
    'application/rtf',
  ];
  return documentMimeTypes.includes(mimeType);
}


async function findOwnerMultiStatus(ordId) {
  console.log("org Id is ", ordId);

  let data = await readDataFromFile();

  for (let i in data) {
    if (data[i].orgId == ordId && data[i].role == "admin") {
      console.log("Record Found");

      return data[i]
    }
  }
}


async function getUserIdFromEmail(email) {
  let isFound = false;

  let data = await readDataFromFile();

  for (let i in data) {
    if (data[i].primaryEmail == email) {
      isFound = true
      return data[i]
    }
  };
  return isFound;
}





const readCreatorDataFromFile = () => {
  try {
    if (!fs.existsSync(CREATOR_DATABASE)) {
      fs.writeFileSync(CREATOR_DATABASE, JSON.stringify([]));
    }
    const data = fs.readFileSync(CREATOR_DATABASE);
    // console.log('Data read from file:', data.toString());


    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading file:", error);
    return [];
  }
};

// readDataFromFile()


const saveCreatorDataToFile = (data) => {
  try {
    fs.writeFileSync(CREATOR_DATABASE, JSON.stringify(data, null, 2));
  } catch (error) {
    // console.error("Error writing file:", error);
  }
};


const getWhatsappTokenAndAccessToken = async (phoneNumberId) => {
  let data = await readDataFromFile();

  for (let i in data) {
    if (data[i].phoneNumberId == phoneNumberId) {
      return {
        whatsappToken: data[i].whatsappToken,
        accessToken: data[i].accessToken,
        baseUrl: data[i].baseUrl
      }
    }
  }
}

const getPhoneNumberIdAndWhatsappAccessTokenByOrgId = async (orgId) => {
  console.log("Mystery Function Call!!!");
  
  let data = await readDataFromFile();
  
  for (let i in data) {
    if ( data[i].orgId == orgId && (data[i].isMeta == true || data[i].isMeta == "true" ) ) {
      return {
        whatsappToken: data[i].whatsappToken,
        phoneNumberId: data[i].phoneNumberId
      }
    }
  }
}

export { saveCreatorDataToFile,getPhoneNumberIdAndWhatsappAccessTokenByOrgId , getWhatsappTokenAndAccessToken, readCreatorDataFromFile, getUserIdFromEmail, isDocument, processAndSaveFile, findOwnerMultiStatus, getAuthData, createWehookUrlInFile, saveAuthData, writeSessionInfo, readAuthDatabase, saveAuthDataBase, getOrgOwnerSocketInfo, saveSessionInfos, readSessionInfos, findAgentSocketId, deleteSessionFiles, getAllFilesOfSession, deleteAllSessionFiles, saveFileToStorage, getIpAddress, checkReplyMessage, extractKeysFromReply, findContactAndUpdate, findLeadAndUpdate, extractFileFromWhatsapp, readDataFromFile, saveDataToFile, sessionIdObjectExtract, getCurrentTime, isPresentMessageId, readTriggerDataFromFile, saveTriggerDataToFile, checkSessionStatus, checkSessionIdExistsInAgentDB_extended }
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_FILE = path.join(__dirname, "data.json");

export const UPLOAD_DIR = path.join(__dirname, "uploads");

export const DATA_FILE_1 = path.join(__dirname, "trigger.json");

// export const AGENT_SERVER_URL = "https://agentdeskcrm.com/api/zoho-webhook/whatsapp"


export const AGENT_SERVER_URL = "http://192.168.10.11:3001/api/zoho-webhook/whatsapp"


export const FILE_UPLOAD_PATH = path.join(__dirname, "filesStorage");
export const SESSION_FILE_PATH = path.join(__dirname, "webhook.json");
export const AUTH_DATABASE = path.join(__dirname, "authDatabase.json");
export const AUTOMATION_DATABASE = path.join(__dirname, "automation.json");

export const CREATOR_DATABASE = path.join(__dirname, "automation.json");


export const REDIRECT_URI="http://localhost:8000/zoho/handleAuth";

export const REDIRECT_META_URI="https://whatsapp.fairforse.com/testapi/meta/handleMetaAuth";




export const META_VERIFY_TOKEN = "aneer321"


export const jwtSecret = "asldjhakldjqklA&D123812lksdaksdnweldnelcjkn";

export const widgetFilePath = path.join(__dirname, "widgets");

export const metaWhatsappToken = "";



export const myServerUrl = " http://192.168.100.206:8000";



export const whatsappModuleName = "whatsappintegrationwithzohocrm0__WhatsApp_Massages";











import axios from "axios";
import { createMetaMessageRecord, GetAllMetaMessages } from "../models/message.js";
import { readDataFromFile, saveDataToFile } from "../zohoHanlder/utils.js";
import { REDIRECT_META_URI } from "../constant.js";

export async function GetMessages(req, res) {
    try {
        const { sessionId, number, page, perPage } = req.query;

        if (!sessionId || !number) {
            return res.status(400).json({ error: 'sessionId and number are required parameters.' });
        }

        const messages = await GetAllMetaMessages(sessionId, number, parseInt(page), parseInt(perPage));
        console.log("Messages: ", messages);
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


        const messages = await createMetaMessageRecord(data);

        res.status(200).json(messages);

    } catch (error) {
        console.error(`Failed !!! `, error);
        res.status(500).json({ error: 'Server Error.' });

    }
}



export async function createMetaFileRecord(req, res) {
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
            sessionId,
            isMeta: true,
        }



        await createMetaMessageRecord(data);

        res.status(200).json(true);


    } catch (error) {
        console.error(`Failed to get session file names: `, error);
        res.status(500).json({ error: 'Server Error.' });
    }
}


export async function handleZohoAuth(req, res) {
    try {
        const code = req.query.code;

        console.log("Code:: ", code);
        
        const clientId = "1000.11URC786A1IWFDYP8Q1NFOV8I8D8YZ";
        const secretId = "1c3fe9ab96d294db5d43040eadb4c124ef31d5929e";


        const makeTokens = await axios.post(
        `https://accounts.zoho.com/oauth/v2/token?grant_type=authorization_code&client_id=${clientId}&client_secret=${secretId}&redirect_uri=${REDIRECT_META_URI}&code=${code}`
        );
        // const tokenData = await makeTokens.json();
        console.log("Token Data: ", makeTokens.data);


        let moduleName;

        const accessToken = makeTokens.data.access_token;
        const refreshToken = makeTokens.data.refresh_token;
        let apiDomain = makeTokens.data.api_domain;

        // let baseUrl = "https://accounts.zoho.com";

        let domain = apiDomain.split('.')[2];

        const getUserInfo = await axios.get(`https://www.zohoapis.${domain}/crm/v8/users?type=AllUsers`, {
            headers: {
                Authorization: `Zoho-oauthtoken ${accessToken}`,
            },
            responseType: "json",
        });
        // console.log("Org Info: ",getOrgInfo.data);
        const getUser = getUserInfo.data.users[0];

        console.log("================");
        console.log("Get User: ", getUser);
        console.log("================");

        const getOrgInfo = await axios.get(`https://www.zohoapis.${domain}/crm/v7/org`, {
            headers: {
                Authorization: `Zoho-oauthtoken ${accessToken}`,
            },
            responseType: "json",
        });
        // console.log("Org Info: ",getOrgInfo.data);





        const id = getUser.id;
        const primaryEmail = getUser.email;
        const orgId = getOrgInfo.data.org[0].zgid;
        // const mobile = getOrgInfo.data.org[0].mobile;



        const storedData = await readDataFromFile();

        let recordExits = false;

        for (let i in storedData) {
            console.log("Checking: ", storedData[i]);
            if (
                storedData[i].id == id &&
                primaryEmail == storedData[i].primaryEmail
                && orgId == storedData[i].orgId
                && storedData[i].isMeta == "true"
            ) {
                console.log("Record Found");
                storedData[i].refreshToken = refreshToken;
                storedData[i].clientId = clientId;
                storedData[i].secretId = secretId;
                storedData[i].accessToken = accessToken;
                storedData[i].baseUrl = apiDomain;
                storedData[i].primaryEmail = primaryEmail;
                storedData[i].isMeta = "true";
                storedData[i].multi = "false";





                console.log("Refresh Token Updated!!!");
                recordExits = true;
            }
        }
        if (!recordExits) {
            const newData = {
                id,
                clientId,
                secretId,
                refreshToken,
                accessToken,
                baseUrl: apiDomain,
                primaryEmail,
                orgId,
                isMeta: "true",
                multi: "false"
            };

            storedData.push(newData);
        }

        console.log("Stored Data: ", storedData);
        saveDataToFile(storedData);

        // return res.json({ message: "ok" });
        res.setHeader('Content-Type', 'text/html');
        return res.send(`
        <html>
          <body>
            <script>
             
              document.body.innerHTML = '<div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">Authentication successful! This window will close automatically.</div>';
              
              
              setTimeout(function() {
                window.close();
              }, 2000);
              
             
              setTimeout(function() {
                document.body.innerHTML = '<div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">Authentication successful! You can now close this window.</div>';
              }, 2500);
            </script>
          </body>
        </html>
      `);

    } catch (error) {
        console.log("Error in Zoho Auth: ", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }

}


export async function postPhoneNumberId(req, res) {
    try {
        let isFound = false;
        const { phoneNumberId, orgId, whatsappToken } = req.body;
        console.log("Phone NumberId: ", phoneNumberId);
        console.log("orgId: ", orgId);
        console.log("whatsappToken: ", whatsappToken);



        
        if( !phoneNumberId || !orgId || !whatsappToken){
            return res.status(400).json({ message: "phoneNumberId, orgId and whatsappToken are required." });
        }
        let data = await readDataFromFile();
        console.log("Data: ", data);
        
        for (let i in data) {
            if (data[i].orgId == orgId && (data[i].isMeta == true || data[i].isMeta == "true" ) ) {
                data[i].phoneNumberId = phoneNumberId;
                data[i].whatsappToken = whatsappToken;
                console.log("Phone Number ID Updated for Org ID: ", orgId);
                isFound = true;

            }
        }
        await saveDataToFile(data);
        if (isFound) {
            res.status(200).json({ message: "Phone Number ID updated successfully." });
        } else {
            res.status(404).json({ message: "Organization ID not found." });
        }
    } catch (error) {
        console.log("Error While Posting Phone NumberId to Zoho CRM Database", error);
        
    }
}

export async function getPhoneNumberId(req, res) {
    try {
        const { orgId } = req.query;
        console.log("Org ID: ", orgId);
        let data = await readDataFromFile();
        for (let i in data) {
            if( data[i].orgId == orgId && (data[i].isMeta == true || data[i].isMeta == "true" ) ){
                return res.status(200).json({ phoneNumberId: data[i].phoneNumberId });
        }
    }
            
    } catch (error) {
        console.log("Error while getting phone number ID: ", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
}
import axios from "axios";
import { readCreatorDataFromFile, saveCreatorDataToFile } from "../zohoHanlder/utils.js";

export async function check(req, res) {
    const { email } = await req.body;
    if (!email) {
        return res.status(400).json({ message: 'Email Not found', success: false });
    }
    let isFound = false;
    try {
        let email = "user4@demo.fairchanceforcrm.com";
        const creatorData = await readCreatorDataFromFile();
        for (let i in creatorData) {
            if (creatorData[i].UserEmail == email) {
                isFound = true;
                return res.status(200).json({ message: 'User Exist in DB', success: false });
            }
        }
        if (isFound == false) {
            return res.status(200).json({ message: 'User not Exist in DB', success: true });

        }
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}


export async function postToDB(req, res) {
    let isFound = false;
    const { data } = await req.body
    try {
        if(!data ){
                return res.status(200).json({ message: 'Data is required', success: false });

        }
        const creatorData = await readCreatorDataFromFile();
        for (let i in creatorData) {
            if (creatorData[i].UserEmail == email) {
                isFound = true;
                return res.status(200).json({ message: 'User Exist in DB', success: false });
            }
        }
        if (isFound == false) {

            creatorData.push(data)

            await saveCreatorDataToFile( creatorData );

            return res.status(200).json({ message: 'User Created in DB', success: true });

        }
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}

export async function handleAuthCreator(req, res) {
    console.log("Handle Auth Creator Route hit");
    
  try {
    const code = req.query.code;

    const clientId = "1000.BGMPBFOWHTIWTJ9CKZB5BBPQDJ2L6H";
    const secretId = "ba077195b1efdeb1f06b53e3915b2755a964b81ad0";

    console.log("Making tokens ");
    

    const makeTokens = await axios.post(
      `https://accounts.zoho.com/oauth/v2/token?grant_type=authorization_code&client_id=${clientId}&client_secret=${secretId}&redirect_uri=http://localhost:8000/creator/oauthh&code=${code}`
    );

    console.log("Token Data: ", makeTokens.data);


    const accessToken = makeTokens.data.access_token;
    const refreshToken = makeTokens.data.refresh_token;
    let apiDomain = makeTokens.data.api_domain;

    const creatorData = await readCreatorDataFromFile();

    creatorData.push({
        accessToken,
        refreshToken,
        apiDomain
    })
  
    res.setHeader('Content-Type', 'text/html');
    return res.send(`
        <html>
          <body>
            <script>
              // Show a success message briefly before closing
              document.body.innerHTML = '<div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">Authentication successful! This window will close automatically.</div>';
              
              // Close the window after a short delay
              setTimeout(function() {
                window.close();
              }, 2000);
              
              // Fallback if window.close() doesn't work (browser security restrictions)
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



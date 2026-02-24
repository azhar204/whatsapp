import { readDataFromFile } from "./utils.js";
import { createLead } from "./createLead.js"
import { UpdateStausToZohoCRM } from "./updateStatusToZohoCRM.js"

import fs from 'fs'


const updateAccessTokens = async () => {
  const storedData = readDataFromFile();
  let dataUpdated = false;
  for (let i = 0; i < storedData.length; i++) {
    if (
      storedData[i].clientId &&
      storedData[i].secretId &&
      storedData[i].refreshToken
    ) {
      console.log("Stored Data: ", storedData[i]);
      const { clientId, secretId, refreshToken, baseUrl } = storedData[i];
      console.log("Refresh Token: ", refreshToken);

      let domain = baseUrl.split('.')[2];

      console.log("Base URL:", baseUrl);
      const url = `https://accounts.zoho.${domain}/oauth/v2/token?grant_type=refresh_token&client_id=${clientId}&client_secret=${secretId}&refresh_token=${refreshToken}`;
      console.log("URL for token refresh:", url);

      console.log("------------------");

      try {
        const tokenResponse = await fetch(url, { method: "POST" });
        const tokenData = await tokenResponse.json();
        console.log("Token response", tokenData);
        if (tokenData.access_token) {
          storedData[i].accessToken = tokenData.access_token;
          dataUpdated = true;
          console.log(
            `Updated access token for item ${storedData[i].id}: ${tokenData.access_token}`
          );
        } else {
          console.error(
            `Failed to update token for item ${storedData[i].id}:`,
            tokenData
          );
        }
      } catch (error) {
        console.error(
          `Error updating token for item ${storedData[i].id}:`,
          error
        );
      }
      if (dataUpdated) {
        try {
          fs.writeFileSync('./data.json', JSON.stringify(storedData, null, 2));
          console.log("Successfully updated access tokens in data.json");
        } catch (error) {
          console.error("Error writing updated data to file:", error);
        }
      }
    }
  }
};


setInterval(updateAccessTokens, 30 * 60 * 1000);


setInterval(createLead, 5 * 60 * 1000); // 5 minutes in milliseconds

setInterval(UpdateStausToZohoCRM, 5 * 60 * 1000); // 5 minutes in milliseconds



export { updateAccessTokens }
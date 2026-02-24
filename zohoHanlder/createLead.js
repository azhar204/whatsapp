import axios from "axios";


let queue = [];
let isProcessing = false;

function checkPhoneQueue(
  phoneNo,
  notifyName,
  accessToken,
  baseUrl,
  isFile
) {
  const existingIndex = queue.findIndex((item) => item.phoneNo === phoneNo);
  if (existingIndex === -1) {
    queue.push({
      phoneNo: phoneNo,
      notifyName: notifyName,
      accessToken: accessToken,
      baseUrl: baseUrl,
      isFile: isFile,
      processing: false,
    });
    return false;
  } else {
    return true;
  }
}

async function createLead() {
  console.log("Creating Lead");

  if (isProcessing) {
    // console.log("Queue processing already in progress");
    return;
  }
  isProcessing = true;
  // console.log("Starting queue processing");
  try {
    while (queue.length > 0) {
      const currentItem = queue[0];
      if (currentItem.processing) {
        // console.log("Item already being processed:", currentItem.phoneNo);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }
      try {
        currentItem.processing = true;
        console.log("Processing item:", currentItem);

        const {
          phoneNo,
          notifyName,
          accessToken,
          baseUrl,
          isFile
        } = currentItem;

        console.log("Creating lead for phone number:", phoneNo);
        console.log("Notify Name:", notifyName);
        console.log("Base URL:", baseUrl);
        console.log("Is File:", isFile);

          

        const searchLead = await axios.get(
          `https://www.zohoapis.${baseUrl}/crm/v7/Leads/search?phone=${phoneNo}`,
          { headers: { Authorization: `Zoho-oauthtoken ${accessToken}` } }
        );

        if (searchLead.data.data && searchLead.data.data.length > 0) {
          console.log("Lead already exists, removing from queue:", phoneNo);
          log("Existing Lead Data:", searchLead.data.data[0]);
          queue.shift();
          continue;
        }

        const structuredData = {
          data: [{ Last_Name: notifyName, Phone: phoneNo }],
        };

        const postLead = await axios.post(
          `https://www.zohoapis.${baseUrl}/crm/v7/Leads`,
          structuredData,
          {
            headers: {
              Authorization: `Zoho-oauthtoken ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        console.log(
          "Lead Created ------------------------- ",
          postLead
        );

        console.log("Lead creation response:", postLead.data.data[0].details);
        let leadIdee = postLead.data.data[0].details.id;

        let retries = 8;
        let verified = false;
        while (retries > 0) {
          console.log("Verifying lead creation for:", phoneNo);
          console.log("Retries left:", retries);
          await new Promise((resolve) => setTimeout(resolve, 15000));
          const verifyResponse = await axios.get(
            `https://www.zohoapis.${baseUrl}/crm/v7/Leads/search?phone=${phoneNo}`,
            { headers: { Authorization: `Zoho-oauthtoken ${accessToken}` } }
          );

          if (verifyResponse.data.data && verifyResponse.data.data.length > 0) {
            console.log("Lead verified:", phoneNo);
            verified = true;
            break;
          } else {
            retries--;
          }
        }
        if (!verified) {
          console.error(`Verification failed for lead: ${phoneNo}`);
          failedQueue.push(phoneNo);
        }
        queue.shift();
      } catch (error) {
        queue.shift();
        console.error(
          "Error processing queue item:",
          currentItem.phoneNo,
          error.message
        );
        currentItem.processing = false;
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }
  } finally {
    isProcessing = false;
    console.log("Queue processing completed");
  }
}

export { createLead, checkPhoneQueue, queue };
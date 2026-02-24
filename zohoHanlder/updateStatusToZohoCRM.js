import axios from "axios";
import { updateStatusById } from "../models/message.js";


let queueForStatus = [];

console.log("Queue for status:", queueForStatus);



function AddToStatusQueue({
  messageId,
  status
}) {
  console.log(
    "Adding to queue for status:",
    messageId,

  );
  const existingIndex = queueForStatus.findIndex(
    (item) => item.messageId === messageId
  );
  if (existingIndex !== -1) {

    queueForStatus[existingIndex].status = status;

  } else {
    queueForStatus.push({
      messageId,
      status,
      processing: false,
    });

  }

}



let isStatusQueueProccessing = false;

// async function UpdateStausToZohoCRM() {
//   if (isStatusQueueProccessing) {
//     // console.log("Queue processing already in progress");
//     return;
//   }
//   isStatusQueueProccessing = true;
//   console.log("Starting queue processing");
//   try {
//     while (queueForStatus.length > 0) {
//       const currentItem = queueForStatus.shift();
//       if (currentItem.processing) {
//         console.log("Item already being processed:", currentItem.phoneNumber);
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//         continue;
//       }
//       currentItem.processing = true;
//       console.log("Processing item:", currentItem);
//       const { phoneNumber, messageId, status, accessToken, baseUrl } =
//         currentItem;
//       let retries = 7;
//       let messageFound = false;
//       while (retries > 0 && !messageFound) {
//         await new Promise((resolve) => setTimeout(resolve, 15000));
//         console.log("Try left:", retries);
//         console.log("Message ID:", messageId);
//         console.log("Base Url: ", baseUrl);

//         try {
//           const searchMessage = await axios.get(
//             `https://www.zohoapis.${baseUrl}/crm/v2/whatsappintegrationwithzohocrm0__WhatsApp_Massages/search?criteria=(whatsappintegrationwithzohocrm0__Massage_id:equals:${messageId})`,
//             {
//               headers: {
//                 Authorization: `Zoho-oauthtoken ${accessToken}`,
//                 Accept: "application/json",
//               },
//             }
//           );
//           if (
//             searchMessage.status === 200 &&
//             searchMessage.data.data.length > 0
//           ) {
//             const recordId = searchMessage.data.data[0].id;
//             const structuredData = {
//               data: [{ whatsappintegrationwithzohocrm0__Status: status == 3 ? "delivered" : "seen" }],
//             };
//             try {

//               const putWhatsapp = await fetch(
//                 `https://www.zohoapis.${baseUrl}/crm/v2/whatsappintegrationwithzohocrm0__WhatsApp_Massages/${recordId}`,
//                 {
//                   method: "PUT",
//                   headers: {
//                     Authorization: `Zoho-oauthtoken ${accessToken}`,
//                     "Content-Type": "application/json",
//                   },
//                   body: JSON.stringify(structuredData),
//                 }
//               );
//               const putWhatsappData = await putWhatsapp.json();
//               console.log("putWhatsappData Details:", putWhatsappData.data);
//               console.log(`${messageId} process done`);

//               break;
//             } catch (updateError) {
//               console.error("Error updating WhatsApp message:", updateError);
//             }
//           }
//         } catch (searchError) {
//           console.error("Error in Searching Message:", searchError);
//           break;
//         }
//         retries--;
//       }
//     }
//   } catch (error) {
//     console.error("Error during queue processing:", error);
//     queueForStatus.shift();
//   } finally {
//     isStatusQueueProccessing = false;
//   }
// }

async function UpdateStausToZohoCRM() {
  if (isStatusQueueProccessing) {
    // console.log("Queue processing already in progress");
    return;
  }
  isStatusQueueProccessing = true;
  try {
    while (queueForStatus.length > 0) {
      const currentItem = queueForStatus.shift();
      if (currentItem.processing) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }
      currentItem.processing = true;
      console.log("Processing item:", currentItem);
      const { messageId, status } =
        currentItem;
      let retries = 7;
      let messageFound = false;
      while (retries > 0 && !messageFound) {
        await new Promise((resolve) => setTimeout(resolve, 15000));

        let statusLine;


        if (status == 3 && (status != 4 && status != 2)) {
          statusLine = "delivered";
        }

        if (status == 3 && (status != 4 && status != 2)) {
          statusLine = "seen";
        }

        if (status == 3 || status == 4) {
          let ss = await updateStatusById(messageId, statusLine);
          if (ss == true) {
            messageFound = true;
          }
        }


        retries--;
      }
    }
  } catch (error) {
    console.error("Error during queue processing:", error);
    queueForStatus.shift();
  } finally {
    isStatusQueueProccessing = false;
  }


}


export { AddToStatusQueue, UpdateStausToZohoCRM, queueForStatus };
import axios from "axios";
import { checkSessionStatus, findOwnerMultiStatus, readDataFromFile, readTriggerDataFromFile, saveDataToFile, saveTriggerDataToFile, sessionIdObjectExtract } from "../zohoHanlder/utils.js";

import { updateAccessTokens } from "../zohoHanlder/interval.js";
import { queue } from "../zohoHanlder/createLead.js";
import { queueForStatus } from "../zohoHanlder/updateStatusToZohoCRM.js";
import { messageIdz } from "../globalQueue.js";
import { REDIRECT_URI } from "../constant.js";

export async function ZohoOauthHandler(req, res) {



  try {
    let { code, baseUrl } = await req.body;
    // const clientId = "1000.BND90OWK53DQO6P2KG9YSIG0MYK63I";
    // const secretId = "7a171d454866ead58245c01b7ff4333d3bc391373d";

    const clientId = "1000.11URC786A1IWFDYP8Q1NFOV8I8D8YZ";
    const secretId = "1c3fe9ab96d294db5d43040eadb4c124ef31d5929e";


    let domain = baseUrl.split('.')[2];



    const makeTokens = await axios.post(
      `https://accounts.zoho.com/oauth/v2/token?grant_type=authorization_code&client_id=${clientId}&client_secret=${secretId}&redirect_uri=http://localhost:5173/new&code=${code}`
    );
    // const tokenData = await makeTokens.json();
    console.log("Token Data: ", makeTokens.data);

    let moduleName;

    const accessToken = makeTokens.data.access_token;
    const refreshToken = makeTokens.data.refresh_token;

    const getOrgInfo = await axios.get(`https://www.zohoapis.${domain}/crm/v7/org`, {
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
      },
      responseType: "json",
    });
    // console.log("Org Info: ",getOrgInfo.data);

    const id = getOrgInfo.data.org[0].zgid;
    const primaryEmail = getOrgInfo.data.org[0].primary_email;
    const mobile = getOrgInfo.data.org[0].mobile;

    try {
      const getModules = await fetch(
        `https://www.zohoapis.${domain}/crm/v8/settings/modules`,
        {
          headers: {
            Authorization: `Zoho-oauthtoken ${accessToken}`,
          },
        }
      );

      const getModuleRes = await getModules.json();

      const moduleApiName =
        "whatsappintegrationwithzohocrm0__WhatsApp_Massages";

      for (let module of getModuleRes.modules) {
        if (module.api_name == moduleApiName) {
          moduleName = module.module_name;
        }
      }
    } catch (error) {
      console.log("Error in Set Module name: ", error);
    }

    const storedData = await readDataFromFile();

    // console.log("StoredData: ", storedData);

    let recordExits = false;

    for (let i in storedData) {
      console.log("Checking: ", storedData[i]);
      if (
        storedData[i].id == id &&
        primaryEmail == storedData[i].primaryEmail
      ) {
        console.log("Record Found");
        storedData[i].refreshToken = refreshToken;
        storedData[i].clientId = clientId;
        storedData[i].secretId = secretId;
        storedData[i].accessToken = accessToken;
        storedData[i].baseUrl = baseUrl;
        storedData[i].primaryEmail = primaryEmail;
        storedData[i].moduleName = moduleName;
        storedData[i].mobile = mobile;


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
        baseUrl,
        primaryEmail,
        moduleName,
        mobile,
      };

      storedData.push(newData);
    }

    console.log("Stored Data: ", storedData);
    saveDataToFile(storedData);

    return res.json({ message: "ok" });
  } catch (error) {
    console.log("Error in making tokens: ", error);
    return res.json({ message: "ok not" });
  }
};


export async function getZohoData(req, res) {
  try {
    const storedData = await readDataFromFile();
    console.log("StoredData: ", storedData);

    return res.json(storedData);
  } catch (error) {
    console.log("Error in getZohoData: ", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}


export async function updateTokens(req, res) {
  await updateAccessTokens()

  const updateZohoData = await readDataFromFile();
  return res.json({ message: "Tokens updated successfully", data: updateZohoData });
}


export async function getRecord(req, res) {



  const { id } = req.body;
  console.log("Req Body ::: ", id);

  let message = await sessionIdObjectExtract(id);

  console.log("Message ::: ", message);


  return res.status(200).json({ message: message });

}


export async function deleteRecord(req, res) {
  const { id } = req.body;
  const data = await readDataFromFile();
  const newData = data.filter(item => item.id !== id);
  saveDataToFile(newData);
  return res.status(200).json({ message: "Record deleted successfully", data: newData });
}

export async function getLeadQueue(req, res) {

  return res.status(200).json({ data: queue });
}


export async function getStatusQueue(req, res) {

  return res.status(200).json({ data: queueForStatus });
}


export async function postMessageId(req, res) {
  const { messageId } = req.body;
  console.log("Message Id was Received: ", messageId);

  if (!messageId) {
    return res.status(400).json({ error: "messageId is required" });
  }
  if (!messageIdz.includes(messageId)) {
    messageIdz.push(messageId);
  }
  return res.status(200).json({ message: "messageId added successfully", data: messageIdz, success: true });
}

export async function checkMessageIdzArray(req, res) {
  return res.status(200).json({ data: messageIdz });

}

export async function handleZohoAuth(req, res) {
  try {
    const code = req.query.code;

    const clientId = "1000.11URC786A1IWFDYP8Q1NFOV8I8D8YZ";
    const secretId = "1c3fe9ab96d294db5d43040eadb4c124ef31d5929e";


    const makeTokens = await axios.post(
      `https://accounts.zoho.com/oauth/v2/token?grant_type=authorization_code&client_id=${clientId}&client_secret=${secretId}&redirect_uri=${REDIRECT_URI}&code=${code}`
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

    try {
      const getModules = await fetch(
        `https://www.zohoapis.${domain}/crm/v8/settings/modules`,
        {
          headers: {
            Authorization: `Zoho-oauthtoken ${accessToken}`,
          },
        }
      );

      const getModuleRes = await getModules.json();

      const moduleApiName =
        "whatsappintegrationwithzohocrm0__WhatsApp_Massages";

      for (let module of getModuleRes.modules) {
        if (module.api_name == moduleApiName) {
          moduleName = module.module_name;
        }
      }
    } catch (error) {
      console.log("Error in Set Module name: ", error);
    }

    const storedData = await readDataFromFile();

    // console.log("StoredData: ", storedData);

    let recordExits = false;

    for (let i in storedData) {
      console.log("Checking: ", storedData[i]);
      if (
        storedData[i].id == id &&
        primaryEmail == storedData[i].primaryEmail
        && orgId == storedData[i].orgId
      ) {
        console.log("Record Found");
        storedData[i].refreshToken = refreshToken;
        storedData[i].clientId = clientId;
        storedData[i].secretId = secretId;
        storedData[i].accessToken = accessToken;
        storedData[i].baseUrl = apiDomain;
        storedData[i].primaryEmail = primaryEmail;
        storedData[i].moduleName = moduleName;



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
        moduleName,
        orgId,
        multi: "false",
        "role": "admin"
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

export async function toggleWhatsappStatus(req, res) {
  console.log("Req Body :: ", req.body);

  let { orgId, multi } = req.body;
  multi = Boolean(multi);
  console.log("Org Id :: ", orgId);
  console.log("multi :: ", multi);


  try {
    if (typeof multi !== 'boolean') {
      return res.status(400).json({ message: "Invalid 'multi' value. It should be a boolean." });
    }
    const data = await readDataFromFile();
    for (let i in data) {
      if (data[i].orgId === orgId) {
        data[i].multi = multi;
      }
    }
    await saveDataToFile(data);

    console.log("Updarted ");

    return res.json({ sucess: multi });
  } catch (error) {
    return res.json({ sucess: 'Error' });

  }
}


export async function getOrgSessionUsers(req, res) {

  console.log("Req Body ::: ", req.body);

  try {
    let { orgId } = req.body;

    orgId = String(orgId);
    const data = await readDataFromFile();

    const orgUsers = data.filter((item) => item.orgId === orgId);

    const usersWithStatus = await Promise.all(
      orgUsers.map(async (user) => {
        const status = await checkSessionStatus(user.id);
        return {
          userEmail: user.primaryEmail,
          status,
          userId: user.id,
        };
      })
    );

    return res.json(usersWithStatus);
  } catch (error) {
    console.error(error);
    return res.json({ message: "Error fetching org session users" });
  }
}


export async function putWebHook(req, res) {
  try {
    const { webhook, id } = req.body;
    console.log("Webhook Data: ", webhook, id);

    id = String(id);

    const data = await readTriggerDataFromFile();

    const agentIndex = data.findIndex(item => item.agentId === id);

    if (agentIndex === -1) {
      return res.status(404).json({ message: "Agent not found" });
    }

    data[agentIndex].webhook = webhook;


    await saveTriggerDataToFile(data);

    return res.status(200).json({
      message: "Webhook saved successfully",
      agent: data[agentIndex]
    });
  } catch (error) {
    console.error("Error in putWebHook:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}


export async function getOrgSessionUsersExtended(req, res) {
  try {
    const { orgId } = req.body;
    const data = await readDataFromFile();
    const orgUsers = data.filter(item => item.orgId === orgId);
    const filterUsers = orgUsers.map(user => ({
      id: user.id,
      email: user.primaryEmail,
      multi: user.multi
    }));
    return res.json(filterUsers);
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getOrdAdmin(req, res) {
  const { orgId, } = await req.body;

  console.log("OrgId ::: ", orgId);


  let obj = {}
  try {
    let data = await readDataFromFile();
    for (let i in data) {
      if (data[i].orgId == orgId && data[i].role == "admin") {
        obj.userId = data[i].id;
        obj.multi = data[i].multi
      }
    }

    console.log("Obj ::: ", obj);

    return res.status(201).json({ message: obj });

  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });

  }

}


export async function postToDB(req, res) {
  console.log("Api Route HIT");

  try {
    const { data } = req.body;


    let storedData = await readDataFromFile();

    for (let i in storedData) {
      if (storedData[i].id == data.id) {
        return res.status(400).json({ message: "Record with that Id already exits" });
      }
    }

    storedData.push(data);

    await saveDataToFile(storedData);


  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });

  }
}




function groupLeadsByOwner(leadsApiResponse) {

  const leads = leadsApiResponse.data || [];

  const groupedLeads = leads.reduce((result, lead) => {
    if (!lead || !lead.Owner || !lead.Owner.name) {
      console.warn('Found a lead without an owner, skipping:', lead.id);
      return result;
    }

    const ownerName = lead.Owner.name;

    if (!result[ownerName]) {
      result[ownerName] = {
        owner: {
          name: lead.Owner.name,
          id: lead.Owner.id,
          email: lead.Owner.email,
        },
        leads: [],
        leadCount: 0
      };
    }

    result[ownerName].leads.push({
      id: lead.id,
      email: lead.Email,
      lastName: lead.Last_Name,
      phone: lead.Phone
    });

    result[ownerName].leadCount++;

    return result;
  }, {});

  return groupedLeads;
}


export async function getAllZohoLeads(req, res) {

  console.log("Route Hit !!!");



  try {
    const { sessionId } = req.body;

    console.log("Session Id required: ", sessionId);


    if (!sessionId) {
      return res.status(400).json({ message: "Session ID is required." });
    }


    const sessionObject = await sessionIdObjectExtract(sessionId);

    console.log("Session Id object access token : ", sessionObject.accessToken);


    // 2. Fetch leads from Zoho CRM
    const getLeadsResponse = await axios.get(
      `https://www.zohoapis.com/crm/v8/Leads?fields=Owner,Email,Phone,Last_Name`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${sessionObject.accessToken}`
        }
      }
    );
    console.log("Get Lead Response ::: ", getLeadsResponse);

    const groupedLeads = groupLeadsByOwner(getLeadsResponse.data);


    res.status(200).json({
      message: "Leads fetched and grouped successfully.",
      data: groupedLeads,
      summary: {
        totalLeads: getLeadsResponse.data.info?.count || 0,
        totalOwners: Object.keys(groupedLeads).length
      }
    });

  } catch (error) {
    console.error("Error in getAllZohoLeads:", error.message);

    if (error.response) {
      console.error("Zoho API Error Data:", error.response.data);
      return res.status(error.response.status).json({
        message: "Error from Zoho API",
        error: error.response.data
      });
    } else if (error.request) {

      console.error("Zoho API No Response:", error.request);
      return res.status(503).json({ message: "Could not connect to Zoho API." });
    } else {
      return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
  }
}


// export async function getAllZohoDeals(req, res){

//   console.log("Route Hit !!!");



//   try {
//     const { sessionId } = req.body;

//     console.log("Session Id required: ", sessionId);


//     if (!sessionId) {
//       return res.status(400).json({ message: "Session ID is required." });
//     }


//     const sessionObject = await sessionIdObjectExtract(sessionId);

//     console.log("Session Id object access token : ", sessionObject.accessToken);


//     // 2. Fetch leads from Zoho CRM
//     const getLeadsResponse = await axios.get(
//       `https://www.zohoapis.com/crm/v8/Deals?fields=Owner,Email,Phone,Last_Name`,
//       {
//         headers: {
//           Authorization: `Zoho-oauthtoken ${sessionObject.accessToken}`
//         }
//       }
//     );
//     console.log("Get Lead Response ::: ", getLeadsResponse);

//     const groupedLeads = groupLeadsByOwner(getLeadsResponse.data);


//     res.status(200).json({
//       message: "Leads fetched and grouped successfully.",
//       data: groupedLeads,
//       summary: {
//         totalLeads: getLeadsResponse.data.info?.count || 0,
//         totalOwners: Object.keys(groupedLeads).length
//       }
//     });

//   } catch (error) {
//     console.error("Error in getAllZohoLeads:", error.message);

//     if (error.response) {
//       console.error("Zoho API Error Data:", error.response.data);
//       return res.status(error.response.status).json({
//         message: "Error from Zoho API",
//         error: error.response.data
//       });
//     } else if (error.request) {

//       console.error("Zoho API No Response:", error.request);
//       return res.status(503).json({ message: "Could not connect to Zoho API." });
//     } else {
//       return res.status(500).json({ message: "Internal Server Error", error: error.message });
//     }
//   }
// }



// Add this new function to properly group users by role
function groupUsersByRole(usersApiResponse) {
  const users = usersApiResponse.users || [];

  const groupedUsers = users.reduce((result, user) => {
    if (!user || !user.role) {
      console.warn('Found a user without a role, skipping:', user.id);
      return result;
    }

    const roleName = user.role.name;

    if (!result[roleName]) {
      result[roleName] = {
        role: {
          name: user.role.name,
          id: user.role.id
        },
        users: [],
        userCount: 0
      };
    }

    result[roleName].users.push({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      status: user.status
    });

    result[roleName].userCount++;

    return result;
  }, {});

  return groupedUsers;
}

// Also add a function to group users by status if needed
function groupUsersByStatus(usersApiResponse) {
  const users = usersApiResponse.users || [];

  const groupedUsers = users.reduce((result, user) => {
    if (!user || !user.status) {
      console.warn('Found a user without status, skipping:', user.id);
      return result;
    }

    const status = user.status;

    if (!result[status]) {
      result[status] = {
        status: status,
        users: [],
        userCount: 0
      };
    }

    result[status].users.push({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      role: user.role?.name
    });

    result[status].userCount++;

    return result;
  }, {});

  return groupedUsers;
}

// Now update the getAllZohoUsers function
export async function getAllZohoUsers(req, res) {
  console.log("Get All Zoho Users Route Hit");

  try {
    const { sessionId, groupBy = 'role' } = req.body;

    console.log("Session Id required: ", sessionId);

    if (!sessionId) {
      return res.status(400).json({ message: "Session ID is required." });
    }

    const sessionObject = await sessionIdObjectExtract(sessionId);

    console.log("Session Id object access token: ", sessionObject.accessToken);

    // Fetch users from Zoho CRM
    const getUsersResponse = await axios.get(
      `https://www.zohoapis.com/crm/v8/users?type=AllUsers`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${sessionObject.accessToken}`
        }
      }
    );

    console.log("Get Users Response: ", getUsersResponse.data);

    let groupedUsers;
    if (groupBy === 'status') {
      groupedUsers = groupUsersByStatus(getUsersResponse.data);
    } else {
      groupedUsers = groupUsersByRole(getUsersResponse.data);
    }

    res.status(200).json({
      message: "Users fetched and grouped successfully.",
      data: groupedUsers,
      summary: {
        totalUsers: getUsersResponse.data.users?.length || 0,
        totalGroups: Object.keys(groupedUsers).length
      }
    });

  } catch (error) {
    console.error("Error in getAllZohoUsers:", error.message);

    if (error.response) {
      console.error("Zoho API Error Data:", error.response.data);
      return res.status(error.response.status).json({
        message: "Error from Zoho API",
        error: error.response.data
      });
    } else if (error.request) {
      console.error("Zoho API No Response:", error.request);
      return res.status(503).json({ message: "Could not connect to Zoho API." });
    } else {
      return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
  }
}

// If you want to implement the getAllZohoDeals function, here's a proper implementation
function groupDealsByStage(dealsApiResponse) {
  const deals = dealsApiResponse.data || [];

  const groupedDeals = deals.reduce((result, deal) => {
    if (!deal || !deal.Stage) {
      console.warn('Found a deal without a stage, skipping:', deal.id);
      return result;
    }

    const stage = deal.Stage;

    if (!result[stage]) {
      result[stage] = {
        stage: stage,
        deals: [],
        dealCount: 0,
        totalAmount: 0
      };
    }

    const amount = parseFloat(deal.Amount) || 0;

    result[stage].deals.push({
      id: deal.id,
      dealName: deal.Deal_Name,
      accountName: deal.Account_Name?.name,
      amount: amount,
      closingDate: deal.Closing_Date,
      owner: deal.Owner?.name
    });

    result[stage].dealCount++;
    result[stage].totalAmount += amount;

    return result;
  }, {});

  return groupedDeals;
}

export async function getAllZohoDeals(req, res) {
  console.log("Get All Zoho Deals Route Hit");

  try {
    const { sessionId } = req.body;

    console.log("Session Id required: ", sessionId);

    if (!sessionId) {
      return res.status(400).json({ message: "Session ID is required." });
    }

    const sessionObject = await sessionIdObjectExtract(sessionId);

    console.log("Session Id object access token: ", sessionObject.accessToken);

    // Fetch deals from Zoho CRM
    const getDealsResponse = await axios.get(
      `https://www.zohoapis.com/crm/v8/Deals?fields=Deal_Name,Account_Name,Amount,Stage,Closing_Date,Owner`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${sessionObject.accessToken}`
        }
      }
    );

    console.log("Get Deals Response: ", getDealsResponse.data);

    const groupedDeals = groupDealsByStage(getDealsResponse.data);

    res.status(200).json({
      message: "Deals fetched and grouped successfully.",
      data: groupedDeals,
      summary: {
        totalDeals: getDealsResponse.data.info?.count || 0,
        totalStages: Object.keys(groupedDeals).length,
        totalValue: Object.values(groupedDeals).reduce((sum, stage) => sum + stage.totalAmount, 0)
      }
    });

  } catch (error) {
    console.error("Error in getAllZohoDeals:", error.message);

    if (error.response) {
      console.error("Zoho API Error Data:", error.response.data);
      return res.status(error.response.status).json({
        message: "Error from Zoho API",
        error: error.response.data
      });
    } else if (error.request) {
      console.error("Zoho API No Response:", error.request);
      return res.status(503).json({ message: "Could not connect to Zoho API." });
    } else {
      return res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
  }
}


export async function postRole(req, res) {
  try {
    const { userId, permission, orgId, email } = req.body;

    if (!userId || !permission || !orgId) {
      return res.status(400).json({ message: "Session ID, Permission, orgId and email is required." });
    }

    if (permission !== "read" && permission !== "read-write") {
      return res.status(400).json({ message: "Permission should be read and read-write" });
    }

    let ownerRecord = await findOwnerMultiStatus(orgId)

    if (!ownerRecord) {
      return res.status(400).json({ message: "Owner must authenticate before proceeding permission" });
    }

    let data = await readDataFromFile();
    let userFound = false;

    for (let i in data) {
      if (data[i].id == userId) {
        data[i].role = permission;
        userFound = true;
        return res.status(201).json({ message: "Role updated successfully", user: data[i] });
      }
    }

    if (userFound == false) {
      const newData = {
        id: userId,
        clientId: ownerRecord.clientId,
        secretId: ownerRecord.secretId,
        refreshToken: ownerRecord.refreshToken,
        accessToken: ownerRecord.accessToken,
        baseUrl: ownerRecord.baseUrl,
        primaryEmail: email,
        orgId: orgId,
        multi: ownerRecord.multi,
        "role": permission
      };
      data.push(newData);
      saveDataToFile(data);
      return res.status(201).json({ message: "Role updated successfully", user: data[i] });

    }


  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error: error.message });

  }
}

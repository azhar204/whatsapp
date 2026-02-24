import { createWehookUrlInFile, readTriggerDataFromFile, saveTriggerDataToFile } from "../zohoHanlder/utils.js";



export async function postAgentTriggerToDB(req, res) {
    const { agentID } = req.body;
    // const agentID = "123456";
    let isAgentExits = false;

    if (!agentID) {
        return res.status(400).json({ error: 'agentID is required in the request body.' });
    }

    try {
        let triggerData = readTriggerDataFromFile();
        console.log("Trigger Data: ", triggerData);
        for (let i = 0; i < triggerData.length; i++) {
            if (triggerData[i].agentId === agentID) {
                console.log("Agent ID already exists in trigger data.");
                isAgentExits = true;
                break;
                // return res.status(200).json({ message: 'Agent ID already exists in trigger data.' });
            }
        }

        console.log("is Agent Exits: ", isAgentExits);
        if (!isAgentExits || isAgentExits == false) {
            triggerData.push({ agentId: agentID });
            saveTriggerDataToFile(triggerData);
            console.log("Agent ID added to trigger data.");
            // return res.status(201).json({ message: 'Agent ID added to trigger data.' });
        }

        return res.json({ isAgentExits, success: true }).status(200);
    } catch (error) {
        console.error("Error reading trigger data:", error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
}


export async function deleteAgentTriggerFromDB(req, res) {
    const { agentID } = req.body;
    // const agentID = "123124";

    if (!agentID) {
        return res.status(400).json({ error: 'agentID is required in the request body.' });
    }

    const data = readTriggerDataFromFile();
    const newData = data.filter(item => item.agentId !== agentID);
    console.log("New Data: ", newData);

    saveTriggerDataToFile(newData);

    return res.status(200).json({ message: 'Agent ID removed from trigger data.' });
}


export async function updateAgentWebhookUrl(req, res) {
    const { data } = req.body;
    if ( !data.webhookUrl ) {
        return res.status(400).json({ error: 'webhookUrl are required in the request body.' });
    }
    const magic = await createWehookUrlInFile(data)
    
    if (magic) {
        saveTriggerDataToFile(data);
        return res.status(200).json({ message: 'Webhook URL updated successfully.' });
    } else {
        return res.status(404).json({ error: 'Agent ID not found.' });
    }
}






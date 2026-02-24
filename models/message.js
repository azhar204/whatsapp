import mongoose from "mongoose";
import { connectDB } from "../dbConnection/dbConnect.js";
import { type } from "os";

const whatsappMessageSchema = new mongoose.Schema(
    {
        messageType: { type: String },
        fileUrl: { type: String },
        number: { type: String },
        sessionId: { type: String, required: true, index: true },
        status: { type: String },
        messageId: { type: String, index: true },
        replyMessage: { type: String },
        message: { type: String },
        type: { type: String },
        deviceId: { type: String },
        isMeta: { type: Boolean, default: false },
        orgId: { type: String },
        mediaId: { type: String },
        caption: { type: String },
        isReply: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const WhatsappModel = mongoose.model("WhatsappMessage", whatsappMessageSchema);


let data = {
    messageType: "text",
    fileUrl: "",
    number: "1234567890",
    sessionId: "session_1",
    Status: "sent",
    messageId: "msg_12345",
};




// await connectDB();


export async function createMessageRecord(data) {
    console.log("Creating whatsapp record: ", data);

    try {

        const messageRecord = await WhatsappModel.create(data);

        return messageRecord;

    } catch (error) {
        // console.error("Error creating message record:", error);

        throw error;
    }
}


export async function findMessageById(messageId) {
    // console.log("Finding Message id: ", messageId);

    try {
        const message = await WhatsappModel.findOne({ messageId: messageId });
        
        if (message) {
            return message;
        } else {
            return false;
        }
    } catch (error) {
        // console.error("Error finding message by ID:", error);
        throw error;
    }
}

export async function findOrgIdBySessionId(sessionId) {
    // console.log("Finding Message id: ", messageId);

    try {
        const message = await WhatsappModel.findOne({ sessionId: sessionId, orgId: { $ne: null } });
        if (message) {
            return message.orgId;

        } else {
            return false
        }
    } catch (error) {
        // console.error("Error finding message by ID:", error);
        throw error;
    }
}


export async function deleteMessageById(messageId) {
    // console.log("Attempting to delete message with id:", messageId);

    try {

        const deletedMessage = await WhatsappModel.findOneAndDelete({ messageId: messageId });

        return deletedMessage;

    } catch (error) {
        // console.error("Error deleting message:", error);
        throw error;
    }
}


export async function updateStatusById(messageId, status = "sent") {

    console.log(`Updating Message ${messageId} to ${status}`);

    try {
        const updatedMessage = await WhatsappModel.findOneAndUpdate(
            { messageId: messageId },
            { status: status },
            { new: true, runValidators: true }
        );
        if (updatedMessage) {
            console.log("Updated message status:", updatedMessage);

            return true;

        } else {
            console.log("Message not found with id:", messageId);
            setTimeout(async () => {
                console.log(`Retrying update for messageId: ${messageId}`);
                try {
                    const retryMessage = await WhatsappModel.findOneAndUpdate(
                        { messageId: messageId },
                        { status: status },
                        { new: true, runValidators: true }
                    );
                    if (retryMessage) {
                        console.log("Updated message status on retry:", retryMessage);
                    } else {
                        console.log("Message still not found after retry:", messageId);
                    }
                } catch (retryError) {
                    console.error("Error during retry update:", retryError);
                }
            }, 20 * 1000);
            return false;

        }
    } catch (error) {
        console.error("Error updating message status:", error);
        throw error;
    }
}


export async function getMessagesBySessionId(sessionId, phoneNumber, page = 1, perPage = 50) {
    //   console.log("Getting messages for sessionId:", sessionId, "Page:", page, "PerPage:", perPage);
    try {
        const skip = (page - 1) * perPage;
        console.log("Calculated skip value:", skip);

        // Query with pagination
        const messages = await WhatsappModel.find({ sessionId, number: phoneNumber })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(perPage).select('-__v -_id');

        // Count total documents for this session
        const totalCount = await WhatsappModel.countDocuments({ sessionId, number: phoneNumber });

        const result = {
            data: messages,
            pagination: {
                currentPage: page,
                perPage,
                totalCount,
                totalPages: Math.ceil(totalCount / perPage),
            },
        };

        // console.log("Retrieved Messages with pagination:", result);
        return result;
    } catch (error) {
        console.error("Error retrieving messages by sessionId:", error);
        throw error;
    }
}

export async function deleteMessagesBySessionId(sessionId, number) {
    // console.log("Deleting messages for sessionId:", sessionId);

    try {
        const deletedMessages = await WhatsappModel.deleteMany({ sessionId: sessionId, number: number });
        // console.log("Deleted messages count:", deletedMessages.deletedCount);
        return deletedMessages;
    } catch (error) {
        console.error("Error deleting messages by sessionId:", error);
        throw error;
    }
}

export async function deleteAllMessages1() {
    console.log("Deleting all messages from WhatsappModel.");

    try {
        const result = await WhatsappModel.deleteMany({});
        console.log("All messages deleted. Count:", result.deletedCount);
        return result;
    } catch (error) {
        console.error("Error deleting all messages:", error);
        throw error;
    }
}

export async function countMessages() {
    console.log("Counting all messages in WhatsappModel.");
    try {
        const count = await WhatsappModel.countDocuments();
        console.log("Total messages count:", count);
        return count;
    } catch (error) {
        console.error("Error counting messages:", error);
        throw error;
    }
}

export async function getAllMessages() {
    console.log("Retrieving all messages from WhatsappModel.");
    try {
        const messages = await WhatsappModel.find().select('-__v -_id');
        return messages;
    } catch (error) {
        console.error("Error retrieving all messages:", error);
        throw error;
    }
}

export async function getMessagesByNumber(number) {
    console.log("Retrieving messages for number:", number);
    try {
        const messages = await WhatsappModel.find({ number: number }).select('-__v -_id');
        // console.log("Messages: ", messages);

        return messages;
    } catch (error) {
        console.error("Error retrieving messages by number:", error);
        throw error;
    }
}

export async function deleteMessagesByNumber(number) {
    console.log("Deleting messages for number:", number);
    try {
        const deletedMessages = await WhatsappModel.deleteMany({ number: number });
        console.log("Deleted messages count:", deletedMessages.deletedCount);
        return deletedMessages;
    } catch (error) {
        console.error("Error deleting messages by number:", error);
        throw error;
    }
}


export async function getPhoneSenderNumber(deviceId, sessionId) {
    const getMessage = await WhatsappModel.findOne({ deviceId: deviceId, sessionId: sessionId, number: { $ne: null } });

    console.log("Get Message ::: ", getMessage);
    if (getMessage) {
        console.log("Message found with deviceId and Number");
        return { number: getMessage.number };
    }

    return { number: null };

}

export async function fillNullNumbers() {
    await connectDB()

    const getMessages = await WhatsappModel.find({ number: null });

    if (!getMessages.length) {
        console.log("No messages with null numbers found.");
        return;
    }

    console.log(`Found ${getMessages.length} messages with null numbers.`);

    let updatedCount = 0;
    let failedCount = 0;

    await Promise.all(getMessages.map(async (msg) => {
        const { deviceId, sessionId, messageId } = msg;
        try {
            const { number } = await getPhoneSenderNumber(deviceId, sessionId);
            const updatedMessage = await WhatsappModel.findOneAndUpdate(
                { messageId },
                { number },
                { new: true, runValidators: true }
            );
            if (updatedMessage) {
                updatedCount++;
                console.log(`✅ Updated number for MessageId: ${messageId}`);
            }
        } catch (error) {
            failedCount++;
            console.error(`❌ Error updating MessageId: ${messageId}`, error);
        }
    }));

    console.log(`Summary: Updated ${updatedCount}, Failed ${failedCount}`);
    return { total: getMessages.length, updated: updatedCount, failed: failedCount };
}


export async function getAllSessionMessages(sessionId) {
    const messages = await WhatsappModel.find({ sessionId })
    return messages;
}

export async function getMessagesByNumberAlongWithSessionId(number, sessionId) {
    console.log("Retrieving messages for number:", number);
    try {
        const messages = await WhatsappModel.find({ number: number, sessionId: sessionId }).select('-__v -_id');
        // console.log("Messages: ", messages);

        return messages;
    } catch (error) {
        console.error("Error retrieving messages by number:", error);
        throw error;
    }
}


export async function createMetaMessageRecord(data) {
    console.log("Creating whatsapp record: ", data);

    try {

        const messageRecord = await WhatsappModel.create(data);

        return messageRecord;

    } catch (error) {
      

        throw error;
    }
}

export async function fillNullOrgId() {
    let messagesWithNullOrgId = await WhatsappModel.find({ orgId: null });

    if (!messagesWithNullOrgId.length == 0 ) { console.log("No messages with null orgId found."); return; }

    for (let i in messagesWithNullOrgId) {
        let msg = messagesWithNullOrgId[i];

        let orgIdRecord = await findOrgIdBySessionId(msg.sessionId);
        if (orgIdRecord != false) {
            await WhatsappModel.updateOne({ messageId: msg.messageId }, { orgId: orgIdRecord.orgId });
        }
    }

}


export async function GetAllMetaMessages(sessionId, phoneNumber, page = 1, perPage = 50) {
    //   console.log("Getting messages for sessionId:", sessionId, "Page:", page, "PerPage:", perPage);
    try {
        const skip = (page - 1) * perPage;
        console.log("Calculated skip value:", skip);

        // Query with pagination
        const messages = await WhatsappModel.find({ sessionId, number: phoneNumber, isMeta: true })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(perPage).select('-__v -_id');

        const totalCount = await WhatsappModel.countDocuments({ sessionId, number: phoneNumber });

        const result = {
            data: messages,
            pagination: {
                currentPage: page,
                perPage,
                totalCount,
                totalPages: Math.ceil(totalCount / perPage),
            },
        };

        return result;
    } catch (error) {
        console.error("Error retrieving messages by sessionId:", error);
        throw error;
    }
}


export async function deleteFilteredMessages() {
    console.log("Delete Messages Filter Function called");
    
    const result = await WhatsappModel.deleteMany({ message: "No Content", number: null, isMeta: false });
    console.log(`Deleted ${result.deletedCount} messages matching filter criteria`);
    return result;
}
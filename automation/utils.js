import { tryCatch } from "bullmq";
import { AUTOMATION_DATABASE } from "../constant.js";
import fs from "fs";


export async function getCronStars(val) {
    let second = "* * * * * *";
    let minute = "* * * * *";
    let hour = "* * * *";
    let monthDay = "* * *";
    let month = "* *";
    let week = "*";

    if (val === "second") {
        return second;
    } else if (val === "minute") {
        return minute;
    } else if (val === "hour") {
        return hour;
    } else if (val === "monthDay") {
        return monthDay;
    } else if (val === "month") {
        return month;
    } else if (val === "week") {
        return week;
    } else {
        return false;
    }
}



export function readDB() {
    if (!fs.existsSync(AUTOMATION_DATABASE)) {
        fs.writeFileSync(AUTOMATION_DATABASE, JSON.stringify({}, null, 2));
    } const content = fs.readFileSync(AUTOMATION_DATABASE, "utf-8").trim();
    if (!content) return {}; try { return JSON.parse(content); }
    catch { return {}; }
}
export function writeDB(data) {
    fs.writeFileSync(AUTOMATION_DATABASE, JSON.stringify(data, null, 2));
}



async function sendMessage(text, number, sessionId){
    try {
        if(text.length < 2 ){
            return { success:false, message:"Message should me greater then 3 words" };
        };
        if(number.startsWith("+")){
            return { success:false, message:"Remove + from start of number and also mention the country code"};

        }
        let requestData = {
            jid: `${number}@s.whatsapp.net`,
            messageType: "text",
            text: text,
          };
          let response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-api-key": "FFJt3of4c5itnbmt",
            },
            body: JSON.stringify(requestData),
          });

          if (response.status == 200) {
            console.log("Message sent successfully");
            status = true;
          }
    } catch (error) {
        return false;
    }
}
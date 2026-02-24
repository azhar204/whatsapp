import { readDataFromFile, saveDataToFile } from "./zohoHanlder/utils.js";

async function test() {
     let baseUrl = "https://www.zohoapis.eu";
    let domain = baseUrl.split('.')[2];

    console.log(domain);
     
}

// test()

const payload = {
          orgId: "895394812",
          userId: "6927226000000571001",
          email: "john@realestatedubai.no",
        };

        let socket ={};

        socket.id = "1234123123123567"

const test1 = async (payload) => {

        const storedData = await readDataFromFile();

        console.log("Stored Data :: ", storedData);
        

        for (let i in storedData) {

            if (storedData[i].id == payload.userId) {
                console.log("User id found !!!");
                
                if (storedData[i].multi == true || storedData[i].multi == "true" ) {
                    console.log("Condition is true");
                    
                    storedData[i].socketId = socket.id;
                    storedData[i].status = "connected";
                    console.log("Stored Data Updated ::: ", storedData[i] );
                    
                }
                if (storedData[i].multi == false || storedData[i].multi == "false") {
                    for (let j in storedData) {
                        if (storedData[j].orgId == payload.orgId && storedData[j].role == "admin") {
                            if (!Array.isArray(storedData[j].socketInfo)) {
                                storedData[j].socketInfo = [];
                            }
                            const existingUserIndex = storedData[j].socketInfo.findIndex(
                                (user) => user.userId == payload.userId
                            );

                            if (existingUserIndex !== -1) {
                                // Update existing user
                                storedData[j].socketInfo[existingUserIndex].socketId = socket.id;
                                storedData[j].socketInfo[existingUserIndex].status = "connected";
                                console.log("Socket ID updated for existing user.");
                            } else {
                                // Add new user
                                storedData[j].socketInfo.push({
                                    userEmail: payload.email,
                                    userId: payload.userId,
                                    socketId: socket.id,
                                    status: "connected",
                                });
                                console.log("New user added to socketInfo.");
                            }
                        }
                    }
                }


            }
        }

        await saveDataToFile(storedData);

    }

// test1(payload)

function as(raw){
    
    let digits = raw.replace(/\D/g, "");
    
    return digits;

}


async function sendMesssage(){

    let api = "http://192.168.10.32:8000/client/send-message/1"

    let requestData = {
            jid: `923213301979@s.whatsapp.net`,
            messageType: "text",
            text: `<h1>Heading</h1>`,
          };

          console.log("Request Body :: ", requestData);
          
    const res = await fetch(api,{
        method:"POST",
        headers:{
            "content-type": "application/json",
            "x-api-key":"FFJt3of4c5itnbmt"
        },
        body:JSON.stringify(requestData)
    })

    const data = await res.json();
    console.log("Data ::: ", data);
    
}

// sendMesssage()



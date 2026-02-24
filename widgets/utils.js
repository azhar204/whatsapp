const API_KEY = "FFJt3of4c5itnbmt";

const sessionStatusCheck = async (apiUrl, userId) => {
    try {
        let response = await fetch(`${apiUrl}/session/status/${userId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            }
        });
        let status = await response.json();
        return status.status;
    } catch (error) {
        return `N/A`
    }
}






async function ShowQR(apiUrl, userId) {
    try {
        const res = await fetch(`${apiUrl}/session/qr/${userId}/image`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": API_KEY
            }
        });

        if (!res.ok) throw new Error("Failed to fetch QR");

        // Convert response to blob (image)
        const blob = await res.blob();

        // Create a temporary URL for the image
        const imageUrl = URL.createObjectURL(blob);

        qrImg.src = imageUrl;   // set src of <img>
        qrImg.style.display = "block";

    } catch (err) {
        console.error("Error fetching QR:", err);
    }
}
async function startSession(apiUrl, userId) {
    try {
        const res = await fetch(`${apiUrl}/session/start/${userId}`, {
            method: "GET", // or POST if API requires
            headers: {
                "Content-Type": "application/json",
                "x-api-key": API_KEY
            }
        });

        if (!res.ok) throw new Error("Failed to start session");

        const data = await res.json(); // if API returns JSON
        console.log("Session started:", data);

        // After starting, check status automatically
        sessionStatusCheck(apiUrl, userId);

    } catch (err) {
        console.error("CreateSession error:", err);
    }
}
async function RestartSession(apiUrl, userId) {
    try {
        await fetch(`${apiUrl}/session/restart/${userId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": API_KEY
            }
        });

        console.log("Session restarted");
        sessionStatusCheck(apiUrl, userId);
    } catch (err) {
        console.error("RestartSession error:", err);
    }
}

let statusInterval = null;

async function interStatusCheck(apiUrl, userId) {
    if (statusInterval) {
        console.log("Status interval already running...");
        return;
    }

    const checkStatus = async () => {
        try {
            const status = await sessionStatusCheck(apiUrl, userId);
            console.log("Current session status:", status);

            if (status === "session_connected") {
                console.log("Session connected. Stopping interval.");
                clearInterval(statusInterval);
                statusInterval = null;
                return;
            }

            // If not connected → show QR again
            console.log("Session not connected. Showing QR again...");
            await ShowQR(apiUrl, userId);

        } catch (err) {
            console.error("Error in interval status check:", err);
        }
    };

    checkStatus();

    statusInterval = setInterval(checkStatus, 8000);
}


async function toggleMulti(apiUrl, orgId, multi) {

    console.log("API URL :::: ", apiUrl);
    console.log("orgId  :::: ", orgId);
    console.log("multi :::: ", multi);

    


    try {
        const res = await fetch(`${apiUrl}/zoho/toggleStatus`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": API_KEY
                },
                body: JSON.stringify({
                    orgId: orgId,
                    multi: multi
                })
            }
        )
        const data = await res.json();
        return data.success;
    } catch (error) {
        return `N/A`
    }
}




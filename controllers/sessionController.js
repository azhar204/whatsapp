// controllers/sessionController.js
import sessionManager from '../services/sessionManager.js';
import qr from 'qr-image';

export async function startSession(req, res) {
    const { sessionId } = req.params;
    let session = sessionManager.getSession(sessionId);

    if (session && (session.status === 'open' || session.status === 'connecting')) {
        return res.status(200).json({ message: 'Session already active.' });
    }
    
    try {
        await sessionManager.createSession(sessionId);
        res.status(200).json({ message: `Session '${sessionId}' starting. Please check QR endpoint.` });
    } catch (error) {
        console.error(`Failed to start session ${sessionId}:`, error);
        res.status(500).json({ error: 'Failed to start session.' });
    }
}

export function statusSession(req, res) {
    const { sessionId } = req.params;
    const status = sessionManager.getSessionStatus(sessionId);
    
    res.status(200).json(status);
}

export function sessionQrCode(req, res) {
    const { sessionId } = req.params;
    const qrCode = sessionManager.getSessionQr(sessionId);

    if (!qrCode) {
        return res.status(404).json({ error: 'QR code not available for this session.' });
    }

    res.status(200).json({ qr: qrCode });
}

export function sessionQrCodeImage(req, res) {
    const { sessionId } = req.params;
    const qrCode = sessionManager.getSessionQr(sessionId);

    if (!qrCode) {
        return res.status(404).send('QR code not available.');
    }

    try {
        const qrImage = qr.image(qrCode);
        res.writeHead(200, { 'Content-Type': 'image/png' });
        return qrImage.pipe(res);
    } catch (err) {
        res.status(500).send('Error generating QR code image.');
    }
}

export async function terminateSession(req, res) {
    const { sessionId } = req.params;
    
    try {
        const success = await sessionManager.logoutSession(sessionId);
        if (success) {
            res.status(200).json({ message: `Session '${sessionId}' terminated.` });
        } else {
            res.status(404).json({ error: 'Session not found.' });
        }
    } catch (error) {
        console.error(`Failed to terminate session ${sessionId}:`, error);
        res.status(500).json({ error: 'Failed to terminate session.' });
    }
}

export async function restartSession(req, res) {
    const { sessionId } = req.params;
    
    // Terminate existing session first
    await sessionManager.logoutSession(sessionId);
    
    // Start new session
    return startSession(req, res);
}

export async function terminateAllSessions(req, res) {
    const allSessions = sessionManager.getAllSessions();
    let terminatedCount = 0;
    
    for (const [sessionId] of allSessions.entries()) {
        try {
            await sessionManager.logoutSession(sessionId);
            terminatedCount++;
        } catch (e) {
            console.error(`Could not terminate session ${sessionId}: ${e.message}`);
        }
    }
    
    res.status(200).json({ message: `Terminated ${terminatedCount} session(s).` });
}

export async function getSessionsSummary(req, res) {
    const summary = sessionManager.getAllSessionsSummary();
    res.status(200).json(summary);
}
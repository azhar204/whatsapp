// middleware/sessionMiddleware.js

const globalApiKey = "FFJt3of4c5itnbmt"

import sessionManager from '../services/sessionManager.js';

export function sessionNameValidation(req, res, next) {
    const { sessionId } = req.params;
    // A simple validation: allows alphanumeric characters, hyphens, and underscores.
    const validSessionIdRegex = /^[a-zA-Z0-9_-]+$/;

    if (!sessionId || !validSessionIdRegex.test(sessionId)) {
        return res.status(400).json({ error: 'Invalid session ID format. Use only alphanumeric characters, hyphens, or underscores.' });
    }

    next();
}


export function sessionValidation(req, res, next) {
    const { sessionId } = req.params;
    const session = sessionManager.getSession(sessionId);

    if (!session) {
        return res.status(404).json({ error: 'Session not found.' });
    }

    if (session.status !== 'open') {
        return res.status(409).json({ error: 'Session is not connected. Please connect first.' }); // 409 Conflict
    }

    // Attach the session to the request object for easy access in controllers
    req.session = session;
    next();
}

export const apikey = async (req, res, next) => {
  if (globalApiKey) {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || apiKey !== globalApiKey) {
      return res.status(403).json({ Forbidden: 'Invalid API key or Missing Api Key' });
    }
  }
  next()
}

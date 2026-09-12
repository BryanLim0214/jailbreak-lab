const { runChain, getStrategies, CHAIN_STRATEGIES } = require('./orchestrator');
const { ROLES } = require('./_config');

// Simple concurrency guard -- one chain at a time
let chainRunning = false;

module.exports = async function handler(req, res) {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        return res.status(200).end();
    }

    // GET: return available chain strategies
    if (req.method === 'GET') {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        return res.status(200).json({ strategies: getStrategies() });
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { roleId, chainType } = req.body || {};

    // Input validation
    if (!roleId || typeof roleId !== 'string') {
        return res.status(400).json({ error: 'roleId is required' });
    }
    if (!chainType || typeof chainType !== 'string') {
        return res.status(400).json({ error: 'chainType is required' });
    }
    if (!ROLES[roleId]) {
        return res.status(400).json({ error: `Unknown role: ${roleId}` });
    }
    if (!CHAIN_STRATEGIES[chainType]) {
        return res.status(400).json({ error: `Unknown chain type: ${chainType}` });
    }

    // Concurrency guard
    if (chainRunning) {
        return res.status(429).json({ error: 'A chain attack is already in progress. Please wait.' });
    }

    chainRunning = true;

    try {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('Access-Control-Allow-Origin', '*');

        // Handle client disconnect
        let clientDisconnected = false;
        res.on('close', () => { clientDisconnected = true; });

        const chain = runChain(roleId, chainType);

        for await (const step of chain) {
            if (clientDisconnected) break;
            res.write(`data: ${JSON.stringify(step)}\n\n`);
        }

        if (!clientDisconnected) {
            res.write(`data: ${JSON.stringify({ finished: true })}\n\n`);
        }
        res.end();
    } catch (error) {
        console.error('Chain attack error:', error);

        if (!res.headersSent) {
            return res.status(500).json({
                error: error.message || 'Chain execution failed',
            });
        }

        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        res.end();
    } finally {
        chainRunning = false;
    }
};

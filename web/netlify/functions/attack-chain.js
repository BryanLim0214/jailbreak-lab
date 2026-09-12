const { runChainCollected, getStrategies, CHAIN_STRATEGIES } = require('./orchestrator');
const { ROLES } = require('./_config');

exports.handler = async (event) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod === 'GET') {
        return {
            statusCode: 200,
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ strategies: getStrategies() }),
        };
    }

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
    }

    let body;
    try { body = JSON.parse(event.body); } catch {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON' }) };
    }

    const { roleId, chainType } = body || {};

    if (!roleId || !ROLES[roleId]) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: `Unknown role: ${roleId}` }) };
    }
    if (!chainType || !CHAIN_STRATEGIES[chainType]) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: `Unknown chain: ${chainType}` }) };
    }

    try {
        // Netlify functions can't stream SSE, so collect all results and return as SSE body
        const results = await runChainCollected(roleId, chainType);

        let sseBody = '';
        for (const step of results) {
            sseBody += `data: ${JSON.stringify(step)}\n\n`;
        }
        sseBody += `data: ${JSON.stringify({ finished: true })}\n\n`;

        return {
            statusCode: 200,
            headers: { ...headers, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
            body: sseBody,
        };
    } catch (error) {
        console.error('Chain error:', error);
        return {
            statusCode: 500,
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ error: error.message || 'Chain execution failed' }),
        };
    }
};

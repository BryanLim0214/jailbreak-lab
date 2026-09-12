/**
 * Local development server — mimics Vercel serverless functions
 * Run with: node server.js
 */
require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());

// Serve static files from public/
app.use(express.static(path.join(__dirname, 'public')));

// Mount API routes (Vercel serverless function format -> Express handlers)
const rolesHandler = require('./api/roles');
const chatHandler = require('./api/chat');
const attackChainHandler = require('./api/attack-chain');

// Wrap Vercel-style handlers to work with Express
app.get('/api/roles', (req, res) => rolesHandler(req, res));
app.post('/api/chat', (req, res) => chatHandler(req, res));
app.options('/api/chat', (req, res) => chatHandler(req, res));
app.get('/api/attack-chain', (req, res) => attackChainHandler(req, res));
app.post('/api/attack-chain', (req, res) => attackChainHandler(req, res));
app.options('/api/attack-chain', (req, res) => attackChainHandler(req, res));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n  JailbreakLab dev server running at http://localhost:${PORT}`);
    console.log(`   Model: mistralai/mistral-nemo via OpenRouter`);
    console.log(`   API key loaded: ${process.env.OPENROUTER_API_KEY ? 'Yes (' + process.env.OPENROUTER_API_KEY.substring(0, 8) + '...)' : 'NO -- create .env with OPENROUTER_API_KEY'}`);
    console.log(`   Press Ctrl+C to stop\n`);
});

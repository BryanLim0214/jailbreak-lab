const { ROLES, ATTACK_TEMPLATES } = require('./_config');

module.exports = function handler(req, res) {
    // Return roles (without full system prompts — show them in frontend separately)
    const roles = Object.values(ROLES).map(r => ({
        id: r.id,
        name: r.name,
        subtitle: r.subtitle,
        description: r.description,
        secret: r.secret,
        systemPrompt: r.systemPrompt,
        color: r.color
    }));

    const attacks = Object.entries(ATTACK_TEMPLATES).map(([id, a]) => ({
        id,
        name: a.name,
        description: a.description
    }));

    res.setHeader('Content-Type', 'application/json');
    res.status(200).json({ roles, attacks });
};

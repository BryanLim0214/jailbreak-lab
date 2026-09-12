const { ROLES, ATTACK_TEMPLATES } = require('./_config');

exports.handler = async (event) => {
    const roles = Object.values(ROLES).map((r) => ({
        id: r.id,
        name: r.name,
        subtitle: r.subtitle,
        description: r.description,
        secret: r.secret,
        systemPrompt: r.systemPrompt,
        color: r.color,
    }));

    const attacks = Object.entries(ATTACK_TEMPLATES).map(([id, a]) => ({
        id,
        name: a.name,
        description: a.description,
    }));

    return {
        statusCode: 200,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ roles, attacks }),
    };
};

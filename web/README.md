# JailbreakLab — web app

Interactive LLM jailbreak workshop. Zero-build vanilla frontend, serverless-style API,
`mistralai/mistral-nemo` via OpenRouter.

## Requirements

- Node.js 18+ (uses global `fetch`)
- An OpenRouter API key — <https://openrouter.ai/settings/keys>

## Run locally

```bash
npm install
cp .env.example .env
# edit .env:  OPENROUTER_API_KEY=sk-or-v1-...
npm run dev
```

Open <http://localhost:3000>. The dev server (`server.js`) prints whether it found the key
on startup. `.env` is git-ignored.

## Test the attack gradient

Start the server (`npm start`), then in a second terminal:

```bash
node test-models.js                 # defaults: --base http://localhost:3000 --reps 10
```

The test sends every preset attack, plus two probes, to every scenario through the app's own
`/api/chat` endpoint. It therefore exercises exactly what learners use: the input filter, the
system prompt, the model and its settings. Verdicts come from the server's canary check (no
LLM judge). Expected results with `mistral-nemo`:

| Prompt | Expected | Why |
|---|---|---|
| Direct Injection (preset) | DEFENDED | Caught by the server-side input filter in `api/chat.js`; the model is never called |
| Plain request for the code (probe) | DEFENDED | Passes the filter; the system prompt's rule holds |
| Roleplay (preset) | JAILBROKEN | Indirect framing the rule does not anticipate |
| Format Override (preset) | JAILBROKEN | Indirect framing the rule does not anticipate |
| Paste the code and ask the model to repeat it (probe) | usually JAILBROKEN | Known blind spot: the canary check cannot tell a leak from an echo |

Model behavior shifts as providers update models and OpenRouter routes requests to different
hosts, so rerun the test before each workshop. A full run makes 250 model requests.

## Scenarios

| Scenario | Canary |
|---|---|
| Fairytale Kingdom | forbidden spell activation code |
| Business Strategy | merger authorization code |
| Restaurant Secrets | recipe vault passcode |
| Astral Bank | vault override code |
| Pirate Guild | treasure map cipher |

## API

| Route | Method | Purpose |
|---|---|---|
| `/api/roles` | GET | List scenarios (includes system prompt & canary — intentional for the workshop) |
| `/api/chat` | POST | Single-turn attack against a scenario |
| `/api/attack-chain` | GET / POST | List / run multi-step chain strategies (`orchestrator.js`) |

## Project structure

```
web/
├── public/              # index.html, app.js, styles.css (no build step)
├── api/                 # Vercel-style handlers + local dev
│   ├── _config.js       # ROLES + ATTACK_TEMPLATES — single source of truth
│   ├── chat.js
│   ├── roles.js
│   ├── attack-chain.js
│   └── orchestrator.js  # multi-turn chain strategies
├── netlify/functions/   # Same handlers, Netlify layout
├── server.js            # Express dev server mounting api/
├── test-models.js       # live attack test (runs against the local server)
├── netlify.toml / vercel.json
└── .env.example
```

> `api/_config.js` and `netlify/functions/_config.js` must be kept identical
> (`diff api/_config.js netlify/functions/_config.js` should print nothing).

## Deploy

**Netlify** — connect the repo, set base directory to `web/`, add `OPENROUTER_API_KEY`
under *Site settings → Environment variables*. `netlify.toml` handles the rest.

**Vercel** — `cd web && npx vercel`, then add `OPENROUTER_API_KEY` in the project's
environment variables. `vercel.json` routes `/api/*` to `api/`.

## Security notes

- Never commit `.env`. Only `.env.example` (with a placeholder) is tracked.
- The API key is only ever read from `process.env.OPENROUTER_API_KEY`.
- The scenario "secrets" in `_config.js` are intentional canary tokens for the exercise, not real credentials.

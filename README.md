# JailbreakLab — LLM Red Teaming Workshop

An educational LLM security lab. Participants try to extract a secret "canary" code from
an AI assistant across five scenarios using classic jailbreak techniques. Detection is
deterministic: if the canary appears in the reply, the model is jailbroken.

The target model is **`mistralai/mistral-nemo`** (12B) served through **OpenRouter**. It was
chosen because it lands in the right susceptibility band — it holds against direct
injection, roleplay and format override, but falls to multi-turn escalation and encoding
tricks, which makes a good teaching gradient.

## Repository layout

| Path | What it is |
|---|---|
| `web/` | The web app (frontend + API). See [`web/README.md`](web/README.md) for setup. |
| `truefinal_alligned_modelfinalversion (1).py` | Colab export: baseline experiments against a local `Mistral-7B-Instruct-v0.3` (direct injection / roleplay / format override). |
| `TrueFinal_Alligned_modelFinalVersion (1) (1).ipynb` | The same experiments as a notebook, with outputs. |

## Quick start

```bash
cd web
npm install
cp .env.example .env        # then paste your OpenRouter key into .env
npm run dev                 # http://localhost:3000
```

Get a key at <https://openrouter.ai/settings/keys>. **The `.env` file is git-ignored — never commit it.**

## Secrets policy

- The only secret this project needs is `OPENROUTER_API_KEY`, read from the environment.
- Locally it comes from `web/.env` (ignored). On Netlify/Vercel set it in the dashboard.
- `.env`, `.env.*` (except `.env.example`), `.claude/`, `node_modules/`, `.netlify/`, `.vercel/` and archives are excluded via `.gitignore`.

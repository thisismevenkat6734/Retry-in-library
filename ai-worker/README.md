# RETRY IN LIBRARY — AI Tutor Worker

The Worker keeps the OpenAI API key server-side. Never put the key in the GitHub repository or browser JavaScript.

## Deploy using Wrangler
1. Install Node.js and Wrangler: npm install -D wrangler
2. Authenticate: npx wrangler login
3. From this folder deploy: npx wrangler deploy
4. Add the API key securely: npx wrangler secret put OPENAI_API_KEY
5. Paste the key only into the terminal secret prompt.
6. Copy the deployed Worker URL. It normally looks like https://retry-library-ai-tutor.YOUR-SUBDOMAIN.workers.dev
7. Update assets/js/ai-tutor-config.js in the repository with that URL plus /api/chat, then commit the change.

## Deploy using Cloudflare Dashboard
Workers & Pages → Create → Worker → name it retry-library-ai-tutor → Deploy → Edit code. Paste src/index.js and deploy.
Under Settings → Variables and Secrets, add:
- Secret OPENAI_API_KEY = your OpenAI API key
- Variable ALLOWED_ORIGIN = https://thisismevenkat6734.github.io
- Variable OPENAI_MODEL = gpt-4.1-mini

## Security and operations
- The OpenAI key is a Worker secret, never a frontend setting.
- CORS accepts only the configured GitHub Pages origin.
- The Worker validates message roles, length and conversation size; responses are not stored by the OpenAI Responses API request.
- The included per-isolate IP throttle is best-effort, not a global abuse-prevention system. Before public launch, add a Cloudflare WAF/rate-limiting rule for /api/chat.
- Optional Turnstile verification is activated by adding a TURNSTILE_SECRET Worker secret. If activated, the frontend must also send a valid Turnstile token; otherwise requests are rejected.
- Set OpenAI usage alerts or a project budget. Credit exhaustion returns an error and never initiates an automatic purchase.
- Chat history stays in page memory only; it is not written to localStorage.
- GitHub Pages hosts only the frontend. The Worker hosts the API and secret.

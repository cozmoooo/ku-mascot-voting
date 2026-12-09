# Kuwait University mascot voting

The Kuwait University mascot proposal is live with shared voting across devices. The frontend is hosted on GitHub Pages and the voting API runs on Cloudflare Workers with Cloudflare D1 storage.

- Website: https://cozmoooo.github.io/ku-mascot-voting/
- Voting API: https://ku-mascot-voting.mahmoud-h-abdo.workers.dev
- Repository: https://github.com/cozmoooo/ku-mascot-voting

## Voting behavior

Voters enter an email address and choose one mascot. Email addresses are trimmed and normalized to lowercase; a keyed HMAC digest is stored in D1 with the selected mascot, and the same address cannot vote twice. The raw email address is not stored. Votes and percentages are shared across visitors and refresh periodically.

The private reset code can be entered in the email field to clear all votes. The site asks for confirmation before resetting. Keep the code private: anyone who obtains it can reset the poll. Do not put it in this repository or share it in the public site.

## Deployment configuration

The GitHub Pages site publishes from the main branch's /docs folder. Its API URL is configured in docs/config.js. The Cloudflare Worker uses the DB D1 binding, with SITE_ORIGIN set to https://cozmoooo.github.io. The server-side EMAIL_PEPPER and RESET_CODE values are configured as Cloudflare Worker secrets and are not included in the repository.

Schema: backend/schema.sql
Worker: backend/worker.mjs
Worker configuration: backend/wrangler.toml

## Privacy and limitations

The API stores keyed HMAC-SHA256 email digests and the chosen mascot, not raw email addresses. These digests remain pseudonymous data and should be protected. The service does not verify mailbox ownership, so this is a stakeholder poll rather than an authenticated election. CORS limits browser origins but is not authentication. For a public or adversarial poll, add rate limiting, CAPTCHA, and email verification, and agree on privacy and retention terms before broad distribution.

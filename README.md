# Kuwait University mascot voting

This package preserves the five-character bilingual proposal, including the unified Barq artwork. It adds shared voting with one vote per normalized email address. It requires GitHub Pages for the frontend and a Cloudflare Worker with a D1 database for the backend. No live service is provisioned by extracting this package.

## Deploy (Windows PowerShell, Node.js 22+)

1. Sign in to https://dash.cloudflare.com/ and activate Workers and D1 under an account you control. Review the current plan limits; do not enable a paid plan unless needed. In GitHub, create a repository called `ku-mascot-proposal` (or use a dedicated existing repository). Public Pages content is accessible to anyone with the URL. Confirm permission to publish the proposal before making it public.
2. Open PowerShell in the extracted project folder. Run:

   ```powershell
   cd backend
   npx wrangler login
   npx wrangler d1 create ku-mascot-votes
   ```

   In `backend/wrangler.toml`, replace `REPLACE_WITH_DATABASE_ID` with the returned UUID. If Wrangler adds a binding automatically, retain only one `[[d1_databases]]` entry with binding `DB`. Set `SITE_ORIGIN` to `https://YOUR-GITHUB-USERNAME.github.io` (the origin only, no repo path). If using a custom domain, enter that exact HTTPS origin instead.

3. Initialize and deploy the voting API:

   ```powershell
   npx wrangler d1 execute ku-mascot-votes --remote --file=schema.sql
   npx wrangler deploy
   ```

   Save the HTTPS Worker URL printed by Wrangler. The API returns 503 until both secrets have been installed.

4. Generate two independent high-entropy random strings locally:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   node -e "console.log('RESET-'+require('node:crypto').randomBytes(32).toString('hex'))"
   npx wrangler secret put EMAIL_PEPPER
   npx wrangler secret put RESET_CODE
   ```

   Paste the first random string into the first secret prompt and the second (including `RESET-`) into the second prompt. Keep both values private in a password manager. Do not use sample/test credentials, commit real values, or paste them into public files. Do not rotate EMAIL_PEPPER during a poll: existing hashes would no longer match. You may rotate RESET_CODE independently. Both secrets are server-side only.

5. In `docs/config.js`, set `window.KU_VOTE_API` to the deployed HTTPS Worker URL, without an API path. Save it. From the root of the project, upload the repository files to GitHub using the web interface, GitHub Desktop or Git CLI. Enable Pages in repository **Settings > Pages > Build and deployment > Deploy from a branch > main > /docs > Save**. Once GitHub reports successful deployment, open the Pages link. If using Git CLI and a new empty repository:

   ```powershell
   cd ..
   git init
   git add .
   git commit -m "Publish KU mascot proposal with email voting"
   git branch -M main
   git remote add origin https://github.com/YOUR-GITHUB-USERNAME/ku-mascot-proposal.git
   git push -u origin main
   ```

   Use your own authenticated GitHub session. For an existing repository, clone it and copy the files into a new branch instead of overwriting existing work.

6. Smoke test: cast one vote using a test address, retry with a different case and another mascot from another browser, and verify the duplicate warning. Cast with a second distinct address and verify counts and percentages. Enter the private `RESET-...` value in the email field, click Cast vote, then confirm. All five counts should become zero; former voters may now vote again. Reset before distributing the link.

## Privacy and limitations

The API stores only keyed HMAC-SHA256 digests of trimmed, lowercased emails and the chosen mascot; it never stores the raw email in D1. Hashes are pseudonymous personal data and should be protected. The API does not email voters or verify mailbox ownership; a person can vote using different or fabricated email addresses. This is a lightweight stakeholder poll, not an authenticated election. No fake votes are seeded. Results refresh every 15 seconds after voting or manually. Reset permanently deletes current ballots (database provider backups may retain historical data according to provider policy); it is global, not per browser. Reset is authorized by a high-entropy server-side secret and protected in the UI by a confirmation prompt. For a widely publicized or adversarial poll, add rate limiting, CAPTCHA and email verification. Limit access to the Cloudflare project, avoid logging request bodies, and agree privacy/retention terms with the university before publication. CORS restricts browser requests from other origins but is not authentication.

## Local test evidence

`node --experimental-sqlite backend/test.mjs` (from root) tests actual Worker logic against a SQLite adapter. Browser interactions were tested with a simulated API via Playwright and Chromium. Neither Cloudflare deployment nor GitHub Pages deployment was performed in this session. The frontend deliberately disables voting until a backend URL is configured.

Official references:
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://developers.cloudflare.com/workers/wrangler/commands/d1/
- https://developers.cloudflare.com/workers/configuration/secrets/

# PropLens

A Next.js and TypeScript application for comparing proprietary trading account conditions. The interface has English and Hindi controls and dark and light themes. Edit the product name in `lib/catalog.ts`.

## Run locally

Install Node.js 22 LTS or newer. In this directory run `npm install` and `npm run dev`. Open http://localhost:3000. Public pages run without a database.

For accounts and saved items, create a MySQL 8 database, copy `.env.example` to `.env`, and set the database connection string and exact public origin. Use URL encoding inside the database URL for special characters in the credentials. Run `npm run db:deploy` and restart Next.js. The production build is `npm run build`.

## Catalog and calculations

The four firms, fees, restrictions and discounts are fictional. The ranking table sorts by disclosed metrics. It does not publish an editorial quality score. The rules engine models daily closing balances, static or trailing drawdown, a phase-two reset and payout eligibility. Challenge Lab replays the same daily profit and loss across up to four firms. Presets, custom days, a day-by-day ledger, and a balance chart expose the rule that triggered a failure and how much loss would trigger the next one. Funded practice models payout eligibility on the surviving account. The simulator has no intraday prices, slippage or commissions. Payouts apply a gross cap before the split and model excess profit separately. All amounts are USD. The payout waiting period is supplied as elapsed days by the user.

Before publishing a live program, record the official program and agreement URLs, retrieval date, region, account size, phase, exact rule and its normalized value, and have a second reviewer check disputed terms. The current catalog is checked into source. It has a per-program revision for in-app rule watches. Update the revision whenever that program's terms change. Live sourcing, verification, paid subscriptions and external alert delivery are outside this demo.

## REST

- GET /api/firms returns the public demo catalog.
- GET /api/account returns the current session profile, with `?view=saved` for that user's saved records.
- GET /api/account?view=admin returns aggregate account counts for the ADMIN role. Registration creates USER accounts. Trusted operators can assign ADMIN directly in MySQL.
- POST /api/account accepts JSON actions `register`, `login`, `logout`, `save`, `remove`, `review`, and `moderate`. Review edits require renewed admin approval. It requires the configured same origin. Saved items are scoped to the active session user.

## Hostinger

Choose a plan supporting a persistent Node.js application and MySQL. Create a database and database user and use the exact database hostname provided by the hosting panel. Import the project as a Next.js app, configure the build command `npm run build` and start command `npm run start`, and use the platform-assigned port. Set DATABASE_URL and APP_ORIGIN in the server environment. Run `npm run db:deploy` from a shell that can reach MySQL before routing traffic. Enable TLS for your public domain and set APP_ORIGIN to that HTTPS origin. Confirm the plan's Node.js version, shell or migration access, environment and MySQL availability before purchase.

- [Next.js deployment](https://nextjs.org/docs/app/getting-started/deploying)
- [Hostinger Node.js web app deployment](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)

## Ubuntu VPS

Run the app under a dedicated unprivileged service account. Install a supported Node.js LTS, MySQL 8, and nginx. Provision a MySQL database and isolated user, then deploy this directory to /srv/proplens. Store DATABASE_URL and APP_ORIGIN in /etc/proplens.env with restricted access. Apply the checked-in migration using a migration credential before rollout, then run the app under a credential limited to ordinary data access.

Build using `npm ci` and `npm run build` from /srv/proplens. A systemd service can use these settings:

```ini
[Unit]
Description=PropLens
After=network.target mysql.service

[Service]
Type=simple
User=proplens
WorkingDirectory=/srv/proplens
Environment=NODE_ENV=production
EnvironmentFile=/etc/proplens.env
ExecStart=/usr/bin/npm run start -- --hostname 127.0.0.1 --port 3000
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Adjust the npm binary path if needed. Enable and start the service via systemctl. Point nginx at `http://127.0.0.1:3000`, set Host and X-Forwarded-Proto, enable HTTPS, and restrict direct access to MySQL and the Node listener. Configure backups, monitoring and proxy-level request throttling before accepting public registrations. Verify login, registration, save, remove and logout against the deployed HTTPS origin.

- [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting)





## Free public beta on GitHub Pages

The public beta has no account, signup, server, or database dependency. It includes the sourced FTMO and FundedNext evaluation comparisons and a playable rule exercise. The exercise checks the modeled objectives for a single selected phase. It excludes trade-level restrictions such as FundedNext Quick Strike and does not predict acceptance, payout or country eligibility. It is intended as a free educational site. GitHub Pages has usage limits for sites primarily directed at commercial transactions or commercial SaaS.

Publish this directory as the root of a public repository under your GitHub profile, with `main` as the default branch. In the repository, open **Settings → Pages**, choose **GitHub Actions** as the source, and run **Publish public beta** from the **Actions** tab. The workflow builds and deploys the site using the repository base path automatically. The deployment job shows your free GitHub Pages URL. No custom domain or billing setup is needed for this public repository workflow.

Run `npm run build:beta` to build the static site locally. The site is generated in `.beta/out`. Set `BETA_BASE_PATH=/repository-name` before the build to test a project-site subpath. Leave it empty for a root URL, including a basic static host such as Cloudflare Pages. The Cloudflare build command is `npm run build:beta` and its output directory is `.beta/out`.

Data updates are reviewed snapshots, with source links and dates in `lib/verified-programs.ts`. Check each firm's official page before updating a number and push the edit to main to trigger a redeploy. The beta makes no requests to firm APIs and has no automatic scraping or refresh schedule.

- [GitHub Pages deployment sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages usage limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Cloudflare Pages static Next.js hosting](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)


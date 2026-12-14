# Baselinks Business Consult

A single Next.js application serves the public site, Start Here, the Client Hub, the Team Hub and the CEO Hub. See [delivery status, test results and open decisions](docs/STATUS.md) before approving any release.

## Run on Windows

1. Install the current [Node.js LTS Windows installer](https://nodejs.org/en/download) with npm and the PATH option. Use Node 22.18 or newer. Reopen VS Code, open the **baselink** project folder and choose **Terminal → New Terminal**.
2. Run the commands below from the folder containing `package.json`. Use `npm.cmd` and `npx.cmd` in PowerShell if Windows blocks the corresponding PowerShell scripts. Internet access is needed for installation.

```powershell
node --version
npm --version
npm install
npm run dev
```

3. Wait for the server to be ready. Open [localhost:3000](http://localhost:3000) using that exact host. Stop the app with Ctrl+C. No hosting, domain, Docker, local database server or separate backend is needed.

A fresh checkout defaults to **local demo**. The launcher generates the Prisma client, applies local SQLite migrations, seeds the database once and starts Next.js on loopback using Turbopack. A minute timer runs deadline checks. The first visit to a page can take longer while Next.js compiles it; later visits should be faster. Development mode is not a production performance benchmark; use the optimized build steps under Verification to review production loading speed. No production data, provider keys or real transactions are needed.

The root HTML, CSS, JavaScript and associated assets preserve the earlier standalone work. The app entry point is `src/app`. Opening `index.html` or running Live Server will open the historical prototype. Never serve the repository root or expose `.local` through a static server.

## Sign in and review

Use [Client Login](http://localhost:3000/login) for every role. In VS Code, open **.local/accounts.json** after the first start. The table's **Password key** is the property name in that file, not the password itself: for the CEO account, use the value under `ceo`. In PowerShell, `(Get-Content -LiteralPath '.local\accounts.json' -Raw | ConvertFrom-Json).ceo` prints that value. This file, auth key, local uploads and local database are ignored by Git. Keep them private and never share the generated passwords. Use separate browser profiles to compare roles at the same time.

| Sign-in email | Password key | Starting point |
| --- | --- | --- |
| ceo@example.test | ceo | Alerts, approvals, settings and reports |
| rm@example.test | rm | Assigned clients, leads, projects and targets |
| rm2@example.test | rm2 | Second manager for assignment tests |
| staff@example.test | staff | Attendance, tasks and training |
| standard@example.test | standard | Lime House, unpaid project |
| premium@example.test | premium | Juniper Press, partial payment and Protect |
| partner@example.test | partner | Multiple brands and paid work |

- Submit an enquiry at [Start Here](http://localhost:3000/start), edit an answer before sending, then check **Leads** as a manager or CEO. Routing cycles through active relationship managers. A repeated number and answer set on the same UTC day is rejected. Office hours exclude weekends and configured holiday dates.
- In **CEO → Projects**, create a project for Lime House. Expand **Invoice & monthly Protect**, enter the price before VAT and set the due date. Add a source file using the upload form. Sign in as Standard, try **Files**, simulate the deposit in **Payments**, then pay the balance. Verify the invoice download and source file access. The actions change the local database. No money moves.
- Managers can set dates, milestones, tasks and next steps. Change progress after the deposit. Upload the same filename in the same category to add a version. Use **Clients** to schedule an appointment and the client **Profile** to change the time zone.
- Use **Team Hub** to clock in and out, complete a task, check goals and plan holiday work. Use **CEO → Clients → See as client** for an audited read-only inspection. Use **CEO → Approvals** to publish or withdraw a case study. Only approved text enters the public portfolio. Private uploads stay protected.
- Check **CEO → Settings** for office hours, pricing and configurable goals. **Team** controls commission thresholds and rates. Financial examples in the seed are fictional. Do not enter bank numbers or real client information.
- In **Cards**, issue a card for a test account. Copy the link immediately and open it in a separate profile. A Hub card requires its owner to sign in and complete the short-lived challenge. Revoke or replace it and confirm that the old link is rejected. The browser simulates tapping. No hardware is required.
- For MFA, go to **Profile → Set up two-factor authentication**, confirm the password, enter the key in an authenticator and keep the recovery codes private. Enrolment changes that local account. Avoid using your only CEO account for recovery experiments.
- Use [local testing](http://localhost:3000/dev) while signed in as CEO to see queued email and WhatsApp messages and evaluate deadlines up to 14 days ahead. A forgot-password request for another demo user puts its link in this private preview. Use the link in a separate browser profile. A password reset replaces the initial password and does not edit the original password file.
- Simulated dates **write lasting changes**. Re-evaluating at day zero does not roll back reminders or pauses. Use the isolated automated tests for repeatable experiments.

## Environment and data

No environment file is necessary for the demo. To customise settings, copy `.env.example` to `.env` once, keep secrets out of source control and restart. Use one environment file for both Prisma and Next.js. Avoid conflicting values in `.env.local` and your shell. Only public values belong in `NEXT_PUBLIC_*`.

```powershell
if (!(Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

| Setting | Local demo | Connected development |
| --- | --- | --- |
| APP_ENV | development | development |
| DEMO_MODE | true | false |
| NEXT_PUBLIC_APP_URL and BETTER_AUTH_URL | http://localhost:3000 | http://localhost:3000 |
| Data | .local/demo.db | Dedicated Neon development branch |
| Accounts | Seeded, optional MFA | Verified email and mandatory MFA |
| Storage | .local/files | Private R2 plus scanner |
| Notifications | Preview only | Preview by default, isolated recipients for authorised tests |
| Payments | Simulated | Disabled by default, approved test keys only |

Stop Next.js before switching modes, generating Prisma or running migrations. Windows can lock the database engine while it is in use. These commands allow manual setup in demo mode.

```powershell
npx prisma generate
npx prisma migrate dev
npm run db:seed
npm run dev
```

`npm run db:generate` and `npm run db:migrate` are the corresponding npm shortcuts. `npm run db:studio` opens Prisma Studio for the selected database. Treat Studio access as full access to private records. Never approve a destructive reset on a database you need. Seeding is idempotent and refuses connected databases.

The canonical schema lives at `prisma/schema.prisma`. The Prisma config derives the ignored demo schema with a SQLite datasource. The two migration histories in `prisma/migrations` and `prisma/demo/migrations` are separate. Review changes against both providers. Never copy a demo database to Neon.

### Connected development

Use isolated development credentials only. No external service was provisioned for this project.

1. Create or select a development branch following the [Prisma Neon guide](https://www.prisma.io/docs/guides/database/neon). Put the pooled TLS connection string in `DATABASE_URL` and the matching unpooled URL in `DIRECT_URL`. Set `DEMO_MODE=false`. Use an independent random secret of at least 32 characters for `BETTER_AUTH_SECRET`. Generate one with a password manager. Check the [Better Auth Prisma adapter](https://www.better-auth.com/docs/adapters/prisma) and [two-factor plugin](https://www.better-auth.com/docs/plugins/2fa) when changing the schema.
2. From a stopped application run `npx prisma generate` and `npx prisma migrate deploy` to apply the checked-in PostgreSQL migrations to the **development branch**. For schema authoring only, use `npx prisma migrate dev` on a disposable development database that permits a shadow database. Never seed this branch with the local sample accounts.
3. On an empty development database set `DEV_ADMIN_EMAIL` and `DEV_ADMIN_NAME` for an authorised test operator. Keep delivery disabled. Run `npm run admin:init` once, then remove these two variables. Start the app. Use **Forgot password** for that address. With delivery off, inspect the development Notification table privately in Studio for the reset link and any subsequent verification link. Sign in, verify email and enrol MFA. Invite an RM before creating clients. This initialiser refuses an existing user database and does not create a production administrator.
4. Supply the REST URL and token from a dedicated [Upstash Redis](https://upstash.com/docs/redis/sdks/ts/getstarted) database as `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Local demo rate limits are process-local. Configure the trusted source of client IPs before any hosted use.
5. Use a private [Cloudflare R2 bucket](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) with a bucket-scoped key. Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` and `R2_BUCKET_NAME`. Downloads require authorisation and use 60-second signed links. The server accepts up to 15 MiB and checks the file signature. Connected uploads and ZIP archives require an approved HTTPS malware scanner. Configure `FILE_SCAN_URL` and `FILE_SCAN_TOKEN`. The scanner receives the file by bearer-authenticated POST as octet-stream and must return JSON with `clean` true and `sha256` matching the lowercase hex digest. Missing or failed scans block storage. Use only trusted test files locally.
6. Run `npm run dev`. The connected launcher starts [Inngest Dev Server](https://www.inngest.com/docs/local-development) and Next.js together. Allow the CLI download on first run. Check the local Inngest UI at [localhost:8288](http://localhost:8288). The handler is `/api/inngest`. Deadline checks run every five minutes and dispatch runs each minute. In demo, set `RUN_INNGEST_DEV=true` for this workflow instead of the minute timer. For separate terminals use `$env:INNGEST_DEV='1'` before `npm run dev:web` and run `npm run dev:jobs` in the other terminal after migrations. Reserve `INNGEST_SIGNING_KEY` and `INNGEST_EVENT_KEY` for an approved connected environment.

### Provider boundaries

- **Payments** stay disabled. Only following client authorisation, set `PAYSTACK_ENABLED=true` with a Paystack **test** secret. Checkout initialisation is server-side. The public key slot is reserved. Signed events are accepted at `/api/payments/webhook` and the server independently checks the transaction before crediting it. In development use pending-payment reconciliation when localhost is unreachable by the provider. Compare the [verification procedure](https://paystack.com/docs/payments/verify-payments/) and [webhook contract](https://paystack.com/docs/payments/webhooks/) before provider testing. The code rejects live keys. Bank names are classification labels only. There is no live bank settlement.
- **Email and WhatsApp** default to `ENABLE_REAL_NOTIFICATIONS=false`. Review messages locally first. To conduct a separately authorised connected test, use a disposable test database, set controlled `TEST_RECIPIENT_EMAIL` and `TEST_RECIPIENT_PHONE`, and fill in `RESEND_API_KEY`, `EMAIL_FROM`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_GRAPH_VERSION` and `WHATSAPP_TEMPLATE`. The English template expects one text parameter. Check [Resend](https://resend.com/docs/send-with-nextjs) and [Meta Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/reference/messages). Enabling dispatch processes previously queued messages too. Use only synthetic accounts and operator-owned destinations. Never enable it for customer data during testing. Verification token and app secret slots are reserved for future inbound Meta events.
- **Monitoring** is opt-in. Configure `SENTRY_DSN` for the server and `NEXT_PUBLIC_SENTRY_DSN` for browser events in an isolated project. Review [Sentry's Next.js guidance](https://docs.sentry.io/platforms/javascript/guides/nextjs/), event scrubbing, CSP and retention before connecting. Leave unset for local testing.
- **Statistics** use the more recent supplied figures provisionally in development. Verify them and the Google destination before publication. Leave `STATS_VERIFIED=false` until approved.

## Verification

Use demo mode with the SQLite client generated. Run from the root. Playwright uses an isolated test database and loopback port 3100. Windows Chrome is detected in its standard location. Otherwise run `npx playwright install chromium` once or set `PW_CHANNEL` for an installed browser.

```powershell
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
npm run start
```

Stop the development server before building and starting. Open [localhost:3000](http://localhost:3000) to inspect the optimised public build. Production execution blocks local demo authentication, simulated transactions and the testing route. Return to `npm run dev` for the fictional dashboards. A connected build requires the corresponding generated Prisma client and development configuration. There is no deploy step.

The [PWA](https://nextjs.org/docs/app/guides/progressive-web-apps) registers its service worker in the optimised build. Use a fresh browser profile for the production preview. Visit once online, wait for the service worker, then test offline navigation and the browser's install option. The worker caches the fallback page, a font and an icon. It waits for earlier tabs to close before activating a new version. Dashboard data and responses from APIs are never added to its static cache.

## Code map

| Path | Responsibility |
| --- | --- |
| `src/app/(public)` | Public pages, work, resources, recovery and onboarding |
| `src/app/{client,staff,ceo}` | Guarded routes and navigation |
| `src/app/api`, `src/app/actions.ts` | HTTP handlers and authenticated mutations |
| `src/components` | Forms, navigation, galleries and dashboard sections |
| `src/features` | Leads, projects, billing, storage, cards and automation |
| `src/lib` | Sessions, access checks, database, rules, content and delivery |
| `prisma`, `scripts` | Schema, migrations, seed and local launchers |
| `public` | Public artwork, fonts, approved downloads and PWA assets |
| `tests` | Vitest and Playwright checks |

For framework setup see [Next.js installation](https://nextjs.org/docs/app/getting-started/installation). Keep the lockfile when sharing the project. The project npm configuration uses legacy peer resolution for the pinned toolchain. Run lint, type checks, tests and a fresh production build after upgrades.

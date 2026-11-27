# Deployment and operations

## Recommended pilot deployment: Render

The app uses SQLite for local development and the existing Render setup. SQLite needs a persistent disk and one long-running Node.js instance. For Vercel's serverless runtime, this project uses Neon PostgreSQL instead; Vercel does not convert or preserve the SQLite database automatically.

The app code can be deployed without charge, but this configuration is **not a free production deployment**: Render charges for the `starter` service and persistent disk. Check [Render's current pricing](https://render.com/pricing) before creating it. Firebase phone authentication is also **not a free production SMS alternative**: Firebase's published pricing says phone-auth SMS is billed per message. Firebase test phone numbers are for testing, not for verifying real customers.

### Publish steps

1. Put the `transhanuman` project contents in a private GitHub repository. Do not include `.env`, `data/`, SQLite files, database backups, or real customer information.
2. Create and verify a Twilio Verify service that can send to the countries where your users live. Confirm sender/traffic rules and any Indian DLT or template requirements with the provider before inviting users.
3. In Render, create a **Blueprint** from that repository and select `render.yaml`. Review the service and disk costs before confirming; the disk is necessary to preserve SQLite data between restarts and deploys.
4. Enter these secret values when prompted: `ADMIN_PHONE` (the real owner's 10-digit phone), `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_VERIFY_SERVICE_SID`. Keep these values in Render's environment settings, not in Git or chat.
5. Deploy and wait for the `/api/health` check to pass. Open the generated HTTPS URL, request a real OTP to the owner's phone, sign in, and verify that the owner can approve accounts and view bookings.
6. Only after owner sign-in and restore/backup procedures are tested, invite a small pilot group. Keep the Render project, GitHub repository, Twilio account and billing under the business owner's control.

This Blueprint intentionally uses one application instance; SQLite in this app is not configured for multi-instance writes. Do not remove the persistent disk or use the free ephemeral filesystem for operational data. A custom domain and optional WhatsApp delivery are not required for the initial pilot.

## Vercel deployment with Neon PostgreSQL

1. Create a Neon PostgreSQL project and keep its pooled connection string private. Do not commit it to GitHub or include it in screenshots or support messages.
2. Import the repository into Vercel and use the repository root as the **Root Directory**; it contains `package.json`, `api/`, and `public/`.
3. In Vercel project settings, add `DATABASE_URL` with the Neon pooled connection string, `NODE_ENV=production`, and the real owner phone in `ADMIN_PHONE`. Add the three Twilio Verify credentials for real phone OTP; without them, production OTP requests deliberately return an unavailable error. Add WhatsApp secrets only if that feature is being configured.
4. Deploy. The `api/[...path].mjs` function handles the existing `/api/...` endpoints, while Vercel serves the app from `public/`. Check `/api/health`; it should report `"database":"postgresql"`. Then test owner sign-in and the main pickup workflow before inviting users.
5. If existing data is in SQLite, stop the application so the source is not changing, make a verified backup, then run the migration once from the project directory with `DATABASE_PATH` set to the source file and `DATABASE_URL` set to the Neon connection string:

   ```powershell
   npm.cmd run migrate:postgres -- --confirm
   ```

   The command requires `--confirm`, does not delete or modify the SQLite source, and leaves conflicting PostgreSQL rows unchanged. Review its row counts and verify the migrated data in the app before switching users over. Keep the backup until the migration is verified. Do not run this as part of a Vercel build or deploy.

Vercel requires a PostgreSQL connection string at runtime and intentionally refuses to start there without one; it will not silently fall back to an ephemeral SQLite file. Local development and the Render Blueprint continue to use SQLite when `DATABASE_URL` is blank. The live Neon/Vercel setup and production migration must be tested using credentials managed by the project owner.

### Temporary customer demo without Twilio

For a public, sample-data-only demonstration before Twilio is configured:

1. Create a **separate, empty Neon project/database** for the demo. Do not reuse the operational database or migrate real customer records into it.
2. Set `DEMO_MODE=true` and `DEMO_DATABASE_URL` to that demo database in Vercel. Do not set `DEMO_DATABASE_URL` to the same connection string as the operational database.
3. The app seeds the sample accounts and their fixed six-digit access codes on first start. Share [DEMO_ACCESS.md](./DEMO_ACCESS.md) with the testers. No SMS is sent, and public registration is disabled.
4. Treat the demo database as disposable: the shared owner code grants management access, so anyone with the demo URL and access sheet can change its sample records. Never store real customer or operational information there.
5. To transition to real use later, configure a separate operational `DATABASE_URL`, disable demo mode, set the real `ADMIN_PHONE`, and configure Twilio Verify. Do not promote the demo database or its shared credentials to production.

## Production prerequisites

- Node.js 22.5+ (Node 24 LTS recommended).
- Either a persistent writable disk for SQLite or a Neon PostgreSQL connection string for Vercel.
- A real owner phone in `ADMIN_PHONE`.
- Twilio Verify credentials for phone OTP. Production deliberately returns an explicit service error until this is configured.
- An HTTPS reverse proxy or hosting platform providing TLS. The application sets `Secure` session cookies in production.
- Optional Meta WhatsApp Cloud API credentials, approved templates and a public HTTPS webhook.

## Start

```powershell
$env:NODE_ENV = 'production'
$env:HOST = '127.0.0.1'
$env:PORT = '3000'
$env:DATABASE_PATH = 'D:\hanumann-data\hanumann.sqlite'
node server/index.mjs
```

Use the platform's secret manager instead of committing `.env`. Do not expose port 3000 directly to the internet; terminate HTTPS at the trusted reverse proxy and allow access to the app only through that proxy. Set a persistent volume for `DATABASE_PATH` and arrange encrypted, tested backups. The SQLite pilot expects one running application instance.

## SMS OTP

Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, and `ADMIN_PHONE`. Indian 10-digit numbers are sent to Twilio as `+91` numbers; international numbers can include their country code. Verify the Twilio account and message delivery rules for the operating region before rollout.

There is no reliable unlimited free SMS OTP service for real phone numbers. Firebase Phone Auth charges per SMS; its fictional/test phone numbers only help test an integration and do not deliver codes to users. The built-in development OTP is also only for local testing and must never be treated as production verification. If SMS costs are not acceptable, a different login method (for example email OTP) would require a deliberate product and code change; it would no longer verify ownership of a phone number.

## Official WhatsApp setup

1. Use a company-owned Meta Business account and WhatsApp Business phone number.
2. Add `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, and the correct `WHATSAPP_API_VERSION`.
3. Create and approve the booking, on-the-way, picked-up and godown-received templates. Each body template must accept three text parameters: booking ID, customer/firm name and box count.
4. Set the template names and `WHATSAPP_TEMPLATE_LANGUAGE`. For inbound bookings also set `WHATSAPP_APP_SECRET` and a private `WHATSAPP_VERIFY_TOKEN`.
5. Register `https://<your-domain>/api/webhooks/whatsapp` in Meta and subscribe to message events. The endpoint validates Meta signatures, deduplicates message IDs and accepts only `PICKUP` or `PICKUP <boxes>` from an approved customer phone.
6. Test delivery and webhook retries with a company-owned test number before customer rollout.

Do not use unofficial WhatsApp bulk senders. A booking is committed independently of external message delivery; failed/not-configured messages are visible in the owner message log.

## Backup and ownership

Keep the database, secrets, Meta/Twilio accounts, domain and deployment under HANUMANN company ownership. Back up SQLite using a SQLite-aware method (the database uses WAL mode), or use Neon backups for PostgreSQL; keep backups off-host and test restore before launch. Restrict server logs and database access because they contain operational/customer data. Maintain an operator runbook for approval, reassignment, missed pickups, provider outages and restore.

The initial owner is seeded only if the database has no owner. Set the correct owner phone before first launch; changing `ADMIN_PHONE` later does not rewrite an existing account.

# HANUMAN-TRANSPORTATION

Hanuman Parcel Service is a server-backed pickup-operations application for the Anantapur pilot described in the attached blueprint. It replaces the prototype's browser-local accounts and bookings with a shared database, phone-OTP authentication, role checks and an English/Telugu responsive interface. Local development and the existing Render deployment use SQLite; Vercel deployments use Neon PostgreSQL.

## Run locally

Requirements: Node.js 22.5 or newer (`node:sqlite` is used; Node 24 LTS is recommended).

```powershell
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Open `http://127.0.0.1:3000`. The initial local owner phone is `9999999999`; request a sign-in code and the development OTP will be shown on the page and in the server log. This development-only code is not an SMS delivery.

## Guided demo

To try the customer → supervisor → auto driver flow without changing your normal application database, run:

```powershell
npm.cmd run demo
```

Open one of the printed Wi-Fi URLs on your phone. The laptop and phone must be connected to the same Wi-Fi, and the laptop must stay on with the demo running. If Windows Firewall prompts, allow Node.js on private networks only. The demo creates an isolated temporary database, sample customer/supervisor/driver accounts, a three-box customer booking, and an assignment by the supervisor. Sign in with the printed role phone numbers; local development OTPs appear in the sign-in page. As the driver, accept the pickup and update its status; refresh the other views to see the shared status. Press `Ctrl+C` to stop the server and remove the temporary demo database. The regular `data/hanumann.sqlite` is not used or modified. The Wi-Fi URL is only for a trusted local network; it is not a public internet deployment.

To run a non-interactive check of the same role views and acceptance/status update:

```powershell
npm.cmd run demo -- --check
```

## Public customer demo (without Twilio)

For a temporary Vercel demo, set `DEMO_MODE=true` and configure `DEMO_DATABASE_URL` with a **separate, empty Neon database**. The app creates the sample accounts automatically; no SMS provider is needed. The sign-in screen accepts the six-digit demo codes in [DEMO_ACCESS.md](./DEMO_ACCESS.md), and new registrations are disabled.

These shared codes are intentionally public and the owner demo account has management access. Anyone with the demo link and access sheet can use them, so use only synthetic data and never connect the demo to the operational `DATABASE_URL`. Demo startup refuses databases containing accounts that are not in its sample roster. Leave `DEMO_MODE=false` for local development and real customer use.

## First use

1. Sign in as the initial owner using the local development phone/code above.
2. Register the branch team and business customers from the sign-in screen; phone verification is required for every account.
3. Use **Approvals** to approve each registration.
4. Create routes and assign primary/backup pickup staff. Assign customers to routes/staff.
5. Register a pickup as a customer or from the booking desk. The owner/supervisor can assign or reassign a pickup.
6. A driver or pickup worker accepts the pickup, marks **On the way**, then records the actual box count. Godown staff confirms received boxes and must explain a mismatch.
7. Review exceptions, late pickups, regular-customer follow-ups, daily/monthly customer activity reports and message-delivery logs. Filter reports by shop/customer name and download customer summaries or pickup details as CSV for Excel or Google Sheets.

The local owner number is seeded only when the database has no owner. Change `ADMIN_PHONE` in `.env` before the first production start. Do not use the development number in a deployed system.

## Included workflows

- **Accounts and access:** customer, driver/auto driver, pickup worker, booking staff, godown staff, supervisor and owner. New accounts are phone-verified and pending until approved. Owners and supervisors have distinct, server-enforced permissions.
- **Pickup lifecycle:** `NEW → ASSIGNED → ACCEPTED → ON THE WAY → PICKED UP → GODOWN RECEIVED`; customer cancellation and reason-required missed/issue outcomes are tracked separately.
- **Operations:** route master, primary/backup staff assignment, customer master, urgent pickups, Maps links, pickup/godown box counts and a per-booking activity trail.
- **Control:** deadline warning/late state, owner exception-only view, regular-customer follow-up list after three days, daily/monthly summaries and missed-freight/complaint/corrective-action fields.
- **Languages:** English and Telugu UI, persisted as a non-sensitive browser preference.
- **Messaging:** Twilio Verify for real production SMS OTP; optional official Meta WhatsApp Cloud API templates and a signed, deduplicated inbound webhook (`PICKUP 4`). Failed/not-configured delivery is recorded and never presented as delivered.

## Configuration

Copy `.env.example` to `.env`. For production:

- Follow [DEPLOYMENT.md](./DEPLOYMENT.md) for Render (persistent-disk SQLite) or Vercel (Neon PostgreSQL) publishing instructions.
- Set `NODE_ENV=production`, `ADMIN_PHONE`, and Twilio Verify credentials (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`). Without a provider, OTP requests intentionally fail in production. Set `DATABASE_URL` for Neon; leave it blank to use SQLite.
- For a Twilio-free Vercel customer demo only, set `DEMO_MODE=true` and a dedicated `DEMO_DATABASE_URL`; do not use the operational database. See [DEMO_ACCESS.md](./DEMO_ACCESS.md).
- Run behind HTTPS. Production session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure`.
- Optional WhatsApp outbound needs a Meta phone-number ID, access token, and approved templates. Configure the booking/on-the-way/picked-up/godown template names and language. Each template must accept the three body values booking ID, customer/firm name and boxes.
- Optional inbound WhatsApp needs the Meta app secret and webhook verify token. Configure the public HTTPS callback as `/api/webhooks/whatsapp` and subscribe to `messages`. Inbound booking messages must be `PICKUP` or `PICKUP <boxes>` from an approved customer.

Keep `.env` and database credentials private, back up production data, and provide access only to the company. SQLite needs a persistent disk and one application instance; Vercel uses Neon instead of its ephemeral filesystem.

## API and verification

The app and JSON API share one origin. `/api/health` reports the active database, OTP and WhatsApp configuration (not credentials). Role-protected endpoints cover dashboard, pickups/actions, approvals, customers, routes, notifications and reports.

```powershell
npm.cmd test
```

The integration test creates an isolated database and exercises OTP registration/login, approval, role restrictions, assignment, pickup and godown status, mismatch validation and reporting.

## Prototype files

`public/` is the current application. The former browser-only demo is retained in `prototype/` with its old `js/` and `css/` files for reference only; it is not served by this server and must not be used as the production app. Older prototype-specific notes in the other historical project documents may describe localStorage or demo credentials and are superseded by this README.

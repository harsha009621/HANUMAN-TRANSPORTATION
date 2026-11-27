# Verification

## Automated integration test

From `transhanuman/`:

```powershell
npm.cmd test
```

The Node test runner starts a temporary server/database and verifies:

- Development OTP login and verified-but-pending account creation.
- Owner approval, session creation and role-denied admin access.
- Customer booking, route/staff assignment and driver acceptance.
- On-the-way, picked-up box count and godown receipt.
- Required explanation when received and picked-up box counts differ.
- Daily/monthly report totals, completed-versus-pending counts, late pickup calculations and valid date/month checks.
- Customer/shop activity summaries, name filtering, zero-booking regular customers and box totals.
- Monthly on-time rate and report data returned for spreadsheet downloads.

## Manual browser check

1. Copy `.env.example` to `.env`, start with `npm.cmd run dev`, and visit `http://127.0.0.1:3000`.
2. Sign in as `9999999999` and use the local code shown on screen. Switch English/Telugu and resize to a phone viewport.
3. Register a customer, driver, booking staff and godown staff with test numbers; approve them from **Approvals** as owner.
4. Set up a route and assign the customer and staff. Create a booking, accept it as its driver, mark it on the way, record pickup, and receive it at the godown.
5. Try a mismatched count with and without a note, a missed pickup without a reason, another user's booking, and an admin endpoint as a driver. The server should reject invalid transitions/permissions.
6. Review daily and monthly reports, filter by shop name, and download customer and pickup CSV files. Without Twilio/Meta credentials the app must report that external delivery is not configured.

## Before launch

Configure production SMS/HTTPS and, if required, the official WhatsApp Cloud API. Test with company-owned phone numbers, validate Meta-approved templates and webhook signatures, review access with each role, and test backup restoration. Local development OTP is not production authentication delivery.

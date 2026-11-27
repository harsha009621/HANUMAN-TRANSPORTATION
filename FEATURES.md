# Application features

The current app is the Node.js/SQLite application under `server/` and `public/`; this list replaces the old browser-localStorage prototype feature notes.

## Accounts and roles

- Phone OTP login for all accounts; development OTP is local-only, production OTP requires Twilio Verify.
- Phone-verified signup with owner approval for customers, drivers, pickup workers, booking staff, godown staff and supervisors.
- Server-side session cookies, passwordless account access, route-level role checks, customer/staff record scoping and audit events.
- Owner/supervisor administration for account requests, route masters, team assignments and customer route/primary/backup staff.

## Pickup work

- Customer self-booking and office booking entry with generated Anantapur booking IDs.
- Customer, area, landmark, route, assigned staff, box count, estimated weight, destination, urgency, promised time and remarks.
- Atomic driver acceptance and one active in-progress pickup per driver/worker.
- Accept, on-the-way, picked-up (actual boxes), godown receipt (received boxes) and validated mismatch handling.
- Customer cancellation and reason-required missed/issue statuses; lost-freight estimate, complaint, responsible staff and corrective action are recorded.
- Customer/staff-scoped lists, pickup event timeline, map links and notification delivery records.

## Control and reports

- Due-soon/late pickup visibility and owner attention focused on late and exception bookings.
- Daily/monthly totals, completion, pending/late/missed counts, on-time rate and staff pickup totals.
- Customer/shop activity in daily and monthly reports, including regular-customer booking activity and requested, picked-up and godown-received box totals.
- Shop/customer-name report filtering and separate CSV downloads for customer summaries and pickup-level details; CSV files open in spreadsheet apps such as Google Sheets.
- Three-day regular-customer follow-up list and quick rebooking action.
- English/Telugu interface and responsive layouts for small phones.

## Integration boundary

- Real SMS OTP uses the configured Twilio Verify service; no SMS provider credentials are included in this repository.
- Optional official WhatsApp Cloud API sends approved templates and accepts signed inbound `PICKUP` requests. Without Meta credentials/template approvals, bookings still work and the UI/log clearly says WhatsApp is not configured or delivery failed.

# Customer demo access

These accounts are for the public customer demo only. Enter the phone number, request the code, then enter the listed six-digit code in the existing code field. Demo codes do not arrive by SMS.

| Role | Name | Phone number | Demo code | Sample details |
|---|---|---:|---:|---|
| Owner | Ramanjaneyulu | `9999999999` | `111111` | Demo management access |
| Customer | Madhusudhan | `8888888881` | `222222` | Madhusudhan Agencies; Adi Murthy Nagar; opposite Little Flower School |
| Customer | Srinivas | `8888888882` | `333333` | Sri Lakshmi Traders; Tadipatri Road; near RTC Bus Stand |
| Supervisor | Ramesh | `4444444444` | `444444` | Demo supervisor |
| Auto driver | Raju | `7777777701` | `555555` | Demo staff code |
| Auto driver | Suresh | `7777777702` | `555555` | Demo staff code |
| Auto driver | Babu | `7777777703` | `555555` | Demo staff code |
| Pickup worker | Anil | `6666666601` | `555555` | Demo staff code |
| Pickup worker | Kiran | `6666666602` | `555555` | Demo staff code |
| Godown staff | Murali | `5555555501` | `555555` | Demo staff code |
| Godown staff | Prasad | `5555555502` | `555555` | Demo staff code |

## Important

- These are shared demo credentials, not secure production passwords. Anyone with them can sign in as the corresponding role.
- The owner account can manage the demo records. Keep only synthetic/sample information in the demo database.
- Enable demo mode only with a separate, empty Neon database using `DEMO_MODE=true` and `DEMO_DATABASE_URL`. Never connect it to the operational database.
- Registration is disabled in demo mode. Use only the accounts listed above.

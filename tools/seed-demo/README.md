# Demo data

Populates a **test** database with realistic records so the dashboard and its period filters have something to show.

1. Start the back-end normally, then run:
   `EYA_EMAIL=you@example.com EYA_PASSWORD='your-password' node seed-demo.mjs`
   (another server: add `EYA_API=https://.../api/v1`)
2. Run `backdate-demo.sql` on the same database (`psql`, or the Supabase/Neon SQL editor).
3. Reload the dashboard, then try the 7-day, 30-day, 3-month, 6-month and 12-month filters.

Creates: 6 clients (`*@eyafacture.test`), 8 quotes, 18 invoices, 15 payments. The records are in French, like the app UI.
To remove everything: delete the 6 demo clients and their documents from the app (or reset the test database).

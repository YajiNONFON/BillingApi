-- Spreads the demo data over time (PostgreSQL).
-- Run it AFTER seed-demo.mjs. It ONLY touches rows whose subject contains "[DEMO J-n]"
-- (n = days ago), then strips that marker from the subject. Re-running it afterwards has no effect.
BEGIN;

-- 1) Payments: creation date follows the payment date
UPDATE payments p
SET created_at = p.paid_at
FROM invoices i
WHERE p.invoice_id = i.id AND i.subject ~ '\[DEMO J-\d+\]';

-- 2) Quotes: creation date = n days ago; valid for 30 days (15 days for an expired quote)
UPDATE quotes q
SET created_at  = now() - make_interval(days => (substring(q.subject from '\[DEMO J-(\d+)\]'))::int),
    valid_until = now() - make_interval(days => (substring(q.subject from '\[DEMO J-(\d+)\]'))::int)
                  + CASE WHEN q.status = 'EXPIRED' THEN interval '15 days' ELSE interval '30 days' END,
    subject     = btrim(regexp_replace(q.subject, '\s*\[DEMO J-\d+\]\s*', ' '))
WHERE q.subject ~ '\[DEMO J-\d+\]';

-- 3) Invoices: issue date = n days ago; due in 30 days (10 days if overdue); settlement date = last payment
UPDATE invoices i
SET issue_date = now() - make_interval(days => (substring(i.subject from '\[DEMO J-(\d+)\]'))::int),
    created_at = now() - make_interval(days => (substring(i.subject from '\[DEMO J-(\d+)\]'))::int),
    due_date   = now() - make_interval(days => (substring(i.subject from '\[DEMO J-(\d+)\]'))::int)
                 + CASE WHEN i.status = 'OVERDUE' THEN interval '10 days' ELSE interval '30 days' END,
    paid_at    = CASE WHEN i.status = 'PAID'
                      THEN (SELECT max(p.paid_at) FROM payments p WHERE p.invoice_id = i.id)
                      ELSE i.paid_at END,
    subject    = btrim(regexp_replace(i.subject, '\s*\[DEMO J-\d+\]\s*', ' '))
WHERE i.subject ~ '\[DEMO J-\d+\]';

COMMIT;

-- Quick check (optional):
-- SELECT status, count(*), min(issue_date)::date, max(issue_date)::date FROM invoices GROUP BY status;

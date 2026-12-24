# Vizo Tech QR ordering demo

Next.js demo: guests order from a table QR code, and the kitchen, waiter, cashier, owner and manager screens update live.

## Settings

Set these in `.env.local` on a computer, or in the Vercel project settings. Never commit them.

- `ADMIN_PASSWORD`: password for `/admin`
- `DATABASE_URL`: Postgres connection link (Supabase transaction pooler, port 6543). Without it, a local database in `.data` is used.

Run `supabase.sql` once in the Supabase SQL editor.

## Run

    npm install
    npm run dev

Then open http://localhost:3200

type Run = (text: string, params?: unknown[]) => Promise<unknown[]>;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS demos (
  key text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  config jsonb NOT NULL,
  until timestamptz,
  hidden int[] NOT NULL DEFAULT '{}',
  calls int[] NOT NULL DEFAULT '{}',
  seq int NOT NULL DEFAULT 1040,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS demo_orders (
  id text PRIMARY KEY,
  demo_key text NOT NULL REFERENCES demos(key) ON DELETE CASCADE,
  number int NOT NULL,
  table_no int NOT NULL,
  items jsonb NOT NULL,
  total int NOT NULL,
  stage int NOT NULL DEFAULT 0,
  paid text NOT NULL DEFAULT '',
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS demo_orders_demo ON demo_orders (demo_key, number);
`;

async function connect(): Promise<Run> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { Pool } = await import("pg");
    const address = new URL(url);
    const supabase = /\.supabase\.(com|co)$/.test(address.hostname);
    // Supabase signs its own certificate, so the connection is encrypted but the certificate is not checked.
    if (supabase) address.searchParams.delete("sslmode");
    const pool = new Pool({
      connectionString: address.href,
      max: 3,
      connectionTimeoutMillis: 10000,
      ...(supabase && { ssl: { rejectUnauthorized: false } }),
    });
    pool.on("error", (e) =>
      console.error("Database connection dropped:", e.message),
    );
    // One multi-statement query is one transaction, so the lock covers all of it.
    await pool.query(`SELECT pg_advisory_xact_lock(74110);${SCHEMA}`);
    return async (text, params) =>
      (await pool.query(text, params as unknown[])).rows;
  }
  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL is not set. Add a Postgres database to this Vercel project.",
    );
  }
  const { mkdirSync } = await import("node:fs");
  mkdirSync(".data", { recursive: true });
  const { PGlite } = await import("@electric-sql/pglite");
  const db = await PGlite.create(".data/pg");
  await db.exec(SCHEMA);
  return async (text, params) =>
    (await db.query(text, params as unknown[])).rows;
}

const store = globalThis as unknown as { __db?: Promise<Run> };

export async function sql<T>(text: string, params?: unknown[]): Promise<T[]> {
  store.__db ??= connect().catch((e) => {
    store.__db = undefined;
    throw e;
  });
  return (await (
    await store.__db
  )(text, params)) as T[];
}

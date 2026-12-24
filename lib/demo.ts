import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { BASE, type Config, type Item, type Live, type Ticket } from "./types";

export type Demo = {
  key: string;
  slug: string;
  config: Config;
  until: string | null;
  hidden: number[];
  calls: number[];
};
export const SAMPLE = "sample";
const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/;

async function insertOrder(
  d: Demo,
  id: string,
  table: number,
  qty: number[],
  stage = 0,
  paid = "",
) {
  const items: Item[] = d.config.names
    .map((name, i) => ({ name, price: d.config.prices[i], qty: qty[i] }))
    .filter((i) => i.qty > 0);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const [{ seq }] = await sql<{ seq: number }>(
    `UPDATE demos SET seq = seq + 1 WHERE key=$1 RETURNING seq`,
    [d.key],
  );
  await sql(
    `INSERT INTO demo_orders (id, demo_key, number, table_no, items, total, stage, paid, paid_at)
     VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8::text, CASE WHEN $8::text = '' THEN NULL ELSE now() - interval '1 day' END)
     ON CONFLICT (id) DO NOTHING`,
    [id, d.key, seq, table, JSON.stringify(items), total, stage, paid],
  );
}

/** Two example orders, so the owner and kitchen screens are never empty. */
export async function reset(d: Demo) {
  await sql(`DELETE FROM demo_orders WHERE demo_key=$1`, [d.key]);
  await sql(`UPDATE demos SET hidden='{}', calls='{}', seq=1040 WHERE key=$1`, [
    d.key,
  ]);
  await insertOrder(
    d,
    randomUUID(),
    Math.min(2, d.config.tables),
    [0, 1, 0, 0, 2, 0],
    3,
    "Card",
  );
  await insertOrder(
    d,
    randomUUID(),
    Math.min(4, d.config.tables),
    [1, 0, 0, 0, 1, 0],
    1,
  );
}

/** Finds a demo by its private key (staff) or its public slug (guest QR). */
export async function find(
  by: "key" | "slug",
  value: string,
): Promise<Demo | null> {
  const query = `SELECT * FROM demos WHERE ${by === "key" ? "key" : "slug"}=$1 AND (until IS NULL OR until > now())`;
  const [d] = await sql<Demo>(query, [value]);
  if (d || value !== SAMPLE) return d ?? null;
  const made = await sql<Demo>(
    `INSERT INTO demos (key, slug, config) VALUES ($1,$1,$2::jsonb) ON CONFLICT DO NOTHING RETURNING *`,
    [SAMPLE, JSON.stringify(BASE)],
  );
  if (made[0]) await reset(made[0]);
  return (await sql<Demo>(query, [value]))[0] ?? null;
}

/** What a screen shows. With a table number it holds only that table's current orders. */
export async function live(key: string, table?: number): Promise<Live> {
  const [d] = await sql<Demo>(`SELECT * FROM demos WHERE key=$1`, [key]);
  const orders = await sql<Ticket>(
    `SELECT id, number, table_no AS "table", items, total, stage, paid FROM demo_orders
     WHERE demo_key=$1 AND ($2::int IS NULL OR (table_no=$2::int AND (paid='' OR paid_at > now() - interval '30 minutes')))
     ORDER BY number DESC LIMIT 300`,
    [key, table ?? null],
  );
  const { onetime, monthly, fee, pos, ...menu } = d.config;
  return {
    slug: d.slug,
    // Offer details stay on the offer page; the menu and staff screens never receive them.
    cfg: { ...menu, onetime: "", monthly: "", fee: 0, pos: "" },
    orders,
    hidden: d.hidden,
    calls: table ? d.calls.filter((t) => t === table) : d.calls,
  };
}

export async function place(
  d: Demo,
  table: number,
  id: unknown,
  qty: unknown,
): Promise<string | null> {
  if (
    typeof id !== "string" ||
    !UUID.test(id) ||
    !Array.isArray(qty) ||
    qty.length !== d.config.names.length ||
    !qty.every((n) => Number.isInteger(n) && n >= 0 && n <= 50) ||
    !qty.some((n) => n > 0)
  )
    return "Order not understood. Please try again.";
  const [known] = await sql(`SELECT id FROM demo_orders WHERE id=$1`, [id]);
  if (known) return null; // a retry of an order that already arrived
  if (qty.some((n, i) => n > 0 && d.hidden.includes(i)))
    return "A dish in your order just sold out. Please check your order.";
  await insertOrder(d, id, table, qty);
  return null;
}

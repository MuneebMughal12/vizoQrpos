"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import {
  endSession,
  passwordOk,
  requireAdmin,
  startSession,
} from "../../lib/auth";
import { sql } from "../../lib/db";
import { reset, type Demo } from "../../lib/demo";
import { BASE, type Config } from "../../lib/types";

const text = (f: FormData, k: string, max: number) =>
  String(f.get(k) ?? "")
    .trim()
    .slice(0, max);
const num = (
  v: FormDataEntryValue | null,
  min: number,
  max: number,
  fallback: number,
) => {
  const n = Math.round(Number(v));
  return v && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export async function login(_: string, f: FormData) {
  if (!process.env.ADMIN_PASSWORD)
    return "Configure ADMIN_PASSWORD in the server environment.";
  if (!passwordOk(String(f.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 800));
    return "Incorrect password.";
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function saveDemo(key: string, f: FormData) {
  await requireAdmin();
  const color = text(f, "color", 7);
  const names = f.getAll("dish").map((n) => String(n).trim().slice(0, 32));
  const prices = f.getAll("price").map((p) => num(p, 1, 999999, 1));
  const config: Config = {
    name: text(f, "name", 48) || BASE.name,
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : BASE.color,
    names: BASE.names.map((n, i) => names[i] || n),
    prices: BASE.prices.map((p, i) => prices[i] ?? p),
    tables: num(f.get("tables"), 1, 60, 12),
    pos: text(f, "pos", 40),
  };
  const days = num(f.get("days"), 1, 90, 7);
  if (key) {
    await sql(
      `UPDATE demos SET config=$1::jsonb, until=now() + $2::int * interval '1 day' WHERE key=$3`,
      [JSON.stringify(config), days, key],
    );
  } else {
    const slug =
      config.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32) || "menu";
    const [d] = await sql<Demo>(
      `INSERT INTO demos (key, slug, config, until) VALUES ($1,$2,$3::jsonb, now() + $4::int * interval '1 day') RETURNING *`,
      [
        // The name makes the link friendly, the random part keeps it private.
        `${slug}-${randomBytes(12).toString("hex")}`,
        `${slug}-${randomBytes(2).toString("hex")}`,
        JSON.stringify(config),
        days,
      ],
    );
    await reset(d);
    redirect(`/admin?made=${d.key}`);
  }
  redirect("/admin");
}

export async function deleteDemo(key: string) {
  await requireAdmin();
  await sql(`DELETE FROM demos WHERE key=$1`, [key]);
  redirect("/admin");
}

import { sql } from "../../../../../lib/db";
import { find, live, place } from "../../../../../lib/demo";

type Ctx = { params: Promise<{ slug: string; table: string }> };
async function open({ params }: Ctx) {
  const { slug, table } = await params;
  const d = await find("slug", slug);
  return d && /^[1-9]\d?$/.test(table) && +table <= d.config.tables
    ? { d, table: +table }
    : null;
}
const gone = () =>
  Response.json(
    { error: "This table link is no longer active." },
    { status: 404 },
  );

export async function GET(_: Request, ctx: Ctx) {
  const o = await open(ctx);
  return o ? Response.json(await live(o.d.key, o.table)) : gone();
}

export async function POST(req: Request, ctx: Ctx) {
  const o = await open(ctx);
  if (!o) return gone();
  const b = await req.json().catch(() => null);
  if (b?.type === "order") {
    const error = await place(o.d, o.table, b.id, b.items);
    if (error) return Response.json({ error }, { status: 409 });
  } else if (b?.type === "call") {
    await sql(
      `UPDATE demos SET calls=array_append(array_remove(calls,$1::int),$1::int) WHERE key=$2`,
      [o.table, o.d.key],
    );
  } else {
    return Response.json({ error: "Request not understood." }, { status: 400 });
  }
  return Response.json(await live(o.d.key, o.table));
}

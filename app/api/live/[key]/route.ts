import { sql } from "../../../../lib/db";
import { find, live, reset } from "../../../../lib/demo";

type Ctx = { params: Promise<{ key: string }> };
const gone = () =>
  Response.json(
    { error: "This demo has expired or was removed." },
    { status: 404 },
  );

export async function GET(_: Request, { params }: Ctx) {
  const d = await find("key", (await params).key);
  return d ? Response.json(await live(d.key)) : gone();
}

export async function POST(req: Request, { params }: Ctx) {
  const d = await find("key", (await params).key);
  if (!d) return gone();
  const b = await req.json().catch(() => null);
  const k = d.key;
  if (
    b?.type === "stage" &&
    typeof b.id === "string" &&
    [1, 2, 3].includes(b.stage)
  ) {
    await sql(
      `UPDATE demo_orders SET stage=$1 WHERE id=$2 AND demo_key=$3 AND stage < $1`,
      [b.stage, b.id, k],
    );
  } else if (
    b?.type === "pay" &&
    typeof b.id === "string" &&
    ["Cash", "Card"].includes(b.method)
  ) {
    // Only an unpaid bill can be paid, so a double click never counts twice.
    await sql(
      `UPDATE demo_orders SET paid=$1, paid_at=now() WHERE id=$2 AND demo_key=$3 AND paid=''`,
      [b.method, b.id, k],
    );
  } else if (b?.type === "resolve" && Number.isInteger(b.table)) {
    await sql(
      `UPDATE demos SET calls=array_remove(calls,$1::int) WHERE key=$2`,
      [b.table, k],
    );
  } else if (
    b?.type === "hide" &&
    Number.isInteger(b.dish) &&
    b.dish >= 0 &&
    b.dish < d.config.names.length
  ) {
    await sql(
      `UPDATE demos SET hidden=${b.hidden ? "array_append(array_remove(hidden,$1::int),$1::int)" : "array_remove(hidden,$1::int)"} WHERE key=$2`,
      [b.dish, k],
    );
  } else if (b?.type === "reset") {
    await reset(d);
  } else {
    return Response.json({ error: "Request not understood." }, { status: 400 });
  }
  return Response.json(await live(k));
}

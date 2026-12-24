import { deleteDemo, logout, saveDemo } from "./actions";
import { CopyLink, Delete, Login, Submit } from "../../components/admin-ui";
import { Brand } from "../../components/brand";
import { isAdmin } from "../../lib/auth";
import { sql } from "../../lib/db";
import { SAMPLE, type Demo } from "../../lib/demo";
import { origin } from "../../lib/origin";
import { BASE, COMPANY } from "../../lib/types";

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; made?: string }>;
}) {
  if (!process.env.ADMIN_PASSWORD || !(await isAdmin()))
    return (
      <Shell>
        <h2>Super Admin</h2>
        <Login />
      </Shell>
    );
  const { edit, made } = await searchParams;
  const demos = await sql<Demo & { orders: number }>(
    `SELECT d.*, (SELECT count(*)::int FROM demo_orders o WHERE o.demo_key=d.key) AS orders FROM demos d WHERE key <> $1 ORDER BY created_at DESC`,
    [SAMPLE],
  );
  const { url } = await origin();
  const old = demos.find((d) => d.key === edit);
  const fresh = demos.find((d) => d.key === made);
  const c = old?.config ?? { ...BASE, name: "" };
  return (
    <Shell>
      <div className="between">
        <h2>Super Admin</h2>
        <form className="plain" action={logout}>
          <button className="outline">Sign out</button>
        </form>
      </div>
      {fresh && (
        <article className="fresh" role="status">
          <h3>The link for {fresh.config.name} is ready</h3>
          <p>
            Send it to the client. It opens the demo with their name, and the
            POS details are on the same page.
          </p>
          <a href={`/d/${fresh.key}`} target="_blank">
            {`${url}/d/${fresh.key}`}
          </a>
          <div className="row acts">
            <CopyLink url={`${url}/d/${fresh.key}`} main />
          </div>
        </article>
      )}
      <form
        id="form"
        key={old?.key ?? "new"}
        action={saveDemo.bind(null, old?.key ?? "")}
      >
        <h3>{old ? `Edit ${old.config.name}` : "New client"}</h3>
        {!old && (
          <p>
            Write the restaurant name and press the button. You get a link to
            send.
          </p>
        )}
        <label className="field">
          Restaurant name
          <input name="name" required maxLength={48} defaultValue={c.name} />
        </label>
        <div className="row">
          <Submit>{old ? "Save changes" : "Create link"}</Submit>
          {old && (
            <a className="button outline" href="/admin">
              Cancel
            </a>
          )}
        </div>
        <details open={Boolean(old)}>
          <summary>Tables, menu, prices and colour</summary>
          <label className="field">
            POS they use now
            <input name="pos" maxLength={40} defaultValue={c.pos} />
          </label>
          <div className="row fields">
            <label className="field">
              Tables
              <input
                name="tables"
                type="number"
                min={1}
                max={60}
                required
                defaultValue={c.tables}
              />
            </label>
            <label className="field">
              Days active
              <input
                name="days"
                type="number"
                min={1}
                max={90}
                required
                defaultValue={7}
              />
            </label>
            <label className="field">
              Accent
              <input name="color" type="color" defaultValue={c.color} />
            </label>
          </div>
          <h3>Menu and prices (PKR)</h3>
          {c.names.map((n, i) => (
            <div className="row" key={i}>
              <img className="thumb" src={`/${i + 1}.jpg`} alt="" />
              <input
                name="dish"
                required
                maxLength={32}
                aria-label={`Dish ${i + 1}`}
                defaultValue={n}
              />
              <input
                name="price"
                required
                type="number"
                min={1}
                max={999999}
                aria-label={`Price ${i + 1}`}
                defaultValue={c.prices[i]}
              />
            </div>
          ))}
        </details>
      </form>
      <h3>Client demos</h3>
      {!demos.length && <p>No client demos yet.</p>}
      {demos.map((d) => {
        const until = new Date(d.until!);
        return (
          <article key={d.key}>
            <div className="between">
              <strong>{d.config.name}</strong>
              <span className="muted">
                {until < new Date() ? "Expired" : "Active until"}{" "}
                {until.toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
                , {d.orders} orders
              </span>
            </div>
            <div className="row acts">
              <a
                className="button primary"
                href={`/d/${d.key}`}
                target="_blank"
              >
                Open demo
              </a>
              <CopyLink url={`${url}/d/${d.key}`} />
              <a className="button outline" href={`/admin/qr/${d.key}`}>
                Table QR codes
              </a>
              <a
                className="button outline"
                href={`/offer/${d.key}`}
                target="_blank"
              >
                Offer page
              </a>
              <a className="button outline" href={`/admin?edit=${d.key}#form`}>
                Edit
              </a>
              <form className="plain" action={deleteDemo.bind(null, d.key)}>
                <Delete name={d.config.name} />
              </form>
            </div>
          </article>
        );
      })}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ "--blue": BASE.color } as React.CSSProperties}>
      <title>{COMPANY}</title>
      <header>
        <nav>
          <Brand />
          <a className="button outline" href="/">
            Sample demo
          </a>
        </nav>
      </header>
      <main>
        <section className="admin">{children}</section>
      </main>
    </div>
  );
}

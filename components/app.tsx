"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  ArrowRight,
  ChefHat,
  ShoppingBag,
  Check,
  Clock3,
  LockKeyhole,
  ScanLine,
  ChartNoAxesCombined,
  Monitor,
  ConciergeBell,
  SlidersHorizontal,
  RotateCcw,
  Plus,
  Minus,
  X,
  QrCode,
  Utensils,
  Printer,
  ChevronDown,
  LayoutGrid,
} from "lucide-react";
import { Brand } from "./brand";
import { Plans } from "./plans";
import { COMPANY, money, theme, type Live, type Ticket } from "../lib/types";
const roles = [
  {
    key: "customer",
    name: "Customer",
    desc: "Browse the menu and order from your table.",
    icon: ScanLine,
    bg: "#e5ecff",
    fg: "#2856dc",
  },
  {
    key: "kitchen",
    name: "Kitchen",
    desc: "Track tickets and mark dishes ready.",
    icon: ChefHat,
    bg: "#ffebdc",
    fg: "#b95516",
  },
  {
    key: "cashier",
    name: "Cashier",
    desc: "Review bills and collect payments.",
    icon: Monitor,
    bg: "#dcf5eb",
    fg: "#08775a",
  },
  {
    key: "owner",
    name: "Owner",
    desc: "See sales and best-selling dishes.",
    icon: ChartNoAxesCombined,
    bg: "#ede6ff",
    fg: "#7244cc",
  },
  {
    key: "waiter",
    name: "Waiter",
    desc: "Handle table calls and serve orders.",
    icon: ConciergeBell,
    bg: "#fff2c9",
    fg: "#97680c",
  },
  {
    key: "manager",
    name: "Manager",
    desc: "Manage availability and service.",
    icon: SlidersHorizontal,
    bg: "#e1f4fc",
    fg: "#126883",
  },
];
async function call(url: string, body?: object): Promise<Live> {
  const r = await fetch(
    url,
    body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  const x = await r.json().catch(() => null);
  if (!r.ok)
    throw new Error(x?.error || "Something went wrong. Please try again.");
  return x;
}
// crypto.randomUUID needs HTTPS. This also works on a Wi-Fi address.
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    h.slice(12, 16),
    h.slice(16, 20),
    h.slice(20),
  ].join("-");
}
type Props = {
  first: Live;
  base: string; // path of this demo, "" for the sample
  origin: string; // address a phone can open
  staff?: string; // private demo key
  guestTable?: number; // set when a table QR was scanned
};
export default function App({ first, base, origin, staff, guestTable }: Props) {
  const [db, D] = useState(first),
    [lost, E] = useState(false),
    [table, T] = useState(guestTable ?? Math.min(7, first.cfg.tables)),
    [cart, K] = useState(first.cfg.names.map(() => 0)),
    [busy, B] = useState(false),
    [popup, U] = useState(""),
    [notice, N] = useState("");
  const { cfg } = db;
  const last = usePathname()
    .slice(base.length)
    .split("/")
    .filter(Boolean)
    .pop();
  const page = guestTable
    ? "customer"
    : roles.some((r) => r.key === last)
      ? last!
      : last === "demo"
        ? "roles"
        : "home";
  const tableApi = (t: number) => "/api/table/" + db.slug + "/" + t;
  const api = staff ? "/api/live/" + staff : tableApi(table);
  const turn = useRef(0),
    orderId = useRef("");
  // Ask the server again and again, so every device shows the same orders.
  useEffect(() => {
    const load = async () => {
      if (document.hidden) return;
      const mine = ++turn.current;
      try {
        const x = await call(api);
        if (mine === turn.current) D(x);
        E(false);
      } catch {
        E(true);
      }
    };
    const t = setInterval(load, 2000);
    document.addEventListener("visibilitychange", load);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", load);
    };
  }, [api]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => N(""), 2800);
      return () => clearTimeout(t);
    }
  }, [notice]);
  async function send(url: string, body: object) {
    B(true);
    try {
      await call(url, body);
      const mine = ++turn.current;
      const x = await call(api);
      if (mine === turn.current) D(x);
      return true;
    } catch (e) {
      N(
        e instanceof TypeError
          ? "No connection. Please try again."
          : (e as Error).message,
      );
      return false;
    } finally {
      B(false);
    }
  }
  const act = (body: object) => send(api, body);
  const pick = (next: number[]) => {
    orderId.current = "";
    K(next);
  };
  async function placeOrder() {
    if (cart.some((n, i) => n && db.hidden.includes(i))) {
      pick(cart.map((n, i) => (db.hidden.includes(i) ? 0 : n)));
      N("Sold-out dishes removed. Review your order.");
      U("");
      return;
    }
    orderId.current ||= uuid(); // the same id on a retry, so one order never arrives twice
    if (
      await send(tableApi(table), {
        type: "order",
        id: orderId.current,
        items: cart,
      })
    ) {
      pick(cart.map(() => 0));
      U("sent");
    }
  }
  function go(key: string) {
    U("");
    history.pushState(
      {},
      "",
      key === "home"
        ? base || "/"
        : key === "roles"
          ? base + "/demo"
          : (base || "/demo") + "/" + key,
    );
    window.scrollTo(0, 0);
  }
  const role = roles.find((r) => r.key === page);
  const client = cfg.name;
  const total = (items: number[]) =>
    items.reduce((s, n, i) => s + n * cfg.prices[i], 0);
  const orders = db.orders,
    paid = orders.filter((o) => o.paid),
    due = orders.filter((o) => !o.paid);
  const sales = paid.reduce((s, o) => s + o.total, 0);
  const sold = new Map<string, number>();
  paid.forEach((o) =>
    o.items.forEach((i) => sold.set(i.name, (sold.get(i.name) ?? 0) + i.qty)),
  );
  const stages = ["New", "Preparing", "Ready", "Served"];
  function ticket(o: Ticket) {
    return (
      <article key={o.id}>
        <div className="between">
          <b>
            Table {o.table} · #{o.number}
          </b>
          <small>{stages[o.stage]}</small>
        </div>
        {o.items.map((i) => (
          <p className="between" key={i.name}>
            {i.qty} × {i.name} <span>{money(i.price * i.qty)}</span>
          </p>
        ))}
        <hr />
        <div className="between">
          <strong>{money(o.total)}</strong>
          {o.paid ? "Paid · " + o.paid : "Unpaid"}
        </div>
        {page === "kitchen" && o.stage < 2 && (
          <button
            className="primary wide"
            disabled={busy}
            onClick={() => act({ type: "stage", id: o.id, stage: o.stage + 1 })}
          >
            {o.stage ? "Mark ready" : "Start preparing"}
          </button>
        )}
        {page === "waiter" && o.stage === 2 && (
          <button
            className="primary wide"
            disabled={busy}
            onClick={() => act({ type: "stage", id: o.id, stage: 3 })}
          >
            Mark served
          </button>
        )}
        {page === "cashier" && (
          <div className="row gap">
            {!o.paid &&
              ["Cash", "Card"].map((m) => (
                <button
                  key={m}
                  className="primary"
                  disabled={busy}
                  onClick={async () => {
                    if (await act({ type: "pay", id: o.id, method: m }))
                      N("Payment recorded · " + m);
                  }}
                >
                  {m}
                </button>
              ))}
            <button
              title="Print receipt"
              onClick={() => {
                U(o.id);
              }}
            >
              <Printer />
            </button>
          </div>
        )}
      </article>
    );
  }
  const list = (a: Ticket[]) =>
    a.length ? (
      <div className="grid">{a.map(ticket)}</div>
    ) : (
      <article>
        {guestTable
          ? "Your orders will show here."
          : "No tickets here yet. Place an order in Customer."}
      </article>
    );
  const cards = (
    <section id="roles">
      <div className="between">
        <h2>Choose your role</h2>
        <span className="muted">6 interactive views</span>
      </div>
      <div className="grid">
        {roles.map((r) => (
          <button key={r.key} className="role" onClick={() => go(r.key)}>
            <span className="tile" style={{ background: r.bg, color: r.fg }}>
              <r.icon />
            </span>
            <span>
              <strong>{r.name}</strong>
              <em>{r.desc}</em>
            </span>
            <ArrowUpRight size={19} />
          </button>
        ))}
      </div>
    </section>
  );
  return (
    <div style={theme(cfg.color)}>
      <title>{`${COMPANY} | ${client}`}</title>
      <header>
        <nav>
          {guestTable ? (
            <Brand client={client} />
          ) : (
            <button onClick={() => go("home")}>
              <Brand client={client} />
            </button>
          )}
          {guestTable ? (
            <b>Table {guestTable}</b>
          ) : !role ? (
            <div className="row links">
              <button onClick={() => go("home")}>Overview</button>
              <button onClick={() => go("roles")}>Demo roles</button>
              <a href={(base || "/") + "#pricing"}>Pricing</a>
              <button onClick={() => U("guide")}>How it works</button>
            </div>
          ) : (
            <button className="outline" onClick={() => go("roles")}>
              <LayoutGrid size={17} /> Switch role
            </button>
          )}
          {page === "home" || page === "roles" ? (
            <button className="dark" onClick={() => go("customer")}>
              Launch demo <ArrowUpRight size={17} />
            </button>
          ) : !guestTable ? (
            <button
              className="outline"
              aria-label="Reset demo"
              onClick={() => U("reset")}
            >
              <RotateCcw size={17} />
              <span className="desktop">Reset</span>
            </button>
          ) : null}
        </nav>
      </header>
      <main>
        {lost && (
          <p className="notice" role="alert">
            Connection lost. Trying again.
          </p>
        )}
        {page === "home" || page === "roles" ? (
          <>
            {page === "home" && (
              <section className="hero">
                <div>
                  <label>
                    <i /> INTERACTIVE POS DEMO
                  </label>
                  <h1>
                    One table.
                    <br />
                    <i>Every role.</i>
                  </h1>
                  <p>
                    Place an order, watch it reach the kitchen, and settle the
                    bill. Try a full service at <b>{cfg.name}</b>
                  </p>
                  <div className="row">
                    <button className="primary" onClick={() => go("customer")}>
                      Start demo <ArrowRight size={19} />
                    </button>
                    <button className="outline" onClick={() => U("qr")}>
                      <QrCode size={19} /> Scan QR
                    </button>
                  </div>
                </div>
                <div className="photo">
                  <div className="live">
                    <i /> Kitchen online
                  </div>
                  <div className="slip">
                    <div className="between">
                      <b>Table 04</b>
                      <span>#1042</span>
                    </div>
                    <hr />
                    <div className="row">
                      <img src="/1.jpg" alt="" />
                      <div>
                        <b>{cfg.names[0]}</b>
                        <em>1 × {money(cfg.prices[0])}</em>
                      </div>
                    </div>
                    <div className="status">
                      <Clock3 size={15} />{" "}
                      {
                        stages[
                          orders.find((x) => x.number === 1042)?.stage ?? 1
                        ]
                      }
                    </div>
                  </div>
                </div>
              </section>
            )}
            {cards}
            {page === "home" && <Plans />}
          </>
        ) : (
          role && (
            <>
              <div className="between pad">
                <div>
                  <label>
                    {guestTable ? "Table " + guestTable : cfg.name + " / DEMO"}
                  </label>
                  <h2>
                    {role.name}
                    {page === "customer"
                      ? " menu"
                      : page === "owner"
                        ? " dashboard"
                        : ""}
                  </h2>
                </div>
                {page === "customer" && !guestTable && (
                  <select
                    aria-label="Select table"
                    value={table}
                    onChange={(e) => {
                      orderId.current = "";
                      T(+e.target.value);
                    }}
                  >
                    {Array.from({ length: cfg.tables }, (_, i) => (
                      <option key={i} value={i + 1}>
                        Table {i + 1}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              {!guestTable && (
                <div className="tabs">
                  {roles.map((r) => (
                    <button
                      className={r.key === page ? "dark" : ""}
                      key={r.key}
                      onClick={() => go(r.key)}
                    >
                      <r.icon size={17} />
                      {r.name}
                    </button>
                  ))}
                </div>
              )}

              {page === "customer" && (
                <>
                  <div className="between pad">
                    <strong>All dishes</strong>
                    <button
                      className="outline"
                      disabled={db.calls.includes(table)}
                      onClick={() => send(tableApi(table), { type: "call" })}
                    >
                      <ConciergeBell size={17} />
                      {db.calls.includes(table)
                        ? "Waiter called"
                        : "Call waiter"}
                    </button>
                  </div>
                  <div className="grid">
                    {cfg.names.map((n, i) => (
                      <article key={i}>
                        <img
                          className="food"
                          src={"/" + (i + 1) + ".jpg"}
                          alt={n}
                        />
                        <strong>{n}</strong>
                        <div className="between gap">
                          {money(cfg.prices[i])}
                          {db.hidden.includes(i) ? (
                            "Sold out"
                          ) : (
                            <div className="row">
                              {cart[i] > 0 && (
                                <>
                                  <button
                                    aria-label={"Remove " + n}
                                    className="outline mini"
                                    onClick={() =>
                                      pick(
                                        cart.map((v, j) =>
                                          j === i ? v - 1 : v,
                                        ),
                                      )
                                    }
                                  >
                                    <Minus size={16} />
                                  </button>
                                  {cart[i]}
                                </>
                              )}
                              <button
                                aria-label={"Add " + n}
                                className="primary mini"
                                onClick={() =>
                                  pick(
                                    cart.map((v, j) =>
                                      j === i ? Math.min(50, v + 1) : v,
                                    ),
                                  )
                                }
                              >
                                <Plus size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                  <h3>
                    {guestTable
                      ? "Your table's orders"
                      : `Table ${table} orders`}
                  </h3>
                  {list(orders.filter((o) => o.table === table))}
                  {total(cart) > 0 && (
                    <div className="bar">
                      <ShoppingBag /> {cart.reduce((s, n) => s + n)} items ·{" "}
                      {money(total(cart))}
                      <button className="primary" onClick={() => U("cart")}>
                        Review order
                      </button>
                    </div>
                  )}
                </>
              )}
              {page === "manager" && (
                <>
                  <h3>Menu availability</h3>
                  {cfg.names.map((n, i) => (
                    <div className="between line" key={i}>
                      {n}
                      <button
                        className="outline"
                        disabled={busy}
                        onClick={() =>
                          act({
                            type: "hide",
                            dish: i,
                            hidden: !db.hidden.includes(i),
                          })
                        }
                      >
                        {db.hidden.includes(i)
                          ? "Sold out · Restore"
                          : "Available · Hide"}
                      </button>
                    </div>
                  ))}
                  <h3>Open bills</h3>
                  {list(due)}
                </>
              )}
              {page === "owner" && (
                <>
                  <div className="grid">
                    {[
                      ["Sales collected", money(sales)],
                      ["Orders", orders.length],
                      [
                        "Outstanding",
                        money(due.reduce((s, o) => s + o.total, 0)),
                      ],
                    ].map(([k, v]) => (
                      <article key={k}>
                        <p>{k}</p>
                        <h2>{v}</h2>
                      </article>
                    ))}
                  </div>
                  <h3>Paid items</h3>
                  {[...sold]
                    .sort((a, b) => b[1] - a[1])
                    .map(([n, q]) => (
                      <div className="line between" key={n}>
                        {n}
                        <strong>{q} sold</strong>
                      </div>
                    ))}
                  <h3>Order history</h3>
                  {list(orders)}
                </>
              )}
              {page === "kitchen" && (
                <>
                  <h3>Kitchen queue</h3>
                  {list(orders.filter((o) => o.stage < 2))}
                  <h3>Ready for pickup</h3>
                  {list(orders.filter((o) => o.stage === 2))}
                </>
              )}
              {page === "cashier" && (
                <>
                  <h3>Open bills · simulated payments</h3>
                  {list(due)}
                  <h3>Paid</h3>
                  {list(paid)}
                </>
              )}
              {page === "waiter" && (
                <>
                  <h3>Table calls ({db.calls.length})</h3>
                  {db.calls.map((t) => (
                    <article className="between" key={t}>
                      Table {t}
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={() => act({ type: "resolve", table: t })}
                      >
                        Resolve
                      </button>
                    </article>
                  ))}
                  <h3>Ready to serve</h3>
                  {list(orders.filter((o) => o.stage === 2))}
                  <h3>In the kitchen</h3>
                  {list(orders.filter((o) => o.stage < 2))}
                </>
              )}
            </>
          )
        )}
        <footer className="between">
          <span>
            {guestTable
              ? "Pay at the counter after your meal."
              : `${COMPANY} · ${client} · Demo with sample payments`}
          </span>
          {staff === "sample" && (
            <a className="row" href="/admin">
              <LockKeyhole size={14} /> Super Admin
            </a>
          )}
        </footer>
      </main>
      {popup && (
        <div className="overlay" onClick={() => U("")}>
          <article className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" aria-label="Close" onClick={() => U("")}>
              <X />
            </button>
            {popup === "qr" ? (
              <>
                <h3>Open the menu</h3>
                <QRCodeSVG
                  size={206}
                  value={origin + "/t/" + db.slug + "/" + table}
                />
                <p>
                  This is the QR of <b>Table {table}</b>. Scan it with your
                  phone and place an order. It shows up in Kitchen on this
                  screen.
                </p>
                {origin.startsWith("http://") && (
                  <p>Your phone must be on the same Wi-Fi as this computer.</p>
                )}
                <button className="primary wide" onClick={() => go("kitchen")}>
                  Open Kitchen <ArrowRight />
                </button>
              </>
            ) : popup === "guide" ? (
              <>
                <h3>Try a full service</h3>
                <p>1. Add a dish in Customer and place the order.</p>
                <p>
                  2. Switch to Kitchen to prepare it, then Waiter to serve it.
                </p>
                <p>
                  3. Record a simulated payment in Cashier. Check your sales in
                  Owner.
                </p>
                <button className="primary" onClick={() => go("customer")}>
                  Start demo <ArrowRight />
                </button>
              </>
            ) : popup === "reset" ? (
              <>
                <h3>Reset this demo?</h3>
                <p>
                  Delete the orders, calls and sold-out settings of this demo on
                  every device and start again with sample data.
                </p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={async () => {
                    if (await act({ type: "reset" })) {
                      pick(cart.map(() => 0));
                      U("");
                    }
                  }}
                >
                  Reset demo
                </button>
              </>
            ) : popup === "cart" ? (
              <>
                <h3>Table {table} · Review</h3>
                {cart.map(
                  (n, i) =>
                    n > 0 && (
                      <p key={i}>
                        {n} × {cfg.names[i]} · {money(n * cfg.prices[i])}
                      </p>
                    ),
                )}
                <button
                  className="primary wide"
                  disabled={busy || !total(cart)}
                  onClick={placeOrder}
                >
                  Place order · {money(total(cart))}
                </button>
              </>
            ) : popup === "sent" ? (
              <>
                <h3>Order sent to Kitchen</h3>
                {guestTable ? (
                  <>
                    <p>You can follow it at the bottom of the menu.</p>
                    <button className="primary" onClick={() => U("")}>
                      Back to menu
                    </button>
                  </>
                ) : (
                  <>
                    <p>Switch roles to prepare the order for Table {table}.</p>
                    <button className="primary" onClick={() => go("kitchen")}>
                      View kitchen <ArrowRight />
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <h3>{cfg.name} · Demo receipt</h3>
                {orders.filter((o) => o.id === popup).map(ticket)}
                <button className="primary" onClick={() => window.print()}>
                  Print
                </button>
              </>
            )}
          </article>
        </div>
      )}
      {notice && <div className="bar">{notice}</div>}
    </div>
  );
}

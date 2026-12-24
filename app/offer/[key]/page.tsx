import { QRCodeSVG } from "qrcode.react";
import { Brand } from "../../../components/brand";
import { Message } from "../../../components/message";
import { Plans } from "../../../components/plans";
import { find } from "../../../lib/demo";
import { origin } from "../../../lib/origin";
import { COMPANY, theme } from "../../../lib/types";

export const metadata = { referrer: "no-referrer" as const };

export default async function Offer({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  const d = await find("key", key);
  if (!d)
    return (
      <Message
        title="This offer has expired"
        text="Please ask Vizo Tech for a new link."
      />
    );
  const c = d.config;
  const menu = `${(await origin()).url}/t/${d.slug}/1`;
  return (
    <div style={theme(c.color)}>
      <title>{`${COMPANY} | ${c.name}`}</title>
      <header>
        <nav>
          <Brand client={c.name} />
          <a className="button dark" href={`/d/${key}`}>
            Open demo
          </a>
        </nav>
      </header>
      <main className="offer">
        <section className="between">
          <div>
            <h2>QR ordering for {c.name}</h2>
            <p>
              Guests order from the table and the kitchen sees it straight away.
              Your {c.pos || "current POS"} and your billing stay as they are.
            </p>
          </div>
          <a className="scan" href={menu} target="_blank">
            <QRCodeSVG size={150} marginSize={2} value={menu} /> Scan or tap to
            order
          </a>
        </section>
        <Plans />
      </main>
    </div>
  );
}

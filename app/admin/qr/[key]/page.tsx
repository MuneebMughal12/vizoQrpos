import { QRCodeSVG } from "qrcode.react";
import { PrintButton } from "../../../../components/admin-ui";
import { Message } from "../../../../components/message";
import { requireAdmin } from "../../../../lib/auth";
import { find } from "../../../../lib/demo";
import { origin } from "../../../../lib/origin";
import { COMPANY, theme } from "../../../../lib/types";

export default async function Codes({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  await requireAdmin();
  const d = await find("key", (await params).key);
  if (!d)
    return (
      <Message
        title="This demo has expired"
        text="Open Super Admin and save it again to make it active."
      />
    );
  const { url, local } = await origin();
  return (
    <main className="sheet" style={theme(d.config.color)}>
      <title>{`${COMPANY} | ${d.config.name} QR codes`}</title>
      <div className="between pad noprint">
        <div>
          <a href="/admin">Back to Super Admin</a>
          <h2>{d.config.name} table QR codes</h2>
        </div>
        <PrintButton />
      </div>
      {local && (
        <p className="notice noprint">
          These codes work only on this Wi-Fi, while this computer is on. Print
          the final ones from your live website.
        </p>
      )}
      <div className="codes">
        {Array.from({ length: d.config.tables }, (_, i) => (
          <figure key={i}>
            <figcaption>{d.config.name}</figcaption>
            <QRCodeSVG
              size={180}
              marginSize={2}
              level="M"
              value={`${url}/t/${d.slug}/${i + 1}`}
            />
            <span>Scan to order</span>
            <b>Table {i + 1}</b>
          </figure>
        ))}
      </div>
    </main>
  );
}

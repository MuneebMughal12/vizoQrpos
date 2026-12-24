import App from "../../../../components/app";
import { Message } from "../../../../components/message";
import { find, live } from "../../../../lib/demo";

export default async function Table({
  params,
}: {
  params: Promise<{ slug: string; table: string }>;
}) {
  const { slug, table } = await params;
  const d = await find("slug", slug);
  if (!d || !/^[1-9]\d?$/.test(table) || +table > d.config.tables)
    return (
      <Message
        title="This table link is not active"
        text="Please scan the QR code on your table again, or ask the staff."
      />
    );
  return (
    <App
      first={await live(d.key, +table)}
      guestTable={+table}
      base=""
      origin=""
    />
  );
}

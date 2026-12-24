import { Screen } from "../../../../components/screen";

export const metadata = { referrer: "no-referrer" as const };
export default async function ClientDemo({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  return <Screen demoKey={key} base={`/d/${key}`} />;
}

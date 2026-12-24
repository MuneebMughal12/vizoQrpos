import { Screen } from "../components/screen";
import { SAMPLE } from "../lib/demo";

export const dynamic = "force-dynamic";
export default function Home() {
  return <Screen demoKey={SAMPLE} base="" />;
}

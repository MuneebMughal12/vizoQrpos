import { find, live } from "../lib/demo";
import { origin } from "../lib/origin";
import App from "./app";
import { Message } from "./message";

/** The full demo with every role, for a private demo key. */
export async function Screen({
  demoKey,
  base,
}: {
  demoKey: string;
  base: string;
}) {
  const d = await find("key", demoKey);
  if (!d)
    return (
      <Message
        title="This demo has expired"
        text="Please ask Vizo Tech for a new link."
      />
    );
  return (
    <App
      first={await live(d.key)}
      staff={demoKey}
      base={base}
      origin={(await origin()).url}
    />
  );
}

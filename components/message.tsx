import { COMPANY } from "../lib/types";
import { Brand } from "./brand";

export function Message({ title, text }: { title: string; text: string }) {
  return (
    <>
      <title>{COMPANY}</title>
      <header>
        <nav>
          <Brand />
        </nav>
      </header>
      <main className="pad">
        <h2>{title}</h2>
        <p>{text}</p>
      </main>
    </>
  );
}

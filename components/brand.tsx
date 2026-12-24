import { COMPANY } from "../lib/types";

export function Brand({ client = "" }: { client?: string }) {
  return (
    <span className="brand">
      <svg
        width="39"
        height="39"
        viewBox="0 0 40 40"
        fill="currentColor"
        aria-hidden
      >
        <path d="M2 26a18 18 0 0 1 36 0H2ZM1 29h38l-5 5H6Z" />
        <circle cx="20" cy="6" r="3" />
        <path
          d="M9 21Q11 15 17 14"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <span className="names">
        {COMPANY}
        {client && <small>{client}</small>}
      </span>
    </span>
  );
}

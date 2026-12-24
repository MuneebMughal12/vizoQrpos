"use client";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Copy, Printer } from "lucide-react";
import { login } from "../app/admin/actions";

export function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button className="primary" disabled={pending}>
      {pending ? "Working…" : children}
    </button>
  );
}
export function Login() {
  const [error, action] = useActionState(login, "");
  return (
    <form action={action}>
      <label className="field">
        Admin password
        <input
          required
          type="password"
          name="password"
          autoComplete="current-password"
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <Submit>Sign in</Submit>
    </form>
  );
}
export function CopyLink({ url, main }: { url: string; main?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={main ? "primary" : "outline"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          prompt("Copy this link", url);
        }
      }}
    >
      <Copy size={16} /> {done ? "Copied" : "Copy link"}
    </button>
  );
}
export function Delete({ name }: { name: string }) {
  return (
    <button
      className="outline danger"
      onClick={(e) => {
        if (!confirm(`Delete the ${name} demo and its orders?`))
          e.preventDefault();
      }}
    >
      Delete
    </button>
  );
}
export function PrintButton() {
  return (
    <button className="primary" onClick={() => print()}>
      <Printer size={17} /> Print
    </button>
  );
}

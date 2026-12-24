import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "vizo_admin";
const DAYS = 7;
const secret = () => {
  const p = process.env.ADMIN_PASSWORD;
  if (!p)
    throw new Error("Configure ADMIN_PASSWORD in the server environment.");
  return p;
};
const hash = (s: string) => createHash("sha256").update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));
const sign = (expires: string) =>
  createHmac("sha256", secret())
    .update("admin:" + expires)
    .digest("hex");

export const passwordOk = (given: string) => same(given, secret());
export async function startSession() {
  const expires = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86400,
    secure: Boolean(process.env.VERCEL),
  });
}
export const endSession = async () => void (await cookies()).delete(COOKIE);
export async function isAdmin() {
  const [expires, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(
    ".",
  );
  return Boolean(
    expires && mac && Number(expires) > Date.now() && same(mac, sign(expires)),
  );
}
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

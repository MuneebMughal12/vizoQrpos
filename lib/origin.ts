import { networkInterfaces } from "node:os";
import { headers } from "next/headers";

/**
 * The address to put in links and QR codes. On this computer "localhost" is
 * useless to a phone, so its Wi-Fi address is used instead.
 */
export async function origin() {
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? "http";
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.exec(host);
  if (local && !process.env.VERCEL) {
    const found = Object.entries(networkInterfaces())
      .filter(
        ([name]) =>
          !/vEthernet|WSL|VirtualBox|VMware|Loopback|Tailscale|VPN/i.test(name),
      )
      .flatMap(([, list]) => list ?? [])
      .find(
        (i) =>
          i.family === "IPv4" &&
          !i.internal &&
          /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(i.address),
      );
    if (found)
      return { url: `http://${found.address}${local[2] ?? ""}`, local: true };
  }
  return { url: `${proto}://${host}`, local: Boolean(local) };
}

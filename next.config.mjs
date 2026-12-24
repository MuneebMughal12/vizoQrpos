import { networkInterfaces } from "node:os";

// Lets a phone on the same Wi-Fi open the demo while it runs on this computer.
const lan = Object.values(networkInterfaces())
  .flat()
  .filter((i) => i && i.family === "IPv4" && !i.internal)
  .map((i) => i.address);

export default {
  devIndicators: false,
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  allowedDevOrigins: lan,
};

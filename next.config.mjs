/** @type {import('next').NextConfig} */
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

function loadDemoEnv() {
  const p = resolve(process.cwd(), "demo-tunnel.env");
  if (!existsSync(p)) return;
  // Only apply tunnel URLs when demo mode is active (npm run demo:tunnel).
  if (process.env.KNK_USE_DEMO_TUNNEL !== "1") return;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq);
    const val = trimmed.slice(eq + 1);
    process.env[key] = val;
  }
}
loadDemoEnv();

const demoFrontend = process.env.KNK_DEMO_FRONTEND_URL?.trim();
const demoHost = demoFrontend ? new URL(demoFrontend).host : "";

const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  images: { unoptimized: process.env.NEXT_OUTPUT === "export" },
  ...(process.env.NEXT_OUTPUT === "export" ? { output: "export" } : {}),
  ...(demoHost ? { allowedDevOrigins: [demoHost] } : {}),
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    const api = process.env.API_URL ?? "http://localhost:8000";
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
};

export default nextConfig;

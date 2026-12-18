import type { NextConfig } from "next";
import { execSync } from "child_process";

function getLastReleaseTime(): string {
  try {
    return execSync("git log -1 --format=%cI", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  serverExternalPackages: ["node-ical"],
  // The type check inside `next build` ran out of memory on the Coolify build server.
  // Types are still checked: CI runs `npm run typecheck` (tsc) on every PR and push to main.
  typescript: { ignoreBuildErrors: true },
  // Static guide pages live in public/guides/; Next doesn't serve a folder's index.html on its own.
  async rewrites() {
    return [{ source: "/guides", destination: "/guides/index.html" }];
  },
  env: {
    NEXT_PUBLIC_RELEASE_TIME: getLastReleaseTime(),
  },
};

export default nextConfig;

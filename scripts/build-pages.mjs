// Static build for GitHub Pages: `npm run build:pages` → out/
// Pages has no server, so the API routes (sign-in, community medians) are set aside for the build and put back after.
// The app runs in preview mode (NEXT_PUBLIC_PREVIEW=1): account screens say they are not available there.
import { execSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";

const API = "src/app/api";
const ASIDE = ".pages-build-api";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/fair-rent";

if (existsSync(ASIDE)) throw new Error(`${ASIDE} exists: a previous build did not finish; move it back to ${API} first`);
renameSync(API, ASIDE);
try {
  execSync("next build", { stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_PREVIEW: "1", NEXT_PUBLIC_BASE_PATH: basePath } });
} finally {
  renameSync(ASIDE, API);
}

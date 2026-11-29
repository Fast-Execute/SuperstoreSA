// Builds the storefront as static files for the Android demo app.
// The copy leaves out everything that needs a server: API routes, admin pages and middleware.
import { cpSync, existsSync, readdirSync, rmSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const work = join(root, ".demo-build");
const assets = join(root, "android/app/src/main/assets/www");

rmSync(work, { recursive: true, force: true });
mkdirSync(work);
for (const entry of ["app", "components", "lib", "data", "public", "next.config.ts", "next-env.d.ts", "tsconfig.json", "package.json"]) {
  if (existsSync(join(root, entry))) cpSync(join(root, entry), join(work, entry), { recursive: true });
}

rmSync(join(work, "app/api"), { recursive: true, force: true });
// Keep the admin stylesheets (the root layout imports one) but drop the admin pages.
for (const file of readdirSync(join(work, "app/admin"), { recursive: true })) {
  if (String(file).endsWith("page.tsx")) rmSync(join(work, "app/admin", String(file)));
}

execSync("npx next build", {
  cwd: work,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_DEMO_MODE: "1" }
});

rmSync(assets, { recursive: true, force: true });
cpSync(join(work, "out"), assets, { recursive: true });
console.log(`Demo site copied to ${assets}`);

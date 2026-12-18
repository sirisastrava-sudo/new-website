import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export default function globalSetup() {
  const databaseUrl = process.env.TEST_DATABASE_URL;
  if (!databaseUrl) throw new Error("Set TEST_DATABASE_URL to a disposable PostgreSQL test database before running Playwright.");
  const databaseName = decodeURIComponent(new URL(databaseUrl).pathname.replace(/^\//, "")).toLowerCase();
  if (!databaseName.includes("test")) {
    throw new Error("Refusing to reset a database whose name does not contain 'test'. Use a disposable database such as sastrava_test.");
  }

  const root = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(root, "..");
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    DATABASE_URL: databaseUrl,
    NODE_ENV: "development",
    ENABLE_TEST_AUTH: "true",
    TEST_AUTH_SECRET: process.env.TEST_AUTH_SECRET ?? "e2e-only-fixture-secret-change-me",
    TEST_ADMIN_EMAIL: process.env.TEST_ADMIN_EMAIL ?? "admin@example.invalid",
    TEST_CLIENT_EMAIL: process.env.TEST_CLIENT_EMAIL ?? "client@example.invalid",
  };
  const prismaCli = path.join(repoRoot, "node_modules", "prisma", "build", "index.js");
  const tsxCli = path.join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs");
  execFileSync(process.execPath, [prismaCli, "migrate", "reset", "--force", "--skip-seed"], { cwd: repoRoot, env, stdio: "inherit" });
  execFileSync(process.execPath, [tsxCli, path.join(repoRoot, "prisma", "seed.ts")], { cwd: repoRoot, env, stdio: "inherit" });
}

import { existsSync, readFileSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");
const production = process.env.NEXT_PUBLIC_APP_ENV === "production";
const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const siteSource = readFileSync("src/config/site.ts", "utf8");
const requiredFiles = [
  "src/config/site.ts",
  "src/app/robots.ts",
  "src/app/sitemap.ts",
  "src/lib/seo/metadata.ts",
  "public/favicon.png",
  "public/apple-touch-icon.png",
  "public/icon-192.png",
  "public/icon-512.png",
  "public/icon-maskable-512.png",
  "public/notification-icon.svg",
  "public/social/default-og.svg",
];
const duplicateToastPackages = ["react-hot-toast", "react-toastify", "sonner"].filter(
  (name) => packageJson.dependencies?.[name] || packageJson.devDependencies?.[name],
);
const duplicateSelectionPackages = ["react-select", "@reach/combobox", "@ariakit/react"].filter(
  (name) => packageJson.dependencies?.[name] || packageJson.devDependencies?.[name],
);
const errors = [];
const warnings = [];

for (const file of requiredFiles) {
  if (!existsSync(file)) errors.push(`Missing required site/SEO asset: ${file}`);
}

if (!/description:\s*"[^"\n]{20,}"/.test(siteSource)) {
  errors.push("siteConfig.description is missing or too short.");
}
if (duplicateToastPackages.length) {
  errors.push(
    `Use the shared Toast system; remove duplicate package(s): ${duplicateToastPackages.join(", ")}`,
  );
}
if (duplicateSelectionPackages.length) {
  errors.push(
    `Use the shared Selection system; remove duplicate package(s): ${duplicateSelectionPackages.join(", ")}`,
  );
}

const publicUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://127.0.0.1:3000";
try {
  const url = new URL(publicUrl);
  if (production && url.protocol !== "https:")
    errors.push("Production canonical URL must use HTTPS.");
  if (production && ["localhost", "127.0.0.1"].includes(url.hostname)) {
    errors.push("Production canonical URL cannot use a local hostname.");
  }
} catch {
  errors.push("NEXT_PUBLIC_APP_URL is not a valid canonical URL.");
}

if (/placeholder:\s*true/.test(siteSource) || /name:\s*"Web Base"/.test(siteSource)) {
  const message = "Starter brand placeholders remain; replace and review them before production.";
  if (production) errors.push(message);
  else warnings.push(message);
}
if (/support@example\.com/.test(siteSource)) {
  const message = "Starter support email remains; configure the product support address.";
  if (production) errors.push(message);
  else warnings.push(message);
}

warnings.forEach((message) => console.warn(`SEO warning: ${message}`));
if (errors.length) {
  errors.forEach((message) => console.error(`SEO error: ${message}`));
  process.exitCode = 1;
} else {
  console.log(
    `Site/SEO invariants passed${warnings.length ? ` with ${warnings.length} warning(s)` : ""}.`,
  );
}

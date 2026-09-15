import { cpSync, existsSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const standaloneRoot = ".next/standalone";

if (!existsSync(`${standaloneRoot}/server.js`)) {
  throw new Error("The standalone Next.js server is missing. Run `yarn build` first.");
}

mkdirSync(`${standaloneRoot}/.next`, { recursive: true });
cpSync(".next/static", `${standaloneRoot}/.next/static`, { recursive: true, force: true });

if (existsSync("public")) {
  cpSync("public", `${standaloneRoot}/public`, { recursive: true, force: true });
}

await import(pathToFileURL(`${process.cwd()}/${standaloneRoot}/server.js`).href);

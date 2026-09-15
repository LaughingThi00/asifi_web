import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const publicDir = resolve(process.cwd(), "public");
await mkdir(publicDir, { recursive: true });

function iconSvg(size, padding = 0) {
  const inset = Math.round(size * (0.16 + padding));
  const stroke = Math.max(8, Math.round(size * 0.055));
  const markSize = size - inset * 2;
  const radius = Math.round(size * 0.18);
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" rx="${radius}" fill="#f5f0e7"/>
      <path d="M${inset + markSize * 0.32} ${inset}H${inset}V${inset + markSize}H${inset + markSize * 0.32}"
        fill="none" stroke="#25221e" stroke-width="${stroke}" stroke-linecap="square"/>
      <path d="M${inset + markSize * 0.68} ${inset}H${inset + markSize}V${inset + markSize}H${inset + markSize * 0.68}"
        fill="none" stroke="#d4532f" stroke-width="${stroke}" stroke-linecap="square"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${stroke * 0.62}" fill="#25221e"/>
    </svg>`;
}

for (const size of [192, 512]) {
  await sharp(Buffer.from(iconSvg(size)))
    .png()
    .toFile(resolve(publicDir, `icon-${size}.png`));
}

await sharp(Buffer.from(iconSvg(512, 0.08)))
  .png()
  .toFile(resolve(publicDir, "icon-maskable-512.png"));
await sharp(Buffer.from(iconSvg(180)))
  .png()
  .toFile(resolve(publicDir, "apple-touch-icon.png"));
await sharp(Buffer.from(iconSvg(48)))
  .png()
  .toFile(resolve(publicDir, "favicon.png"));

console.log("Generated PWA and browser icons in public/.");

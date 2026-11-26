/* ============================================================
   Offline yig'ish: dist-standalone ichidagi tayyor buildni
   BITTA HTML faylga jamlaydi (CSS va JS ichkarida). Shu faylni
   serverga ulamasdan, ikki marta bosib ochish mumkin.
   ============================================================ */

import { readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist-standalone");
const htmlPath = path.join(root, "index.html");

let html = await readFile(htmlPath, "utf8");

async function readAsset(href) {
  const rel = href.replace(/^\.?\//, "");
  return readFile(path.join(root, rel), "utf8");
}

/* 1) CSS fayllarini <style> ichiga ko'chirish */
for (const tag of html.match(/<link[^>]*rel="stylesheet"[^>]*>/g) || []) {
  const href = tag.match(/href="([^"]+)"/)?.[1];
  if (!href) continue;
  const css = await readAsset(href);
  html = html.replace(tag, () => `<style>\n${css}\n</style>`);
}

/* 2) JS fayllarini inline <script type="module"> ichiga ko'chirish */
for (const tag of html.match(/<script[^>]*src="[^"]+"[^>]*><\/script>/g) || []) {
  const href = tag.match(/src="([^"]+)"/)?.[1];
  const js = (await readAsset(href)).replace(/<\/script/gi, "<\\/script");
  html = html.replace(tag, () => `<script type="module">\n${js}\n</script>`);
}

/* 3) Endi keraksiz preload havolalarini olib tashlash */
html = html.replace(/<link[^>]*rel="(?:modulepreload|preload)"[^>]*>\s*/g, "");

const outPath = path.join(root, "SmartMaktab.html");
await writeFile(outPath, html, "utf8");

const { size } = await stat(outPath);
console.log(`Tayyor: ${path.relative(process.cwd(), outPath)} (${(size / 1024).toFixed(0)} kB)`);

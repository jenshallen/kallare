/* Bygger Cloudflare-versionen i dist/ av samma filer som GitHub Pages visar.
   Rotens filer ändras inte. Bara det som appen behöver kopieras, inga verktyg. */
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const rot = fileURLToPath(new URL("..", import.meta.url));
const ut = join(rot, "dist");
const DATA = ["data.enc", "wrap.json"];
const KOPIERA = ["pairing.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

function byt(text, fran, till) {
  if (text.split(fran).length !== 2) throw new Error(`Hittar inte exakt en "${fran}" i index.html`);
  return text.replace(fran, () => till);
}

rmSync(ut, { recursive: true, force: true });
mkdirSync(join(ut, "icons"), { recursive: true });
for (const f of [...KOPIERA, ...DATA]) cpSync(join(rot, f), join(ut, f));
cpSync(join(rot, "cloudflare/inloggning.js"), join(ut, "inloggning.js"));

let html = readFileSync(join(rot, "index.html"), "utf8");
/* utan crossorigin hämtas manifestet utan inloggning och stoppas av Cloudflare */
html = byt(html, '<link rel="manifest" href="manifest.webmanifest">', '<link rel="manifest" href="manifest.webmanifest" crossorigin="use-credentials">');
html = byt(html, "</body>", '<script src="inloggning.js"></script>\n</body>');
writeFileSync(join(ut, "index.html"), html);

/* data.enc ingår inte i versionen, så nattens nya kopia laddar inte om appen */
const skal = ["index.html", "inloggning.js", ...KOPIERA];
const hash = createHash("sha256");
for (const f of skal) hash.update(f).update(readFileSync(join(ut, f)));
const sw = readFileSync(join(rot, "cloudflare/sw.mall.js"), "utf8")
  .replace("__VERSION__", hash.digest("hex").slice(0, 12))
  .replace("__SKAL__", JSON.stringify(skal.map(f => (f === "index.html" ? "./" : f))))
  .replace("__DATA__", JSON.stringify(DATA));
writeFileSync(join(ut, "sw.js"), sw);
console.log(`Byggde dist/ med ${skal.length + DATA.length + 1} filer`);

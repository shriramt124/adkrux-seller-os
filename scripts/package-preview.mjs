// Packs the STATIC_PREVIEW build into preview-dist/: one index.html plus assets/, all relative paths,
// no file or folder names starting with "_" (some static hosts reserve those).
// Usage: STATIC_PREVIEW=1 npx next build && node scripts/package-preview.mjs
// For a clean build in a new folder: PREVIEW_BUILD_DIR=build-preview-2 STATIC_PREVIEW=1 npx next build
// && node scripts/package-preview.mjs build-preview-2 preview-dist-2
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const src = process.argv[2] || "build-preview";
const out = process.argv[3] || "preview-dist";
if (!existsSync(join(src, "index.html"))) throw new Error("Run STATIC_PREVIEW=1 npx next build first.");
mkdirSync(join(out, "assets/static"), { recursive: true });
for (const dir of ["chunks", "media"]) cpSync(join(src, "_next/static", dir), join(out, "assets/static", dir), { recursive: true });
if (existsSync(join(src, "icon.png"))) cpSync(join(src, "icon.png"), join(out, "icon.png"));

const rewrite = (s) =>
  s.replaceAll("./_next/", "./assets/").replaceAll("/_next/static/", "/assets/static/").replace(/href="\/icon\.png[^"]*"/g, 'href="./icon.png"');

let html = rewrite(readFileSync(join(src, "index.html"), "utf8"));
const meta = html.match(/<meta name="claude:search"[^>]*\/>/);
if (meta) html = html.replace(meta[0], "").replace("</title>", "</title>" + meta[0]);
writeFileSync(join(out, "index.html"), html);

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk(join(out, "assets")).filter((f) => /\.(js|css)$/.test(f))) {
  const s = readFileSync(f, "utf8");
  const t = rewrite(s);
  if (t !== s) writeFileSync(f, t);
}
const left = walk(out).filter((f) => /_next\//.test(readFileSync(f, "latin1")) && /\.(html|js|css)$/.test(f));
console.log(`preview-dist ready (${walk(out).length} files)${left.length ? `; check ${left.join(", ")}` : ""}`);

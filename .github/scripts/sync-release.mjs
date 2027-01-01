// Release sync: reads the build constants in app/js/core.js and updates app/index.html, app/version.json and app/sw.js.
// In app/index.html it recomputes the integrity (sha384) hash of every local <script src> and <link href> that has an
// integrity attribute, sets the ?v= tag on the build-tagged files (core.js, more.js, pwa-register.js), keeps the ?v= tag
// of every other local file as written, and recomputes the inline-script hash in the Content-Security-Policy meta tag.
// Writes nothing when everything already matches. It fails loudly if a pinned file is missing or a tag cannot be matched.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const CORE = "app/js/core.js";
const INDEX = "app/index.html";
const VERSION_JSON = "app/version.json";
const SW = "app/sw.js";
// Files whose ?v= tag follows the build number. Every other local file keeps the ?v= tag it already has.
const BUILD_TAGGED = ["js/core.js", "js/more.js", "js/pwa-register.js"]; // paths as written in index.html

const read = (p) => readFileSync(p, "utf8");

function constant(src, name) {
  const m = src.match(new RegExp("const " + name + " = (?:\"([^\"]*)\"|(\\d+));"));
  if (!m) throw new Error(CORE + ": could not find constant " + name);
  return m[1] !== undefined ? m[1] : Number(m[2]);
}

function sri(path) {
  if (!existsSync(path)) throw new Error("Pinned file is missing: " + path);
  return "sha384-" + createHash("sha384").update(readFileSync(path)).digest("base64");
}

function replaceOnce(text, re, replacement, what) {
  const hits = text.match(new RegExp(re.source, "g")) || [];
  if (hits.length !== 1) throw new Error(what + ": expected exactly one match, found " + hits.length);
  return text.replace(re, replacement);
}

const isExternal = (u) => /^(https?:)?\/\//i.test(u) || /^data:/i.test(u);

// Every <script> and <link> tag that points at a URL, with its offsets in the original html.
// Comments are blanked out (same length) before scanning, so a tag inside a comment is never touched.
function urlTags(html) {
  const scan = html.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));
  const out = [];
  const re = /<(script|link)\b[^>]*>/gi;
  let m;
  while ((m = re.exec(scan))) {
    const kind = m[1].toLowerCase();
    const attr = kind === "script" ? "src" : "href";
    const tag = html.slice(m.index, m.index + m[0].length);
    const ref = new RegExp("\\s" + attr + "=\"([^\"]*)\"", "i").exec(tag);
    if (!ref) continue; // inline script, or a link with no URL
    out.push({
      start: m.index,
      end: m.index + m[0].length,
      tag,
      url: ref[1],
      hasIntegrity: /\sintegrity="/i.test(tag),
    });
  }
  return out;
}

// Recomputes every local integrity attribute and the build ?v= tags. Returns the new html and a per-file report.
function syncIndex(html, build) {
  const tagNum = "b" + build;
  const report = [];
  const edits = [];
  const tagged = new Set();

  for (const t of urlTags(html)) {
    if (isExternal(t.url)) { report.push({ file: t.url, status: "external, skipped" }); continue; }
    const path = t.url.split("?")[0].replace(/^\.?\//, "");
    if (!t.hasIntegrity) { report.push({ file: path, status: "no integrity attribute, left as is" }); continue; }

    const want = sri("app/" + path);
    let next = t.tag.replace(/\sintegrity="[^"]*"/i, " integrity=\"" + want + "\"");
    if (BUILD_TAGGED.includes(path)) {
      tagged.add(path);
      next = next.replace(/(\s(?:src|href)="[^"?]*)(\?[^"]*)?"/i, (_, head) => head + "?v=" + tagNum + "\"");
    }
    const changed = next !== t.tag;
    if (changed) edits.push({ start: t.start, end: t.end, next });
    report.push({ file: path, status: changed ? "updated" : "ok", hash: want });
  }

  for (const p of BUILD_TAGGED) {
    if (!tagged.has(p)) throw new Error(INDEX + " has no pinned tag for " + p);
  }

  let out = html;
  edits.sort((a, b) => b.start - a.start).forEach((e) => {
    out = out.slice(0, e.start) + e.next + out.slice(e.end);
  });

  // Inline script hash for the Content-Security-Policy. The page has exactly one inline <script>, so the CSP must carry exactly one sha256 token.
  const inline = [];
  const scan = out.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));
  const ire = /<script>([\s\S]*?)<\/script>/gi;
  let im;
  while ((im = ire.exec(scan))) {
    inline.push(out.slice(im.index + "<script>".length, im.index + "<script>".length + im[1].length));
  }
  if (inline.length !== 1) throw new Error(INDEX + ": expected one inline script, found " + inline.length);
  const inlineHash = "'sha256-" + createHash("sha256").update(inline[0], "utf8").digest("base64") + "'";
  const tokens = out.match(/'sha256-[A-Za-z0-9+/=]+'/g) || [];
  if (tokens.length !== 1) throw new Error(INDEX + ": expected one sha256 token in the CSP, found " + tokens.length);
  if (tokens[0] !== inlineHash) {
    out = out.replace(tokens[0], inlineHash);
    report.push({ file: "inline script (CSP sha256)", status: "updated", hash: inlineHash });
  } else {
    report.push({ file: "inline script (CSP sha256)", status: "ok", hash: inlineHash });
  }

  // Self-check: every local integrity attribute must now match its file.
  for (const t of urlTags(out)) {
    if (isExternal(t.url) || !t.hasIntegrity) continue;
    const path = t.url.split("?")[0].replace(/^\.?\//, "");
    const got = /\sintegrity="([^"]*)"/i.exec(t.tag)[1];
    if (got !== sri("app/" + path)) throw new Error("Self-check failed for " + path);
  }

  return { html: out, report };
}

const core = read(CORE);
const build = constant(core, "LOOSCID_BUILD");
const version = constant(core, "LOOSCID_VERSION");
const round = constant(core, "LOOSCID_ROUND");
const codename = constant(core, "LOOSCID_CODENAME");
const released = constant(core, "LOOSCID_RELEASED");
if (typeof build !== "number" || !version || !round || !codename || !released) {
  throw new Error("core.js: build metadata is incomplete");
}
const tag = "b" + build;

// 1. index.html: integrity hashes, build ?v= tags, and the CSP inline-script hash.
const synced = syncIndex(read(INDEX), build);
const index = synced.html;

// 2. version.json: keep the manual fields (features, fixes, notes), set the rest from core.js.
const old = JSON.parse(read(VERSION_JSON));
const next = Object.assign({}, old, {
  app: "Looscid",
  branch: "main",
  version,
  build,
  title: round,
  codename,
  released,
  label: codename + ": Looscid " + version + " (" + build + ")",
});
const versionText = JSON.stringify(next, null, 2) + "\n";

// 3. sw.js: a new cache name whenever the build changes, so the shell is refreshed.
const sw = replaceOnce(read(SW), /const CACHE_NAME = '[^']*';/, "const CACHE_NAME = 'looscid-main-shell-" + tag + "';", SW);

const changed = [];
const write = (path, before, after) => {
  if (before === after) return;
  writeFileSync(path, after);
  changed.push(path);
};
write(INDEX, read(INDEX), index);
write(VERSION_JSON, read(VERSION_JSON), versionText);
write(SW, read(SW), sw);

for (const r of synced.report) console.log(r.status + ": " + r.file + (r.hash ? " " + r.hash : ""));
console.log(changed.length ? "Synced to build " + build + ": " + changed.join(", ") : "Already in sync at build " + build + ".");

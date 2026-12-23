// Release sync: reads the build constants in app/js/core.js and updates app/index.html (SRI hashes and ?v= tags),
// app/version.json and app/sw.js (cache name) to match. Writes nothing when everything already matches.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const CORE = "app/js/core.js";
const INDEX = "app/index.html";
const VERSION_JSON = "app/version.json";
const SW = "app/sw.js";
const SRI_FILES = ["js/core.js", "js/more.js", "js/pwa-register.js"]; // paths as written in index.html

const read = (p) => readFileSync(p, "utf8");

function constant(src, name) {
  const m = src.match(new RegExp("const " + name + " = (?:\"([^\"]*)\"|(\\d+));"));
  if (!m) throw new Error(CORE + ": could not find constant " + name);
  return m[1] !== undefined ? m[1] : Number(m[2]);
}

function sri(path) {
  return "sha384-" + createHash("sha384").update(readFileSync(path)).digest("base64");
}

function replaceOnce(text, re, replacement, what) {
  const hits = text.match(new RegExp(re.source, "g")) || [];
  if (hits.length !== 1) throw new Error(what + ": expected exactly one match, found " + hits.length);
  return text.replace(re, replacement);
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

// 1. index.html: every pinned script gets its new hash and a build-based ?v= tag.
let index = read(INDEX);
for (const rel of SRI_FILES) {
  const esc = rel.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
  const re = new RegExp("(<script src=\"" + esc + ")\\?v=[^\"]*\" integrity=\"[^\"]*\"");
  index = replaceOnce(index, re, (m, head) => head + "?v=" + tag + "\" integrity=\"" + sri("app/" + rel) + "\"", INDEX + " " + rel);
}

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

console.log(changed.length ? "Synced to build " + build + ": " + changed.join(", ") : "Already in sync at build " + build + ".");

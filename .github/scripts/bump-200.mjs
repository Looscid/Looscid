// Build 200: removes the Feed mode radios above the feed tabs, bumps LOOSCID_BUILD 199 -> 200 and writes the What's New entry.
// Sets the feed.js SRI in index.html. Run once by bump-200.yml, then sync-release.mjs. Does nothing if the build is already 200.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const CORE = "app/js/core.js", FEED = "app/js/feed.js", MORE = "app/js/more.js", INDEX = "app/index.html";
const rd = (p) => readFileSync(p, "utf8");
function once(text, from, to, label) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(label + ": expected 1 match, found " + n);
  return text.replace(from, () => to);
}

let core = rd(CORE);
const m = core.match(/const LOOSCID_BUILD = (\d+);/);
if (!m) throw new Error("core.js: LOOSCID_BUILD not found");
if (Number(m[1]) === 200) { console.log("Already at build 200. Nothing to do."); process.exit(0); }
if (Number(m[1]) !== 199) throw new Error("core.js: expected build 199, found " + m[1]);
core = once(core, "const LOOSCID_BUILD = 199;", "const LOOSCID_BUILD = 200;", "LOOSCID_BUILD");
core = core.replace(/const LOOSCID_RELEASED = "[^"]*";/, () => 'const LOOSCID_RELEASED = "' + new Date().toISOString() + '";');

let feed = rd(FEED);
feed = once(feed, "      , lh(FeedOrder, null)\n", "", "FeedOrder line");

const entry = [
  '  { version: LOOSCID_VERSION, build: 200, released: LOOSCID_RELEASED, title: LOOSCID_ROUND, codename: LOOSCID_CODENAME, notes: [',
  '    "Friends and Local are feed tabs again, and Federated is no longer a tab.",',
  '    "The Feed mode choices above the tabs are gone, so the tab strip is right at the top.",',
  '    "Each feed keeps its own sort controls under the tabs."',
  '  ] },',
  ''
].join("\n");
let more = rd(MORE);
more = once(more, "const LC_VERSION_HISTORY = [\n", "const LC_VERSION_HISTORY = [\n" + entry, "LC_VERSION_HISTORY");

const sri = (p) => "sha384-" + createHash("sha384").update(readFileSync(p)).digest("base64");
let index = rd(INDEX);
const re = /(<script src="js\/feed\.js\?v=[^"]*" integrity=")[^"]*(")/g;
const hits = (index.match(re) || []).length;
if (hits !== 1) throw new Error("index.html: feed.js script tag found " + hits);
index = index.replace(re, (s, a, b) => a + sri(FEED) + b);

writeFileSync(CORE, core);
writeFileSync(FEED, feed);
writeFileSync(MORE, more);
writeFileSync(INDEX, index);
console.log("Build 200 edits written: core.js, feed.js, more.js, index.html (feed.js SRI).");

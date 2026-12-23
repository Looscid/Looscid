// One-shot Build 200 fix: moves the Show friends (mutuals) switch from FeedTabs into FeedControls for Following,
// cache-busts feed.js in index.html and sets its SRI to the exact file. Run once by fix-200.yml; then sync-release.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FEED = "app/js/feed.js", INDEX = "app/index.html";
const rd = (p) => readFileSync(p, "utf8");
function once(text, from, to, label) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(label + ": expected 1 match, found " + n);
  return text.replace(from, () => to);
}
const sri = (p) => "sha384-" + createHash("sha384").update(readFileSync(p)).digest("base64");

const FOLLOW_NEW = "  if (tab === \"following\") return lh('div', { className: \"lc-feed-ctl\" }, sortPick(\"following\"), lh(ShowFriendsBox, null));";
let feed = rd(FEED);
if (feed.indexOf(FOLLOW_NEW) < 0) {
  feed = once(feed,
    '  if (mode === "menu") return lh(React.Fragment, null, lh(FeedMenuButton, { feed: feed }), feed === "following" ? lh(ShowFriendsBox, null) : null);',
    '  if (mode === "menu") return lh(React.Fragment, null, lh(FeedMenuButton, { feed: feed }));', "menu return");
  feed = once(feed,
    '  return lh(React.Fragment, null,\n    strip,\n    feed === "following" ? lh(ShowFriendsBox, null) : null);',
    '  return strip;', "tabs return");
  feed = once(feed,
    '  if (tab === "following") return lh(\'div\', { className: "lc-feed-ctl" }, sortPick("following"));',
    FOLLOW_NEW, "following controls");
  writeFileSync(FEED, feed);
  console.log("feed.js: Show friends moved into Following controls.");
} else {
  console.log("feed.js: already has Show friends under Following controls.");
}

const h = sri(FEED);
let idx = rd(INDEX);
const re = /(<script src="js\/feed\.js\?v=)[^"]*(" integrity=")[^"]*(")/g;
const hits = (idx.match(re) || []).length;
if (hits !== 1) throw new Error("index.html: feed.js script tag found " + hits);
idx = idx.replace(re, (m, a, b, c) => a + "7.54-ux3" + b + h + c);
writeFileSync(INDEX, idx);

const back = rd(INDEX).match(/js\/feed\.js\?v=[^"]*" integrity="([^"]*)"/);
if (!back || back[1] !== sri(FEED)) throw new Error("feed.js SRI mismatch after write");
console.log("feed.js SRI verified: " + h);

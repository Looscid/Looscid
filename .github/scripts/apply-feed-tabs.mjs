// One-shot: applies the Friends and Local feed tab edits to app/js/core.js and app/js/feed.js, then sets feed.js SRI in index.html.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const CORE = "app/js/core.js", FEED = "app/js/feed.js", INDEX = "app/index.html";
const rd = (p) => readFileSync(p, "utf8");

function once(text, from, to, label) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(label + ": expected 1 match, found " + n);
  return text.replace(from, () => to);
}
function dropLines(text, pred, min, max, label) {
  const lines = text.split("\n");
  const keep = lines.filter((l) => !pred(l));
  const n = lines.length - keep.length;
  if (n < min || n > max) throw new Error(label + ": expected " + min + " to " + max + " lines, found " + n);
  return keep.join("\n");
}

const FROM_MENU = `
// From: which networks the Local tab reads, and your area for it. A static menu. Mastodon and Bluesky are not read yet.
function FromMenu() {
  useFeedTick();
  const nets = Looscid.lcFedNets(), loc = Looscid.lcFedLocal ? Looscid.lcFedLocal() : null;
  const [asking, setAsking] = useState(false);
  const turnOn = function () {
    if (!navigator.geolocation) { announce("Location is not available on this device."); return; }
    setAsking(true);
    navigator.geolocation.getCurrentPosition(function (p) { setAsking(false); Looscid.lcSetFedLocal({ on: true, g: Looscid.lcGeohash(p.coords.latitude, p.coords.longitude, 5) }); announce("Local is on. Dreams near your area show here."); },
      function () { setAsking(false); announce("Couldn't get your area. Check location permission and try again."); }, { maximumAge: 600000, timeout: 15000 });
  };
  return lh('fieldset', { className: "lc-fed-nets lc-from" }, lh('legend', null, "From"),
    LC_FED_NETS.filter(function (n) { return !n.soon; }).map(function (n) {
      return lh('div', { key: n.id, className: "lc-chk-row" },
        lh('input', { type: "checkbox", id: "from-net-" + n.id, checked: nets.indexOf(n.id) >= 0, onChange: function (e) { Looscid.lcSetFedNet(n.id, e.target.checked); } }),
        lh('label', { htmlFor: "from-net-" + n.id }, n.label));
    }),
    loc ? lh('button', { type: "button", id: "local-off", className: "btn bgb lc-btn", onClick: function () { Looscid.lcSetFedLocal(null); announce("Local is off. Your area was removed from this device."); } }, "Turn off Local")
      : lh('button', { type: "button", id: "local-on", className: "btn bgb lc-btn", "aria-disabled": asking ? "true" : undefined, onClick: asking ? undefined : turnOn }, asking ? "Asking for your location..." : "Turn on Local (Dreams near you)"));
}
`;

let core = rd(CORE);
if (core.indexOf('{ id: "local", label: "Local"') >= 0) {
  console.log("Already applied: core.js has the Local tab. Nothing to do.");
  process.exit(0);
}
core = once(core,
  '  { id: "federated", label: "Federated", alias: ["federated", "fediverse", "network", "the network", "everyone"] },',
  '  { id: "friends", label: "Friends", alias: ["friends", "friend", "mutuals", "mutual"] },\n  { id: "local", label: "Local", alias: ["local", "nearby", "around me", "around you"] },',
  "LC_FEEDS_BASE");
core = dropLines(core, (l) => l.indexOf('if (Looscid.LC_FEED === "friends")') === 0, 1, 1, "friends redirect");
core = once(core, '/^(local|popular|latest)$/.test(Looscid.LC_FEED)', '/^(popular|latest)$/.test(Looscid.LC_FEED)', "local redirect");
core = dropLines(core, (l) => l.indexOf("try { localStorage.removeItem(LC_FED_LOCAL_KEY); }") >= 0, 1, 1, "fed local cleanup");

let feed = rd(FEED);
feed = once(feed,
  '  const wantPub = tab === "federated" && nets.indexOf("nostr") >= 0 && !!Looscid.lcNostr;\n  const pubKey = wantPub ? "all" : "";',
  '  const loc = (Looscid.lcFedLocal && Looscid.lcFedLocal()) || null; // Local: your rough area (a 5-letter geohash)\n  const wantPub = tab === "local" && !!loc && nets.indexOf("nostr") >= 0 && !!Looscid.lcNostr;\n  const pubKey = wantPub ? "g:" + loc.g : "";',
  "wantPub");
feed = once(feed,
  '(tab === "for you" || (tab === "federated" && nets.indexOf("looscid") >= 0)) && !!Looscid.lcNet',
  'tab === "for you" && !!Looscid.lcNet', "wantSrv");
feed = once(feed,
  'tab==="federated" && !nets.length ? "Pick at least one network in Settings, Customization, Feeds."',
  'tab==="local" && !loc ? "Turn on Local in the From menu to see Dreams near you."', "empty state");
feed = once(feed,
  'if (tab === "federated") return lh(FederatedControls, { pubState: pubState, sortPick: sortPick });',
  'if (tab === "local") return lh(\'div\', { className: "lc-feed-ctl" }, lh(FromMenu, null), sortPick("local"));', "FeedControls");
feed = once(feed,
  '  else if (tab === "federated") {',
  '  else if (tab === "friends") list = lcSortDreams(raw.filter(function (d) { return !!d.user && !!o.friends && o.friends.has(d.user.id); }), Looscid.lcFeedSort("following"));\n' +
  '  else if (tab === "local") {\n    const near = Looscid.lcFedLocal ? Looscid.lcFedLocal() : null;\n    list = !near ? [] : lcSortDreams((o.pub || []).filter(function (d) { return !!d.g && String(d.g).indexOf(near.g.slice(0, 4)) === 0; }), "latest");\n  }\n' +
  '  else if (tab === "federated") {', "lcFeedVisible");
feed = once(feed, "})(window.Looscid = window.Looscid || {});", FROM_MENU + "\n})(window.Looscid = window.Looscid || {});", "feed end");

writeFileSync(CORE, core);
writeFileSync(FEED, feed);

const h = "sha384-" + createHash("sha384").update(readFileSync(FEED)).digest("base64");
let idx = rd(INDEX);
const re = /(<script src="js\/feed\.js\?v=[^"]*" integrity=")[^"]*(")/g;
const hits = (idx.match(re) || []).length;
if (hits !== 1) throw new Error("feed.js script tag found " + hits);
idx = idx.replace(re, (m, a, b) => a + h + b);
writeFileSync(INDEX, idx);
console.log("Edited core.js and feed.js. feed.js SRI set to " + h);

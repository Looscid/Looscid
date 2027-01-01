/*
 * LOOSCID: SETTINGS, MORE MENU, LOOSCIDID IDENTITY + "IS THIS YOU?" REFACTOR BUNDLE
 * Prepared for Carter (Sakana AI handoff). Source: looscid/app/js/core.js and looscid/docs/dev/IDEAS.md.
 * This is a READ-ONLY extraction of the current code, plus a proposed scaffold at the end (marked PROPOSED).
 * Nothing here has been executed or merged into the app. Line numbers refer to core.js as extracted.
 *
 * CONTENTS
 *  Part A  Settings index, search and routing        (core.js ~2261-2330)
 *  Part B  More menu (MainMenu, the Profile tab)       (core.js ~3216-3340 and tab bar ~2633)
 *  Part C  LooscidID identity storage and chooser      (core.js ~3916-4440)
 *  Part D  Nostr key panel (NostrKeySection / NostrPanel) (core.js ~4081-4140)
 *  Part E  Local profile (display name, handle)        (core.js ~2643-2735)
 *  Part F  Roadmap entries (IDEAS.md) about settings, profiles, accounts, keys, identity
 *  Part G  PROPOSED: "Is this you?" import confirmation + Settings replaces More (scaffold)
 *
 * NOTE: the app is React (no JSX build step; `lh` is the createElement helper). Keep the file as
 * reference source; do not load it as-is. Read the real files for exact context.
 */

/* ===================== PART A: Settings index, search, routing (core.js) ===================== */
function lcSettingIndex() {
  const out = [];
  LC_SET.forEach(function (d) {
    if (d.k === "findPubky" || d.k === "brailleStyle") return;
    if (d.k === "unspeakable") { out.push({ l: "Unspeakable characters", w: (d.al || []).join(" ") + " heading character", where: "Settings, Customization, Appearance, Heading character", page: "settings_cz_theme", focus: "set-uschar-h" }); return; }
    const sp = LC_AUDIO_KEYPAGE[d.k] ? [LC_AUDIO_KEYPAGE[d.k]] : LC_SECTION_PAGE[d.s]; if (!sp) return;
    const sec = LC_SECTIONS[d.s];
    const id = d.k === "earconVolume" ? "a11y-volume" : (d.old ? "a11y-" : "set-") + d.k;
    const ac = LC_AUDIO_KEYPAGE[d.k] ? LC_AUDIO_CATS.find(function (c) { return c.page === LC_AUDIO_KEYPAGE[d.k]; }) : null;
    if (ac) { out.push({ l: d.l, w: (d.al || []).join(" ") + " sound audio", where: "Settings, Earcons, " + ac.l, page: ac.page, focus: id }); return; }
    // Build 150 (#56): Pitch cues moved from the Verbosity tab to the Speech tab (same settings, same storage).
    if (d.pc) { out.push({ l: d.l + " pitch cue", w: (d.al || []).join(" ") + " pitch cue cues", where: "Settings, Accessibility, Sense, " + lcSrName("speech"), page: "settings_a11y_sr", tab: "speech", focus: id }); return; }
    if (d.k === "pitchCues") { out.push({ l: d.l, w: (d.al || []).join(" ") + " " + (d.g || ""), where: "Settings, Accessibility, Sense, " + lcSrName("speech"), page: "settings_a11y_sr", tab: "speech", focus: id }); return; }
    out.push({ l: d.l, w: (d.al || []).join(" ") + " " + (d.g || ""), where: sec.where + (sp[1] ? ", " + lcSrName(sp[1]) : (sec.t && sec.where.indexOf(sec.t) < 0 ? ", " + sec.t : "")), page: sp[0], tab: sp[1], focus: id,
      priv: sp[0] === "settings_privacy" ? (d.s === "filters" ? "blocked" : d.s === "pchats" ? undefined : d.s) : undefined, privTab: d.s === "filters" ? "words" : undefined });
    // Nov 9 2026 (Carter: the same setting can live in 2 places): What Cherry can see is also on Cherry's own screen. Same
    // switch, same saved choice, so Search lists both places.
    if (d.s === "pcherry") out.push({ l: d.l, w: (d.al || []).join(" ") + " cherry privacy", where: "Settings, Customization, Cherry, Cherry", page: "settings_ai_cherry", focus: id });
  });
  // NexOS apps (round 5): each opens inside Looscid.
  LC_NEXOS_APPS.forEach(function (a) { out.push({ l: a.name, w: "app apps nexos " + a.id + " " + a.sub, where: "Apps", page: "nexos_app", data: a }); });
  LC_FIND_STATIC.forEach(function (x) {
    const c = LC_A11Y_PAGE[x.page];
    out.push(Object.assign({ where: x.where || (c ? "Settings, Accessibility, " + c.l + (x.tab ? ", " + lcSrName(x.tab) : "") : "Settings") }, x));
  });
  // Round 7.37 (#175): every page and sub-page is a result too (Vision, Appearance, Speech, Blocked...), with its path.
  const pageGroups = [["Settings, Accessibility", LC_A11Y_CATS.filter(function (c) { return !c.hide; })],
    ["Settings, Customization", (Looscid.LC_CZ_CATS || []).filter(function (c) { return /^settings_cz_(theme|feeds|menu|posting|media)$/.test(c.page); })],
    ["Settings, Cherry", Looscid.LC_AI_CATS || []], ["Settings, Earcons", LC_AUDIO_CATS]];
  pageGroups.forEach(function (g) { g[1].forEach(function (c) {
    if (out.some(function (e) { return e.page === c.page && !e.focus && !e.tab && e.l === c.l; })) return;
    out.push({ l: c.l, w: (c.sub || "") + " " + (c.old || ""), where: g[0], page: c.page }); }); });
  (Looscid.LC_SR_TABS || []).forEach(function (t) { out.push({ l: lcSrName(t[0]), w: "sense screen reader " + t[0], where: "Settings, Accessibility, Sense", page: "settings_a11y_sr", tab: t[0], isPage: true }); });
  (Looscid.LC_PRIV_SECS || []).forEach(function (p) { out.push({ l: p[1], w: "privacy " + (p[2] || ""), where: "Settings, Privacy & Security", page: "settings_privacy", priv: p[0], isPage: true }); });
  // Oct 31 2026: the key and login pages lived in Security. Nov 8 2026: they live in Privacy & Security now, and the search
  // says so ("Login methods, Settings, Privacy & Security"); Back from them goes there too (from: "privsec").
  (Looscid.LID_TABS || []).forEach(function (t) { if (t[0] === "keys" || t[0] === "home") return; const par = (Looscid.LID_PARENT || {})[t[0]]; out.push({ l: t[1], w: "looscidid account " + t[0] + (t[0] === "methods" ? " connected apps" : "") + (t[0] === "security" ? " security key passcode password login secret nsec backup sign in sign out server session" : ""), where: par === "privsec" ? "Settings, Privacy & Security" : "Settings, LooscidID", page: "settings_account", data: par === "privsec" ? { tab: t[0], from: "privsec" } : { tab: t[0] }, isPage: true }); });
  out.forEach(function (e) { e.where = lcIosWhere(e.where); if (e.page && !e.focus && !e.reset) e.isPage = true; });
  return out;
}
// Round 7.37 (#175): words people use for the same thing. They only help matching and are never shown.
const LC_SET_SYN = { notification: "alerts", notifications: "alerts", push: "alerts", messages: "chats", message: "chats", dm: "chats", dms: "chats",
  sounds: "earcons", sound: "earcons", audio: "earcons", beeps: "earcons", beep: "earcons", voiceover: "sense", talkback: "sense", nvda: "sense",
  dark: "appearance", theme: "appearance", themes: "appearance", colors: "appearance", colours: "appearance", font: "text size", bigger: "text size",
  account: "looscidid", profile: "looscidid", login: "looscidid", saved: "liked", post: "dream", posts: "dreams", block: "blocked", seizure: "flash",
  flashing: "flash", shortcuts: "keyboard", update: "updates", version: "updates", customizability: "customization", intelligence: "cherry", ai: "cherry",
  order: "settings order", reorder: "order", help: "help center" };
// Old names, so paths match where things live now (they are the same pages and keys; only the names and places changed).
function lcIosWhere(w) {
  let s = String(w || "");
  s = s.replace(/^Settings, (Privacy|Security)(?! &)/, "Settings, Privacy & Security") // Nov 8 2026: one Privacy & Security screen
    .replace(/^Settings, Customizability/, "Settings, Customization").replace(/^Settings, Intelligence/, "Settings, Cherry")
    .replace(/^Settings, Customization, Theme and colors/, "Settings, Customization, Appearance").replace(/^Settings, Customization, Feeds and home/, "Settings, Customization, Feeds")
    // Nov 9 2026 (Carter approved item 10): Media is "Media and translation" again, so it doesn't read like Privacy & Security's Media and content.
    .replace(/^Settings, Customization, Media(?! and translation)/, "Settings, Customization, Media and translation")
    .replace(/^Settings, Accessibility, Motion and seizure/, "Settings, Accessibility, Motion").replace(/^Settings, Accessibility, Motor and switch/, "Settings, Accessibility, Motor")
    .replace(/^Settings, Accessibility, Commandbar/, "Settings, General, Commandbar").replace(/^Settings, Keyboard shortcuts/, "Settings, General, Keyboard")
    .replace(/^Settings, Settings backup/, "Settings, LooscidID, Your data").replace(/^Settings, Looscid Labs/, "Settings, General, Labs")
    .replace(/^Settings, Tab Bar/, "Settings, Customization, Tab Bar").replace(/^Settings, Profile Tabs/, "Settings, Customization, Profile Tabs")
    .replace(/^About Looscid/, "Settings, General, About").replace(/^Alerts tab, Messages/, "Settings, Chats").replace(/^Alerts tab, Alerts settings/, "Settings, Alerts").replace(/^Alerts tab$/, "Settings")
    // Nov 8 2026 (Carter): Cherry's settings moved into Customization, and Chats' one setting lives in Privacy & Security.
    .replace(/^Settings, Cherry/, "Settings, Customization, Cherry").replace(/^Settings, Chats/, "Settings, Privacy & Security, Chats");
  return s;
}
Looscid.lcIosWhere = lcIosWhere;
function lcFindSettings(q) {
  const words = lcNorm(q).split(" ").filter(Boolean); if (!words.length) return [];
  const scored = [];
  const has = function (hay, w) { if (hay.indexOf(w) >= 0) return true; const s = LC_SET_SYN[w]; return !!(s && hay.indexOf(s) >= 0); };
  lcSettingIndex().forEach(function (e) {

/* ----- Settings search data (core.js ~2148-2260, the entries that touch LooscidID, Nostr key, profile) ----- */
  { l: "Accessibility", w: "a11y categories", page: "settings_accessibility", where: "Settings" },
  { l: "Sense", w: "sense screen reader and braille voiceover talkback nvda speech braille", page: "settings_a11y_sr", where: "Settings, Accessibility" },
  { l: "LooscidID", w: "account profile login methods security nostr mastodon bluesky funkwhale hubzilla friendica rem bridges data", page: "settings_account", where: "Settings" },
  { l: "Alerts", w: "alerts settings notification settings notifications push quiet hours alert types sound who can trigger categories order inbox tabs", page: "settings_notifications", where: "Settings" },
  { l: "Privacy & Security", w: "privacy security permissions muted words blocked keys passcode backup login methods", page: "settings_privacy", where: "Settings" },
  { l: "Nostr key", w: "nostr key nsec npub passcode signer relays create key secret key dream on nostr", page: "settings_account", data: { tab: "keys", from: "privsec" }, focus: "nostr-key-h", where: "Settings, Privacy & Security, Keys and IDs" },
  (Looscid.LID_TABS || []).forEach(function (t) { if (t[0] === "keys" || t[0] === "home") return; const par = (Looscid.LID_PARENT || {})[t[0]]; out.push({ l: t[1], w: "looscidid account " + t[0] + (t[0] === "methods" ? " connected apps" : "") + (t[0] === "security" ? " security key passcode password login secret nsec backup sign in sign out server session" : ""), where: par === "privsec" ? "Settings, Privacy & Security" : "Settings, LooscidID", page: "settings_account", data: par === "privsec" ? { tab: t[0], from: "privsec" } : { tab: t[0] }, isPage: true }); });

/* ----- Settings top list used by the More menu (core.js ~3129-3160) ----- */
      { icon:"Notifications", label:"Alerts", sub:"Likes, replies, mentions, follows", badge:unreadNotifs, action(){onClose();lcSetAlertsTab("all", true);goRoot("alerts");} },
      { icon:"Messages", label:"Chats",         sub:"Private messages",         badge:unreadMsgs,   action(){onClose();lcSetInboxView("chats", true);goRoot("alerts");} },
    ]},

    { id:"settings", emoji:"Settings", label:"Settings", top: true,
      // Round 7.37 (#176, Carter Oct 26 2026: "We going full Apple Mode"): Settings is laid out like iOS Settings. Search on
      // top, your LooscidID card, then short grouped lists: every row is one short name that opens its own page, and each
      // group has a short footer. No values in row names. Keyboard shortcuts, Settings backup, Looscid Labs and Reset moved
      // into General; Tab Bar and Profile Tabs into Customization (was Customizability); Intelligence is now Cherry.
      // The order can be changed in Customization, Settings Order (Default, Alphabetical or Custom).
      items:[
      // Touch-style settings (Carter, Oct 30 2026 7:42 PM, "Yea to all"): one short list, most-used first, like a braille
      // notetaker's options menu. Accessibility (Sense is its first row) leads; LooscidID moved down beside General.
      { id:"accessibility", grp:"you", icon:"Accessibility", label:"Accessibility", action(){onClose();navigate("settings_accessibility");} },
      { id:"earcons", grp:"talk", icon:"Audio", label:"Earcons", action(){onClose();navigate("settings_audio");} },
      { id:"alerts", grp:"talk", icon:"Alerts", label:"Alerts", action(){onClose();navigate("settings_notifications");} },
      // Nov 8 2026 (Carter, 8:44 and 8:45 PM): the Chats row is gone. Its one setting, Who can message me, was already in
      // Privacy & Security, Permissions (the same saved choice), and Chats' old ways in open it there (MessageSettings).
      // Nov 8 2026 (Carter: "Privacy is in security like iOS"): one Privacy & Security row, like iOS. Its id stays "privacy",
      // so a custom Settings Order keeps its place.
      { id:"privacy", grp:"you", icon:"Privacy", label:"Privacy & Security", action(){onClose();try { sessionStorage.removeItem("looscid_priv_open"); } catch (e) {} navigate("settings_privacy");} },
      // Nov 8 2026 (Carter, 8:47 PM: "Yes for both"): Rem's own screen is a row inside LooscidID (js/more.js), not here.
      { id:"customization", grp:"you", icon:"Customizability", label:"Customization", action(){onClose();navigate("settings_customizability");} },
      // Nov 8 2026 (Carter, 8:44 PM: "Customization. ... Cherry also live there"): Cherry's settings are a row in Customization
      // now (LC_CZ_CATS), not a top-level row; the same screen, and Back from it goes to Customization.
      { id:"looscidid", grp:"id", icon:"LooscidID", label:"LooscidID", sub:"Profile, Bridges, Rem and your data", action(){onClose();navigate("settings_account");} },
      // Oct 31 2026 (Carter, 11:28 PM) Security had its own row under the LooscidID card, and LooscidID had a Security row
      // too. Nov 8 2026 (Carter: "We have a security in 2 place"): both are gone; your key, passcode, login methods, backup
      // file, Rem, devices and Security checkup are in Privacy & Security now (the row above).
      { id:"general", grp:"gen", icon:"Settings", label:"General", action(){onClose();navigate("settings_general");} },
      { id:"helpcenter", grp:"help", icon:"Help", label:"Help Center", action(){onClose();navigate("helpcenter");} },
      // Round 7.38 (Carter, Oct 26 2026 5:21 PM: "Logout should also be in the Settings menu", one word, like Login): the
      // last row, in its own group, like iOS's Sign Out. It runs the same Logout as your profile's More button and asks first.
      { id:"logout", grp:"logout", icon:"Logout", label:"Logout", danger:true, action(){onClose();lcOpenLogout();} },
    ]},
    // Part 34a (2three1y, Oct 12 4:38 PM: "the More tab holds ONLY Looscid features"): About Looscid and Social moved to

/* ===================== PART B: More menu and Profile tab ===================== */
/* Profile tab is the tab with id 'more' (core.js ~2633). Label change to Settings is PROPOSED in Part G. */
const NAV = [
  {id:"feed",    l:"Home",     icon:"Home",  badge:0},
  {id:"discover",l:"Discover", icon:"Srch",  badge:0},
  {id:"create",  l:"Create",   icon:"Pls",   isCreate:true},
  {id:"alerts",  l:"Inbox",    icon:"Bell",  badge:6}, // Round 7.17 (#149): the Alerts tab is Inbox; its id stays "alerts"
  {id:"more",    l:"Profile",  icon:"Usr",   badge:0}, // Round 7.14 (Carter, Oct 24 2026): the More tab is Profile; its id stays "more"
];
Looscid.NAV = NAV;
/* --- LOCAL PROFILE --------------------------------------------------------
   No accounts and no server: the profile lives only on this device, in
   localStorage. The app opens straight away with a default profile; the
   name can be changed in Settings > LooscidID.
   Login methods (Nostr, Mastodon, Bluesky) attach to it later (see docs/dev/NOSTR_ARCHITECTURE.md) and would

function MainMenu({ onClose, navigate, goRoot, prefs, unreadNotifs, unreadMsgs, appDreams, initOpen, initFocus }) {
  const pos = (prefs.menu || {}).pos || "bottom";
  const likedCount = lcLikedItems().length; // build 147: one Liked store
  const totalAlerts = unreadNotifs + unreadMsgs;
  // Round 6.6: the Projects section remembers whether you left it open (looscid_more_projects_open, in the settings backup).
  const [open, setOpen] = useState(() => Object.assign(Looscid.lcProjectsOpen && Looscid.lcProjectsOpen() ? {projects: true} : {}, initOpen ? {[initOpen]: true} : {}));
  // Back from a Settings screen reopens this menu on the item it came from.
  useEffect(() => {
    // Build 150 (#60): Back from Liked or your profile reopens More on the button that opened it (focus "#more-liked").
    if (!initOpen && initFocus && initFocus.charAt(0) === "#") { const t0 = setTimeout(() => { const el = document.getElementById(initFocus.slice(1)); if (el) el.focus(); }, 30); return () => clearTimeout(t0); }
    if (!initOpen) return;
    const t = setTimeout(() => {
      const body = document.getElementById("msec-" + initOpen);
      const item = body && initFocus ? Array.from(body.querySelectorAll(".mitem")).find(b => Looscid.lcAL(b) === initFocus) : null;
      const el = item || document.querySelector('button.msec-toggle[aria-controls="msec-' + initOpen + '"]') || document.getElementById("msec-btn-" + initOpen) || (LC_MORE_MOVED[initOpen] ? document.getElementById("msec-btn-" + LC_MORE_MOVED[initOpen]) : null);
      if (el) el.focus();
    }, 30);
    return () => clearTimeout(t);
  }, []);
  const toggle = id => { const v = !open[id]; if (id === "projects" && Looscid.lcProjectsSetOpen) Looscid.lcProjectsSetOpen(v); setOpen(o => ({...o, [id]: v})); };
  const isOpen = id => !!open[id]; // default closed

  const SECTIONS = lcMoreSections({ onClose: onClose, navigate: navigate, goRoot: goRoot, unreadNotifs: unreadNotifs, unreadMsgs: unreadMsgs });

  return React.createElement('div', {
    className:"menu-ov",
    onClick:e=>{if(e.target===e.currentTarget)onClose();},
    role:"dialog","aria-modal":"true","aria-label":"More",
    // Build 150 (#62): Escape closes More like every other menu and dialog; focus goes back to the More button.
    onKeyDown:e=>{ if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); onClose(); } },
  },
    React.createElement('div', {className:"menu-sh "+(pos==="top"?"from-top":"from-bot")},

      React.createElement('button', Object.assign({type:"button",className:"mclose-btn mclose-top",onClick:onClose}, lcCloseProps("menu")), "Close"),
      // Build 147 (2three1y): View your profile, near the top of More.
      React.createElement('button', {type:"button", id:"more-view-profile", className:"lc-more-profile", onClick:function(){ onClose(); navigate("profile"); }}, React.createElement('span', null, "View your profile")),
      // Build 148 (2three1y): Liked is a place in More, not a bottom tab.
      React.createElement('button', {type:"button", id:"more-liked", className:"lc-more-profile", onClick:function(){ onClose(); navigate("liked"); }}, React.createElement('span', null, "Liked")),
      // Part 35 (2three1y, Oct 12 4:46-4:50 PM): Commandbar lives in More only, as one plain button. Control+K (Command+K)
      // keeps working everywhere.
      React.createElement('button', {type:"button", id:"more-open-cmd", className:"lc-more-profile", onClick:function(){ onClose(); setTimeout(function () { if (Looscid.LC_OPEN_CMD) Looscid.LC_OPEN_CMD(); }, 60); }}, React.createElement('span', null, "Open Commandbar")),

      React.createElement('ul', {className:"mlist msec-list", role:"list"}, SECTIONS.filter(function (s) { return !s.hideInMenu; }).map(function(s) {
        // Part 32: list items holding plain controls, never headings. Part 40 (#67): each section is a link to its own
        // page (Help stays a pop-up menu, #71). The link has a real address (#69), and Enter or a tap opens the page here.

/* MainMenu title strings (core.js ~9580-9620) */
      alerts:   "Inbox",
      profile:  (authUser && authUser.displayName) ? authUser.displayName : "Profile",
      dp:       pdata ? (pdata.name || "Profile") : "Profile",
      lists:    pdata && pdata.list ? ((lcListGet(pdata.list) || {}).name || "Lists") : "Lists",
      settings: lcMoreTitle("settings", "Settings"),
      more_discover: "Discover", more_apps: "Apps", more_create: "Create", more_alerts: "Inbox", more_projects: "Projects",
      settings_account: "LooscidID",
      settings_labs: "Labs",
      settings_notifications: "Alerts",
      settings_privacy: "Privacy & Security",
      settings_rem: "Rem",
      settings_about: "About",
      settings_social: "Social",
      feedback: "Send Feedback",
      drafts: "Drafts",
      more: "More",
      about: "About",
      terms: "Terms",

/* ===================== PART C: LooscidID identity storage and chooser ===================== */
const LID_IDENTITY_KEY = "looscid_identity";
Looscid.LID_IDENTITY_KEY = LID_IDENTITY_KEY;
const LID_NOSTR_SK_KEY = "looscid_nostr_sk"; // before build 150 it had the old prefix (moved by lcRenameOld at startup)
Looscid.LID_NOSTR_SK_KEY = LID_NOSTR_SK_KEY;
function getIdentity() { try { return JSON.parse(localStorage.getItem(LID_IDENTITY_KEY) || "null"); } catch (e) { return null; } }
function setIdentity(v) {
  try { if (v) localStorage.setItem(LID_IDENTITY_KEY, JSON.stringify(v)); else localStorage.removeItem(LID_IDENTITY_KEY); } catch (e) {}
  if (v && v.provider === "nostr") addMethod({ provider: "nostr", publicId: v.npub || v.pubkey, how: v.method === "nip07" ? "signer extension" : "key on this device", nostrMethod: v.method });
  return v;
}

function LooscidIDChooser({ onDone, onLocal, headingLevel, from, localLabel }) {
  const [pick, setPick] = useState("nostr");
  const prov = ID_PROVIDERS.find(function (p) { return p.id === pick; });
  return lh('div', { className: "lid-chooser" },
    lh(headingLevel === 1 ? 'h1' : 'h2', { className: "lid-sub" }, "Add a login method now, or later in Settings, LooscidID"),
    lh('p', { className: "lid-help" }, "Your LooscidID is ready. Link Nostr, Mastodon and the fediverse, Bluesky, Funkwhale or Hubzilla to log in with it. This is optional."),
    lh(MenuPopupButton, { id: "lid-provider", label: "Login method", value: pick, items: ID_PROVIDERS.filter(function (p) { return p.status === "ready"; }), prefix: "Login with ",
      onSelect: function (v) { setPick(v); const p = ID_PROVIDERS.find(function (x) { return x.id === v; }); announce(p.name + " selected"); } }),
    lh(LcFindMeSwitch, { provider: prov.id }),
    lh(prov.Panel, { onDone: onDone, from: from }),
    onLocal && lh('button', { type: "button", className: "btn bgb lid-wide", onClick: onLocal }, localLabel || "Skip for now, add one later in LooscidID"));
}
/* --- First-run onboarding (2three1y's intro copy) --------------------------- */
const LID_TOPICS = [
  { id: "tech", name: "Tech", subs: ["AI", "Apple", "Machine learning", "Anthropic", "OpenAI", "Open source", "Accessibility tech"] },
  { id: "sports", name: "Sports", subs: ["Basketball", "Soccer", "Football", "Baseball", "Esports"] },
  { id: "music", name: "Music", subs: ["Hip hop", "Hyperpop", "Electronic", "Pop", "Music production"] },
  { id: "gaming", name: "Gaming", subs: ["Nintendo", "PlayStation", "Xbox", "PC gaming", "Accessible games"] },
  { id: "accessibility", name: "Accessibility", subs: ["Blind and low vision", "Screen readers", "Braille", "Deaf and hard of hearing", "Disability community"] },
  { id: "decentralization", name: "Decentralization", subs: ["Nostr", "Pubky", "Fediverse", "Bluesky", "Privacy"] },

/* ===================== PART D: Nostr key panel (NostrKeySection) ===================== */
/* NostrPanel is the Nostr key section. Import (usePasted) calls Looscid.lcNostr.importKey, then fetchOwn. */
function NostrPanel({ onDone }) {
  const hasExt = typeof window !== "undefined" && !!window.nostr && typeof window.nostr.getPublicKey === "function";
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [created, setCreated] = useState(null);   // {nsec, npub}
  const [showPaste, setShowPaste] = useState(false);
  const [paste, setPaste] = useState("");
  // Security pass: creating or entering a key asks for a passcode first (or an explicit "without a passcode").
  const [step, setStep] = useState(null); // null | "create"
  const [pass, setPass] = useState(""); const [pass2, setPass2] = useState(""); const [noPass, setNoPass] = useState(false);
  const savedHead = useRef(null);
  const fail = function (t, focusId) { setMsg(t); announce(t, "error"); setBusy(false); if (focusId) setTimeout(function () { const el = document.getElementById(focusId); if (el) el.focus(); }, 30); };
  useEffect(function () { if (created && savedHead.current) savedHead.current.focus(); }, [created]);

  const useExtension = async function () {
    setBusy(true); setMsg("");
    try {
      const pk = await window.nostr.getPublicKey();
      if (typeof pk !== "string" || !/^[0-9a-f]{64}$/i.test(pk)) return fail("Your signer extension didn't share a valid public key.");
      let npub = null; try { const NT = await loadNostrTools(); npub = NT.nip19.npubEncode(pk.toLowerCase()); } catch (e) {}
      // Build 152 fix: a key this replaces goes through js/nostr.js dropKey, so no sign-in stays sealed to it.
      const so = lcNostrSignedOut(Looscid.lcNostr && Looscid.lcNostr.dropKey ? Looscid.lcNostr.dropKey() : []);
      setStoredNostrSk(null);
      setIdentity({ provider: "nostr", method: "nip07", pubkey: pk.toLowerCase(), npub: npub, at: Date.now() });
      setBusy(false); announce("Logged in with your Nostr signer extension" + (so ? ". " + so : ""));
      onDone("Logged in with your Nostr signer extension." + (so ? " " + so : ""));
    } catch (e) { fail("Your signer extension said no, or was closed. Nothing was saved."); }
  };
  const createKey = async function () {
    const bad = lcPassCheck(pass, pass2, noPass); if (bad) return fail(bad.t, "lid-new-" + bad.field);
    setBusy(true); setMsg("");
    if (!Looscid.lcNostr) return fail(lcNostrToolsMsg(new Error("load")));
    const r = await Looscid.lcNostr.createKey(noPass ? "" : pass, { noPasscode: noPass });
    if (r.err) return fail(r.err, r.field ? "lid-new-pass" : null);
    setPass(""); setPass2("");
    setCreated({ nsec: r.nsec, npub: r.npub, locked: !noPass, signedOut: r.signedOut || "" });
    setBusy(false);
  };
  const usePasted = async function () {
    const v = (paste || "").trim();
    if (!v) return fail("Paste your nsec key first.", "lid-nsec-paste");
    const enc = /^ncryptsec1/i.test(v); // a key that already has its own passcode: the field is that passcode
    if (!enc && Looscid.lcNostr && Looscid.lcNostr.isCurrentKey && await Looscid.lcNostr.isCurrentKey(v)) return fail("That's already your key.", "lid-nsec-paste"); // Round 6 fixes: before the passcode
    const bad = enc ? (pass ? null : { t: "That key is locked with a passcode. Type its passcode in the Passcode field.", field: "pass" }) : lcPassCheck(pass, pass2, noPass);
    if (bad) return fail(bad.t, "lid-paste-" + bad.field);
    setBusy(true);
    if (!Looscid.lcNostr) return fail(lcNostrToolsMsg(new Error("load")));
    const r = await Looscid.lcNostr.importKey(v, (noPass && !enc) ? "" : pass, { noPasscode: noPass && !enc });
    if (r.err) return fail(r.err, r.field ? "lid-paste-pass" : "lid-nsec-paste");
    setPaste(""); setPass(""); setPass2(""); setBusy(false);
    const so = r.signedOut ? " " + r.signedOut : "";
    announce("Logged in with your Nostr key" + (so ? "." + so : ""));
    onDone((noPass ? "Logged in with your Nostr key. It's saved only on this device, without a passcode." : "Logged in with your Nostr key. It's saved only on this device, locked with your passcode.") + so);
    // Oct 31 2026: on a new device, bring your Dreams and replies back from Nostr right away (it waited for the next reload).
    if (Looscid.lcNostr.fetchOwn) Looscid.lcNostr.fetchOwn().then(function (f) { const n = f ? (f.added || 0) + (f.replies || 0) : 0;
      if (n) setTimeout(function () { announce("Found " + fmt(n) + (n === 1 ? " of your Dreams" : " of your Dreams and replies") + " on Nostr."); }, 2500); }, function () {});
  };
  const pasteRef = useEnterSubmit(usePasted);

  if (created) return lh('div', { className: "lid-panel" },

/* Reset of the Nostr key from Settings (core.js 1967-1980) */
  keys: { l: "Keys and IDs", danger: true, items: function () { return [{ id: "nostrKey", l: "Nostr key on this device", danger: true, run: lcResetNostrKey }, { id: "identity", l: "LooscidID on this device", danger: true, run: lcLsDel([LID_IDENTITY_KEY]) }]; } },
};
Looscid.LC_RESET_G = LC_RESET_G;
// Build 152 fix: Reset removes the key the same safe way as "Remove key from this device" (js/nostr.js forget, which goes
// through dropKey): sign-ins sealed to it go back to plain storage when it's unlocked, or are signed out when it's locked.
// Returns what it signed out, for the Reset announcement.
function lcResetNostrKey() {
  const N = Looscid.lcNostr; let r = null;
  try { if (N && N.forget) r = N.forget(); } catch (e) {}
  try { setStoredNostrSk(null); } catch (e) {}
  return r && r.signedOut ? r.signedOut : "";
}
const LC_RESET_SECTIONS = [
  ["accessibility", "Accessibility", ["vision", "sr_general", "sr_speech", "verbosity", "sr_braille", "hearing", "motion", "terminal", "motor"]],

/* ===================== PART E: Local profile ===================== */
const LOCAL_PROFILE_KEY = "looscid_local_profile";
Looscid.LOCAL_PROFILE_KEY = LOCAL_PROFILE_KEY;
// Sanitize input  strip dangerous characters
/* Nov 1 2026 (Carter, 8:51 AM: "no limit on any text fields"; 8:54 AM: "If you enable it you can fully customize the limit
   plus which textfields get it"): Custom character limits, in Settings, Customization, Dreaming. Off (the default): every
   field keeps its usual limit, exactly as before. On: each field below has its own switch; a field with its switch on uses
   your number, or no limit when the number is blank. Saved on this device as looscid_char_limits:
   { on, fields: { <id>: { on, max } } } (max null = no limit), and in the settings backup.
   The one hard limit: usernames stop at 64, because profile links (/@username) only work up to 64. */
const LC_CHAR_LIMITS_KEY = "looscid_char_limits";
const LC_CHAR_FIELDS = [
  { id: "name", l: "Name", def: 40 }, { id: "username", l: "Username", def: 30, hard: 64 }, { id: "bio", l: "Bio", def: null },
  { id: "website", l: "Website", def: 200 }, { id: "linkName", l: "Link names", def: 40 }, { id: "linkUrl", l: "Link addresses", def: 200 },
  { id: "dream", l: "Dreams and replies", def: null, usual: "the Character limit switch above", note: "Some Nostr relays turn away very long Dreams (many stop around 64 KB)." },
  { id: "listName", l: "List names", def: 60 }, { id: "note", l: "Notes on profiles", def: 500 }, { id: "circleName", l: "Circle names", def: 40 },
  { id: "sectionName", l: "Section names (Sense)", def: 30 }];
function lcCharLimits() { const v = lcJsonLs(LC_CHAR_LIMITS_KEY, null) || {}; return { on: !!v.on, fields: v.fields && typeof v.fields === "object" ? v.fields : {} }; }
function lcCharLimitsSave(v) { try { localStorage.setItem(LC_CHAR_LIMITS_KEY, JSON.stringify({ on: !!v.on, fields: v.fields || {} })); } catch (e) {} try { window.dispatchEvent(new CustomEvent("looscid:limits")); } catch (e) {} }
function makeLocalProfile(name) {
  const display = lcCap(sanitizeInput(name || "") || "Dreamor", "name");
  const slug = display.toLowerCase().replace(/[^a-z0-9_]+/g, "").slice(0, 30) || "dreamor";
  const initials = display.split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0, 2).toUpperCase() || "D";
  return {
    uid: "local-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    isLocal: true, isGuest: false,
    displayName: display, name: display, handle: "@" + slug, initials: initials,
    color: "#6d28d9", bio: "", email: "", emailVerified: false, photoURL: null,
    joined: new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" }),
    createdAt: Date.now(),
  };
}
function saveLocalProfile(p) { try { localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(p)); } catch (e) {} return p; }
function getLocalProfile() {
  try {
    const p = JSON.parse(localStorage.getItem(LOCAL_PROFILE_KEY) || "null");
    return p && p.uid && p.displayName ? p : null;
  } catch (e) { return null; }
}
// Mirror the local profile into ME so posts and the profile show the right name
function applyLocalProfileToMe(p) {
  if (!p) return p;
  ME.name = p.displayName; ME.handle = p.handle; ME.initials = p.initials;
  ME.bio = p.bio || ""; ME.website = p.website || ""; ME.links = p.links || [];
  if (p.color) ME.color = p.color; // Nov 1 2026: the Avatar color chosen in Edit profile
  return p;
}
// Your LooscidID is created the moment Looscid first opens (2three1y, Oct 8 2026): no gate,
// no login needed. Login methods attach to it later, and are always optional.
function ensureLocalProfile() {
  const have = getLocalProfile();
  if (have) return applyLocalProfileToMe(have);
  const fresh = saveLocalProfile(makeLocalProfile());
  try { const l = JSON.parse(localStorage.getItem("looscid_security_activity") || "[]"); l.unshift({ at: fresh.createdAt, what: "LooscidID created on this device" }); localStorage.setItem("looscid_security_activity", JSON.stringify(l.slice(0, 20))); } catch (e) {}
  return applyLocalProfileToMe(fresh);
}
function renameLocalProfile(current, name) {
  const fresh = makeLocalProfile(name);
  return applyLocalProfileToMe(saveLocalProfile({ ...(current || {}), displayName: fresh.displayName, name: fresh.name, handle: fresh.handle, initials: fresh.initials, uid: (current && current.uid) || fresh.uid, isLocal: true, isGuest: false }));
}
function resetLocalProfile() {
  try { localStorage.removeItem(LOCAL_PROFILE_KEY); } catch (e) {}
  return ensureLocalProfile();
}
/* Nov 7 2026 (Carter: "I love YT's guest mode"): Guest mode. Looscid opens without making a LooscidID. A Guest can look
   around everything; Dreaming and replying ask for a LooscidID first (one tap: ensureLocalProfile, made on this device).
   Logout goes back to Guest instead of quietly making a new LooscidID (that was the "Logout just creates new LooscidIDs"
   bug: resetLocalProfile() deleted the profile and ensureLocalProfile() made a fresh one right away). People who already
   have a LooscidID on this device keep it; nothing changes for them. */
function makeGuestProfile() {
  return { uid: "guest", isGuest: true, isLocal: false, displayName: "Guest", name: "Guest", handle: "@guest", initials: "G", color: "#8e8e93", bio: "", photoURL: null };
}
function startProfile() { return getLocalProfile() ? ensureLocalProfile() : applyLocalProfileToMe(makeGuestProfile()); }
function lcIsGuest() { return !getLocalProfile(); }
Looscid.lcIsGuest = lcIsGuest;
// Called from the Guest gate, the logged-out question and Settings: makes the LooscidID on this device and tells the app.
function lcCreateLooscidID(quiet) {

/* ===================== PART F: Roadmap (docs/dev/IDEAS.md) entries on settings, profiles, accounts, keys, identity ===================== */
7:I'm building a private, local-first, whole-os kinda experience for Dreamors. accessible from day one, works with open protocols, and ur identity n ur data are urs, period. looscid should still be useful with no LooscidID, no wifi, no build service and nothing locked down. and I don't de-bloat, damn it: as I add stuff, I keep the real features, the accessibility, looscid's words and the local-fir
15:- [x] the semantic HTML/CSS shell with React and ReactDOM 18.2.0 saved in the repo and pre-compiled JSX (no build step, no bundler), onboarding, ur accessibility settings saved on ur device, and ur profile, settings, drafts n Dreams in localStorage. (added Sep 29, 2026)
18:- [x] focus management, live announcements, and getting around with a keyboard, VoiceOver or braille. (added Sep 29, 2026)
29:- [ ] merge About and Settings into one way to get around and one set of settings. (added Sep 29, 2026)
30:- [ ] let u manage ur Nostr relays and add NIP-04/NIP-44 encryption, without ever showing ur secret key. (added Sep 29, 2026)
38:- [ ] let u add a provider's endpoint, model name, what it can do and ur own preferences, all in accessible Settings. (added Sep 29, 2026)
39:- [ ] keep ur keys in secure storage u control. secrets never go in the code, manifests, logs or shared registry stuff. ever. (added Sep 29, 2026)
73:- [ ] Nostr-first login, guest mode, signing with an extension, and connecting a LooscidID u already have. (added Sep 29, 2026)
84:- [ ] one LooscidID on every device (phone, computer, BrailleNote). u can already bring ur own key, so this is about making that one identity just work everywhere, with ur key staying on ur device. (added Nov 11, 2026)
86:- [ ] ur custom profile tab order shows to people who visit ur profile. ur app bar order stays just urs. (added Nov 11, 2026)
88:- [ ] "want to turn it on?" prompts: if a Cherry feature is off, one tap turns the real setting on everywhere. (added Nov 11, 2026)
89:- [ ] settings sync brings ur LooscidID with it. naming idea: "Account" for ur account and "LooscidID" for ur identity. (added Nov 11, 2026)
94:## more ideas I want to explore
132:- [ ] Google and X sign-in, as extra ways to make or get into a LooscidID. (added Nov 8, 2026)
138:- [ ] achievements, for fun stuff u do in Looscid (never anything that pushes u to scroll more). (added Nov 8, 2026)
141:- [ ] sign in with a Nostr signer, so ur key never has to touch Looscid. (added Nov 8, 2026)
142:- [ ] NIP-05 addresses, so ur LooscidID gets a short address that's easy to share. (added Nov 8, 2026)
150:- [ ] Nostr-first login (phase 3). (added Nov 8, 2026)
166:every single thing u touch is a real native control. images need Alt text that actually means something. errors are tied to their field and announced. focus moves on purpose after u change pages, finish onboarding, hit an error or close something. looscid respects reduced motion and bigger text. I test with keyboard only, screen readers (VoiceOver, TalkBack, NVDA, JAWS, Orca), braille, offline
183:| LooscidID | Account |
186:| Login | Sign In |
205:- LooscidID profiles: sign up, log in, and add ur language and "what you celebrate" if u want. (added Nov 7, 2026)
206:- I'm looking into it: ur Nostr key being ur LooscidID itself, so there's no password to store. (added Nov 7, 2026)
207:- Discord Linked Roles: u connect ur LooscidID in Discord, looscid tells Discord ur language n faith, and Discord gives u the roles. change it in looscid once and Discord follows. (added Nov 7, 2026)
208:- a Looscid Circle as a Linked Roles requirement (role settings, Links, add Looscid). (added Nov 7, 2026)
209:- import from Discord: a Settings button that takes ur own Discord data download. (added Nov 7, 2026)
210:- server copy: LooscidBOT saves a server's channels, roles, permissions and join questions to one file, and a Looscid Circle imports it. the bot uses its own role (Read Message History for messages), never anyone's personal login. (added Nov 7, 2026)
211:- friend suggestions: opt-in, only when both of u linked ur LooscidID, just a suggestion, never added for u. adding a friend urself never depends on anyone (no Admin, no setting): u and another Dreamor can always add each other. (added Nov 7, 2026)
215:## pins, feeds + the more menu
219:my rule: no new pages for new features. new stuff goes where u already are (the options menus, the feeds, settings and the Commandbar u already use), not on some page of its own.
221:already out, for context: u can pin a Circle, Dreamor, hashtag, thread or List as a feed tab on Home and unpin it from that tab, and add a Dreamor's profile to the tab bar. pins below turns that into one system for everything.
229:- [ ] move a feed tab left or right, or unpin it, from that tab's More menu and from feed settings. (added Nov 7, 2026)
232:- [ ] pin suggestions from Cherry, only if u opt in: "You open this profile a lot. Pin it?" (added Nov 7, 2026)
234:- [ ] privacy: pins are private by default, and pinned chats are always private. if u want, there's a public pin list on ur profile, and u pick what's on it. pinning something never puts it there by itself. (added Nov 7, 2026)
245:### more menu
247:- [ ] the classic More layout: ur profile card on top and a one-line description under each item, with the new items and groups added on top. I keep the groups (Profile, Looscid, About and account). (added Nov 7, 2026)
251:### settings styles
253:- [ ] settings styles: u pick how Settings is laid out, and every style has the same settings. (added Nov 7, 2026)
263:- [ ] Commands helper in the Dream composer: a small `/` affordance in the composer is keyboard-focusable and screen-reader labeled `Commands Options` (following the `[Object] Options` naming rule); activating it without typing or typing `/` in the box opens the same filterable list using the same completion component as `@` mention autocomplete, with a different trigger. in the style of Googl

/* ===================== PART G: PROPOSED scaffold (not yet implemented) ===================== */
/* PROPOSED 1: Settings replaces the Profile tab's More button.
 *   - Change the tab entry {id:"more", l:"Profile"} so the button it opens is labeled "Settings".
 *   - Its menu is MainMenu (core.js ~3216). Route the label through lcMoreTitle("settings", "Settings") (already exists, ~9584).
 *   - Keep id "more" for routes/back-compat (the core.js comment at ~2633 says id stays "more").
 *   - Voice Control and braille name must say "Settings", matching what is on screen (same rule as the changelog line about More).
 *
 * PROPOSED 2: "Is this you?" step on key or backup import (runs after usePasted / importKey succeeds, before the app loads the profile).
 *   Step 0  Input: user pastes nsec/ncryptsec (NostrPanel usePasted) or picks a backup file.
 *   Step 1  Resolve: Looscid.lcNostr.importKey(v, pass) returns the pubkey. Fetch kind 0 (profile metadata) from relays.
 *           Read: name / display_name, nip05 (@handle), picture (avatar), about. Also fetch counts (Rem/relay: Dreams, followers, following).
 *   Step 2  Preview card (role="dialog" or a labelled section, focus moves to its heading):
 *           "Is this you?"  Avatar (alt text), display name, @handle, followers / following / Dreams counts, npub (shortened).
 *           Buttons: [ It's me ]  [ Nope ]
 *   Step 3a "It's me" clicked -> announce and show:
 *           "Welcome back, {displayName}. I missed you. Restoring your profile..."
 *           Then restore: save identity (setIdentity), profile (saveLocalProfile), sync Dreams/lists/settings from Rem, then
 *           announce "Your profile is restored." and go to the profile tab.
 *   Step 3b "Nope" clicked -> drop the imported key (lcNostr.dropKey, same as signOut), clear the paste field, return to NostrPanel with:
 *           "Okay, nothing was restored. Check the key and try again, or make a new LooscidID."
 *   Step 4  If kind 0 is missing or relays are down: show "We couldn't find a profile for this key yet. Is this you?" with the npub
 *           and the same two buttons, and never block the import.
 *   Accessibility rules (from the repo's own rules): every control is a real button; the preview is announced through the live
 *   region; focus moves on purpose after each step; errors tied to their field; secrets are never shown in the preview.
 *
 * PROPOSED 3: state shape (scaffold only)
 *   const [confirm, setConfirm] = useState(null); // { pubkey, npub, profile: {name, displayName, handle, picture, about}, stats: {dreams, followers, following} }
 *   // Show confirm step when confirm is set; clear it on It's me (restore) or Nope (drop).
 *
 * Exact call sites to change later (not edited here): NostrPanel.usePasted (core.js ~4110-4120), NostrPanel.useExtension (~4095),
 * the file backup import (Backup and Import, LC_EXPORT_KEYS), and MainMenu (~3216) / tab bar (~2633).
 */

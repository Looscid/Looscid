/* Looscid core.js: state, prefs, icons, nav, routing, sounds and shared helpers; App() is the frame.
   Plain script (not a module). Everything it shares goes on window.Looscid; see docs/dev/FILES.md for the load order. */
(function (Looscid) {
/* Build 150 (2three1y, Oct 11 2026: drop the old Dream Board name everywhere, even under the hood): every key that started
   with the old prefix (LC_OLD_PREFIX, the only place it is written) starts with looscid_ now. This runs first, before
   anything reads storage, on every start. It goes through every key in storage (so prefixes built at run time, like
   aud_custom_perm_ and cat_from_, move too): each old X is copied byte for byte to looscid_X when looscid_X is empty,
   then the old key is removed, but only once looscid_X holds a value. So it's safe to run again, and a key an older
   copy of the app wrote later still moves. Existing looscid_ values always win, including the secret key. Older builds had
   already moved looscid_nostr_sk into it. Same for this tab's sessionStorage. looscid_migrated_v1 records when it
   first ran. The Soundpacks database in IndexedDB moves the same way (lcPackMigrate). */
const LC_OLD_PREFIX = "dbm_";
function lcNewKey(k) { return typeof k === "string" && k.indexOf(LC_OLD_PREFIX) === 0 ? "looscid_" + k.slice(LC_OLD_PREFIX.length) : k; }
function lcRenameOld(store) {
  let moved = 0;
  try {
    if (!store) return 0;
    const old = [];
    for (let i = 0; i < store.length; i++) { const k = store.key(i); if (k && k.indexOf(LC_OLD_PREFIX) === 0) old.push(k); }
    old.forEach(function (k) {
      try {
        const nk = lcNewKey(k), v = store.getItem(k);
        if (v !== null && store.getItem(nk) === null) store.setItem(nk, v);
        if (v === null || store.getItem(nk) !== null) store.removeItem(k); // only once the looscid_ key holds it
        moved++;
      } catch (e) {}
    });
  } catch (e) {}
  return moved;
}
(function () {
  let ls = null, ss = null;
  try { ls = window.localStorage; } catch (e) {}
  try { ss = window.sessionStorage; } catch (e) {}
  lcRenameOld(ls); lcRenameOld(ss);
  try { if (ls && ls.getItem("looscid_migrated_v1") === null) ls.setItem("looscid_migrated_v1", new Date().toISOString()); } catch (e) {}
})();
Object.assign(Looscid, { LC_OLD_PREFIX, lcNewKey, lcRenameOld });
Object.assign(Looscid, { lcNpub, lcShareLink, lcProfileLink, lcProfileOriginals, lcDreamUrl, lcDreamNet, lcDreamInfoLines, lcHint, lcHintReason, lcModalSync, lcModalState, lcReplyObj, lcRedreamsRaw, lcRedreamHas, lcPeopleList, lcPeopleSet, lcPeopleHas, lcIsMuted, lcNoteFor, lcSetNote, useUntagTick, lcLikedRaw, lcLikedHas, lcLikedItems, lcLikedSet, lcLikedPatch, lcDreamSnap, lcWithLiked, lcLikedDreams, useLikedTick, lcCountBtn, lcIsUntagged, lcSetUntagged, lcTagsMe, lcUntaggedText, lcNewId, lcRepliesRaw, lcRepliesFor, lcAddReply, lcRepliesChanged, useRepliesTick, lcCompose, lcLinkCard, LinkCard, ReplyItem, lcLoadDreams, lcMergeDreams, lcSyncOwnDreams, useSavedDreams, _optionalChain, getDrafts, saveDraftItem, getSavedTheme, saveTheme, applyTheme, getOnboardingSeen, setOnboardingSeen, resetOnboarding, getLinkInfo, useDreams, Av, ChkMark, Cbx, Modal, lcThreadOf, lcHearThread, DreamExtra, lcTranslate, lcShareText, DreamOptionsMenu, BackHeader, DreamText, SiteEmbed, CommentItem, CommentView, DreamCard, ModRemovedDream, DreamModDialog, lcCatState, useCats, lcAlertCats, lcResetKeyItems, lcLsDel, lcResetModel, lcOpenReset, LcResetHost, lcAiOn, lcSettingIndex, lcFindSettings, lcGoSetting, LcSettingFind, sanitizeInput, makeLocalProfile, saveLocalProfile, getLocalProfile, applyLocalProfileToMe, ensureLocalProfile, renameLocalProfile, resetLocalProfile, getAnalyticsConsent, setAnalyticsConsent, AnalyticsBanner, getWelcomeSeen, setWelcomeSeen, getAIPrefs, setAIPrefs, getActiveAI, getHabits, recordHabit, getPredictions, spellCheck, applySpellFix, detectAutoLinks, getAttribPref, HabitInsightCard, MainMenu, lcVerb, lcHints, announce, useEnterSubmit, updateLocalProfile, LcMenu, lcViewLimits, lcAnnounceCount, MenuPopupButton, getIdentity, setIdentity, getMethods, saveMethods, addMethod, getActivity, logActivity, getSessions, setSession, removeMethod, setStoredNostrSk, signOutIdentity, loadNostrTools, bytesToHex, hexToBytes, shortNpub, identityLabel, SecretField, NostrPanel, b64url, randomToken, pkceChallenge, appRedirectUri, normalizeHost, startMastodonLogin, startFunkwhaleLogin, startHubzillaLogin, lidOAuthIdentity, finishOAuthIfReturning, useOAuthReturn, MastodonPanel, LidOAuthPanel, FunkwhalePanel, HubzillaPanel, resolvePds, BlueskyPanel, AlertDialog, LooscidIDChooser, getTopics, TopicPicker, LooscidOnboarding, lcSectionKeys, lcSectionDefaults, lcSrName, lcSectionTitle, lcSet, lcValueText, lcTimeSpoken, lcWords, lcQuietNow, lcAutoplayAllowed, lcHapticsSupported, lcBuzz, lcEmojiName, lcSpeechText, lcBrailleText, lcTimeParts, lcDreamKind, lcDreamWords, lcFiltered, lcDreamSpeechParts, lcIdb, lcIdbDo, lcCurrentDream, lcLoadCustomPack, lcUpdateAuto, lcFetchVersion, lcCheckUpdate, lcApplyUpdate, LcUpdateBanner, lcVersionLabel, lcBuildName, lcOldVersion, lcCodenamed, lcCodenameLabel, lcReleasedText, loadA11y, saveA11y, a11yAsked, setA11yAsked, systemReducedMotion, motionReduced, a11yEnterSends, lcCloseProps, lcPcOn, lcPackChime, lcPitchCue, lcPcKindOf, areaOfPage, musicFind, lcLev, lcSectionReport, lcFindSection, lcParseTime, lcRegistryIntent, lcTranslateOk, lcA11yReport, lcA11yIntent, lcFeedFind, lcFeedMode, lcFeedLabel, lcSetFeed, lcStepFeed, lcAudCustom, lcHandle, lcAudienceOk, lcBlocked, lcBlockedSet, lcBlockedUser, lcWordHit, LcBlockedHidden, lcAlertPrefs, lcAlerts, lcAlertsSave, lcNotify, lcAlertsMarkAll, useAlerts, lcVersionAlert, lcSetAlertsTab, lcSetShowFriends, lcFeedIntent, lcApplyFeedIntent, lcAppItems, lcNorm, lcClosestPlace, lcHistory, lcPushHistory, lcSpoken, lcExtraIntent, lcRun, lcTrapTab, useCmdHistory, useKeyboardInset, LcCmdLog, CommandBar, lcLogSave, lcLogAdd, lcLogClear, useCmdLog, lcBrowserName, lcStorageKB, lcNexosSettings, lcNexosSend, lcNexosBroadcast, lcBootLines, LcBoot, useInertBehind, DeviceQuestion, useA11yNow, lcResetSection, lcBrList, lcBrSave, lcBrWord, lcBrStyleLabel, lcBrDate, lcBrFind, lcBrCheck, lcBrNotice, lcBrSelect, lcBrCreate, lcBrRename, lcBrDelete, lcBrUndo, lcBrUsePast, lcBrForget, lcBrStamp, lcBrWatch, lcBrIntent, lcKeyName, lcExportSettings, lcDownloadSettings, LcFindMeSwitch, LcFindMeLine, LcUndoBar, A11ySwitch, App });

 function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }
const {useState, useEffect, useRef, useCallback} = React;
Looscid.useState = useState; Looscid.useEffect = useEffect; Looscid.useRef = useRef; Looscid.useCallback = useCallback;
/* --- DATA -------------------------------- */
// No demo content: people, Dreams, Circles and Alerts come from real use only.
// Tests may pass fixtures through window.__LOOSCID_FIXTURE__ (never set by the app itself).
const LC_FIX = (typeof window !== "undefined" && window.__LOOSCID_FIXTURE__) || {};
Looscid.LC_FIX = LC_FIX;
const USERS = LC_FIX.users || [];
Looscid.USERS = USERS;
const ME = {id:0,name:"Dreamor",handle:"@dreamor",initials:"D",bio:"",color:"#6d28d9",verified:false,location:"",joined:new Date().toLocaleString("en-US",{month:"long",year:"numeric"}),dreamCount:0,followers:0,following:0};
Looscid.ME = ME;
const DREAMS_INIT = (LC_FIX.dreams || []).map(function (d) { return Object.assign({ likes: 0, comments: 0, redreams: 0, quotes: 0, liked: false, redreamed: false, quoted: false, bookmarked: false, time: "1m" }, d, { user: typeof d.user === "number" ? USERS[d.user] : d.user }); });
Looscid.DREAMS_INIT = DREAMS_INIT;
const MOCK_COMMENTS = {};
Looscid.MOCK_COMMENTS = MOCK_COMMENTS;
const CONVOS = [];
Looscid.CONVOS = CONVOS;
const NOTIFS_INIT = [];
Looscid.NOTIFS_INIT = NOTIFS_INIT;
const GROUPS = [];
Looscid.GROUPS = GROUPS;
/* Circles you make (2three1y, Oct 11 2026): kept on this device in looscid_circles, a JSON array, oldest first,
   200 at most (the oldest go first). Loaded into GROUPS right here, at startup. Each one is
   { id, name, description, category, emoji, privacy, joinApproval, postApproval, minAge, rules, members, memberIds,
   joined, mine, created }. In Backup and Import (LC_EXPORT_KEYS); an import adds the backup's circles to yours. */
const LC_CIRCLES_KEY = "looscid_circles", LC_CIRCLES_MAX = 200;
function lcCircleOk(g) { return !!g && typeof g === "object" && typeof g.id === "number" && typeof g.name === "string" && g.name.trim() !== ""; }
function lcCirclesRead() {
  try { const a = JSON.parse(localStorage.getItem(LC_CIRCLES_KEY) || "[]"); return Array.isArray(a) ? a.filter(lcCircleOk) : []; } catch (e) { return []; }
}
function lcCirclesWrite(list) {
  try { localStorage.setItem(LC_CIRCLES_KEY, JSON.stringify(list.slice(-LC_CIRCLES_MAX))); return true; } catch (e) { return false; }
}
// Puts the saved circles into GROUPS (replacing any loaded before), and returns them.
function lcCirclesLoad() {
  const saved = lcCirclesRead();
  for (let i = GROUPS.length - 1; i >= 0; i--) if (GROUPS[i].mine) GROUPS.splice(i, 1);
  saved.forEach(function (g) { if (!GROUPS.some(function (x) { return x.id === g.id; })) GROUPS.push(Object.assign({}, g, { mine: true })); });
  return saved;
}
// Import: the backup's circles join yours (same id: yours is kept). Returns false when the value isn't a list.
function lcCirclesMerge(text) {
  let a; try { a = JSON.parse(text); } catch (e) { return false; }
  if (!Array.isArray(a)) return false;
  const have = lcCirclesRead();
  a.filter(lcCircleOk).forEach(function (g) { if (!have.some(function (x) { return x.id === g.id; })) have.push(g); });
  lcCirclesWrite(have); lcCirclesLoad(); return true;
}
// Create Circle: makes the circle from the New Circle form, adds it to GROUPS and saves it. You made it, so you're in it.
function lcCircleCreate(form) {
  const ids = GROUPS.map(function (g) { return typeof g.id === "number" ? g.id : 0; }).concat(lcCirclesRead().map(function (g) { return g.id; }));
  const g = {
    id: Math.max.apply(null, [1000].concat(ids)) + 1,
    name: lcCap(String(form.name || "").trim(), "circleName"), description: String(form.description || "").trim(), // part 35: no length limit (Markdown and code)
    category: form.category || "Other", emoji: form.emoji || "", privacy: form.privacy || "public",
    joinApproval: !!form.joinApproval, postApproval: !!form.postApproval, minAge: !!form.minAge,
    rules: (form.rules || []).map(function (r) { return String(r || "").trim(); }).filter(Boolean),
    members: 1, memberIds: [ME.id], joined: true, mine: true, created: new Date().toISOString()
  };
  // Nov 8 2026: the key that made it, so this Circle's mod removals from Rem count on your other devices too (modreasons.js).
  try { const st = Looscid.lcNostr && Looscid.lcNostr.state ? Looscid.lcNostr.state() : null; if (st && /^[0-9a-f]{64}$/i.test(String(st.pubkey || ""))) g.ownerPk = String(st.pubkey).toLowerCase(); } catch (e) {}
  GROUPS.push(g);
  lcCirclesWrite(lcCirclesRead().concat([g]));
  return g;
}
lcCirclesLoad();
/* Build 152, Circles on profiles (2three1y via Tomo, Oct 13 4:02 and 4:04 PM PT): a profile's Circles tab lists the
   Circles that Dreamor owns (made, or runs as admin or mod) and the ones they are a member of. Your own come from GROUPS
   (looscid_circles and the Circles you joined); another Dreamor's come only from what their profile carries (circles:
   [{ id, name, handle, role }]), so nothing about your membership leaves this device unless you choose to show it.
   A Circle's name on Looscid is c/<name> (docs/guides/TERMINOLOGY.md). */
function lcCircleHandle(g) { const h = g && (g.handle || g.slug || g.name) || ""; return "c/" + String(h).replace(/^c\//i, "").trim().toLowerCase().replace(/[^a-z0-9_.-]+/g, "-").replace(/^-+|-+$/g, ""); }
function lcCircleRole(g, uid) {
  if (!g) return null;
  const has = function (k) { return Array.isArray(g[k]) && g[k].indexOf(uid) >= 0; };
  if ((uid === ME.id && g.mine) || g.owner === uid || has("admins") || has("mods")) return "owner";
  if ((uid === ME.id && g.joined) || has("memberIds") || has("members")) return "member";
  return null;
}
function lcMyCircles() {
  const src = (Looscid.LC_GROUPS_NOW && Looscid.LC_GROUPS_NOW.length ? Looscid.LC_GROUPS_NOW : GROUPS).slice();
  GROUPS.forEach(function (g) { if (!src.some(function (x) { return x.id === g.id; })) src.push(g); });
  const out = { owner: [], member: [] };
  src.forEach(function (g) { const r = lcCircleRole(g, ME.id); if (r) out[r].push(g); });
  return out;
}
// The Circles a profile shows: yours, all of them, on your own profile; another Dreamor's only from their profile.
function lcProfileCircles(user, isMe) {
  if (isMe) return lcCirclesMarked(lcMyCircles());
  const out = { owner: [], member: [] };
  (Array.isArray(user && user.circles) ? user.circles : []).forEach(function (x) {
    if (!x || typeof x.name !== "string" || !x.name.trim()) return;
    out[x.role === "owner" || x.role === "admin" || x.role === "mod" ? "owner" : "member"].push(x);
  });
  const hlFirst = function (l) { return l.filter(function (x) { return !!x.highlight; }).concat(l.filter(function (x) { return !x.highlight; })); };
  return { owner: hlFirst(out.owner), member: hlFirst(out.member) };
}
/* Build 152, B2 and B3: which of your Circles show on your profile. Settings, Privacy, Circles on my profile has a Show on
   my profile box for each of your Circles, all off until you turn one on (View as others and your profile's public side
   show only those). Highlight on my profile puts a shown Circle first, marked highlighted: always allowed for a Circle
   you run (owner, admin or mod), and for a Circle you are a member of when its mods allow it in Circle settings
   (allowHighlight on the Circle). Kept as looscid_circles_shown and looscid_circles_highlight (lists of Circle ids) in the
   settings backup; nothing secret. */
const LC_CIRCLES_SHOWN_KEY = "looscid_circles_shown", LC_CIRCLES_HL_KEY = "looscid_circles_highlight";
function lcCirclesShown() { return lcIdList(LC_CIRCLES_SHOWN_KEY); }
function lcCirclesHl() { return lcIdList(LC_CIRCLES_HL_KEY); }
function lcCircleCanHighlight(g) { return !!g && (lcCircleRole(g, ME.id) === "owner" || g.allowHighlight === true); }
function lcCircleSetHl(g, on) { const id = String(g.id), a = lcCirclesHl().filter(function (x) { return x !== id; }); if (on) a.push(id); lcIdListSet(LC_CIRCLES_HL_KEY, a, "looscid:circles"); }
function lcCircleSetShown(g, on) {
  const id = String(g.id), a = lcCirclesShown().filter(function (x) { return x !== id; }); if (on) a.push(id);
  if (!on && lcCirclesHl().indexOf(id) >= 0) lcCircleSetHl(g, false);
  lcIdListSet(LC_CIRCLES_SHOWN_KEY, a, "looscid:circles");
}
// Each Circle with shown and highlight marked; highlighted ones first, otherwise in their own order.
function lcCirclesMarked(circ) {
  const sh = lcCirclesShown(), hl = lcCirclesHl();
  const ord = function (list) {
    const m = list.map(function (g) { const on = sh.indexOf(String(g.id)) >= 0; return Object.assign({}, g, { shown: on, highlight: on && hl.indexOf(String(g.id)) >= 0 && lcCircleCanHighlight(g) }); });
    return m.filter(function (g) { return g.highlight; }).concat(m.filter(function (g) { return !g.highlight; }));
  };
  return { owner: ord(circ.owner || []), member: ord(circ.member || []) };
}
// What others see of yours (View as others): only the Circles you show.
function lcMyCirclesPublic() {
  const m = lcCirclesMarked(lcMyCircles()), f = function (l) { return l.filter(function (g) { return g.shown; }); };
  return { owner: f(m.owner), member: f(m.member) };
}
// Circle settings (mods): whether members may highlight this Circle. Saved with your Circles when it is one of yours.
function lcCircleSetAllowHighlight(id, on) {
  GROUPS.forEach(function (g) { if (g.id === id) g.allowHighlight = !!on; });
  const saved = lcCirclesRead(); let hit = false;
  saved.forEach(function (g) { if (g.id === id) { g.allowHighlight = !!on; hit = true; } });
  if (hit) lcCirclesWrite(saved);
  try { window.dispatchEvent(new CustomEvent("looscid:circles")); } catch (e) {}
}
function useCirclesTick() {
  const [, t] = useState(0);
  useEffect(function () { const h = function () { t(function (n) { return n + 1; }); };
    window.addEventListener("looscid:circles", h); window.addEventListener("storage", h);
    return function () { window.removeEventListener("looscid:circles", h); window.removeEventListener("storage", h); }; }, []);
}
/* B4: a Circle's link is this site with #c/name, like a profile's #@handle, so it opens Looscid on that Circle and,
   pasted into X, iMessage or Discord, shows the same Looscid logo card as any Looscid link (index.html's preview tags). */
function lcCircleLink(g) { return location.origin + LOOSCID_BASE + "#" + lcCircleHandle(g); }
function lcCircleByHandle(h) { const want = "c/" + String(h || "").replace(/^c\//i, "").toLowerCase(); return GROUPS.find(function (g) { return lcCircleHandle(g) === want; }) || null; }
Object.assign(Looscid, { LC_CIRCLES_KEY, lcCirclesRead, lcCirclesLoad, lcCirclesMerge, lcCircleCreate, lcCircleHandle, lcCircleRole, lcMyCircles, lcProfileCircles,
  LC_CIRCLES_SHOWN_KEY, LC_CIRCLES_HL_KEY, lcCirclesShown, lcCirclesHl, lcCircleCanHighlight, lcCircleSetHl, lcCircleSetShown, lcCirclesMarked, lcMyCirclesPublic,
  lcCircleSetAllowHighlight, useCirclesTick, lcCircleLink, lcCircleByHandle });
const TRENDING = [];
Looscid.TRENDING = TRENDING;
const SORT_OPTIONS = [
  {id:"newest",label:"Newest First"},
  {id:"oldest",label:"Oldest First"},
  {id:"top",label:"Top Liked"},
  {id:"replies",label:"Most Replies"},
];
Looscid.SORT_OPTIONS = SORT_OPTIONS;
/* --- DRAFTS --------------------------------------------------------------- */
const DRAFTS_KEY = "looscid_drafts";
Looscid.DRAFTS_KEY = DRAFTS_KEY;
function getDrafts() { try { return JSON.parse(localStorage.getItem(DRAFTS_KEY) || "[]"); } catch (e5) { return []; } }
function saveDraftItem(draft) {
  try {
    const drafts = getDrafts().filter(d => d.id !== draft.id);
    drafts.unshift(draft);
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts.slice(0,20)));
  } catch (e6) {}
}
/* --- THEME ---------------------------------------------------------------- */
const THEME_KEY = "looscid_theme";
Looscid.THEME_KEY = THEME_KEY;
function getSavedTheme() { try { return localStorage.getItem(THEME_KEY); } catch (e8) { return null; } }
function saveTheme(t) { try { localStorage.setItem(THEME_KEY, t); } catch (e9) {} }
function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute("data-lc-theme", theme === "light" ? "light" : "dark"); // the iOS 27 Settings look reads this (css/a11y.css)
  if (theme === "light") {
    const vars = {"--bg":"#f5f5f7","--sf":"#ffffff","--sf2":"#f0f0f5","--sf3":"#e5e5ea",
      "--bd":"#d1d1d6","--bd2":"#c7c7cc","--tx":"#1c1c1e","--tx2":"#3a3a3c","--tx3":"#8e8e93"};
    Object.entries(vars).forEach(([k,v]) => root.style.setProperty(k, v));
  } else {
    ["--bg","--sf","--sf2","--sf3","--bd","--bd2","--tx","--tx2","--tx3"].forEach(k => root.style.removeProperty(k));
  }
}
/* --- ONBOARDING FLAG ------------------------------------------------------ */
const ONBOARDING_KEY = "looscid_onboarding_seen";
Looscid.ONBOARDING_KEY = ONBOARDING_KEY;
function getOnboardingSeen() { try { return localStorage.getItem(ONBOARDING_KEY) === "true"; } catch (e10) { return false; } }
function setOnboardingSeen() { try { localStorage.setItem(ONBOARDING_KEY, "true"); } catch (e11) {} }
function resetOnboarding() { try { localStorage.removeItem(ONBOARDING_KEY); } catch (e12) {} }
/* --- HELPERS ----------------------------- */
// Nov 8 2026 (Carter approved in Dreamor Council: full numbers, not K or M): every count in Looscid is written out in
// full with commas, like 1,234 or 1,250,000, never 1.2K or 1.3M. Always en-US, so it reads the same on every device.
const fmt = n => n == null || !isFinite(+n) ? "0" : Number(n).toLocaleString("en-US");

Looscid.fmt = fmt;
function getLinkInfo(text) {
  if (/youtube\.com/i.test(text)) return {type:"youtube",domain:"youtube.com"};
  const m = text.match(/([a-zA-Z0-9-]+\.(io|dream|com|org|net|app))/);
  if (m) return {type:"site",domain:m[0].replace(/^www\./,"")};
  return null;
}
/* Round 6.3: your own Dreams are saved on this device (localStorage looscid_dreams), so they're still
   there after a reload. Only Dreams you wrote are saved, and nothing leaves the device. Likes,
   Redreams, Quotes and bookmarks on them are saved too, and a Dream that's removed is removed here.
   Settings backup doesn't include them, so the backup format is unchanged. */
const LC_DREAMS_KEY = "looscid_dreams";
Looscid.LC_DREAMS_KEY = LC_DREAMS_KEY;
// Round 6.4: "nid" is the Nostr note id of a Dream that went to Nostr, so it is never fetched twice.
const LC_DREAM_SAVE = ["id", "text", "likes", "redreams", "quotes", "liked", "redreamed", "quoted", "bookmarked", "created", "nid",
  // Round 6.5: Audience, content warning, a Quote's source, link preview off, and for Nostr notes the author key and threading tags.
  "deleted", "aud", "cw", "quoteOf", "qWho", "qText", "nopv", "pk", "tags"];
/* Round 6.5: Replies are saved on this device too (localStorage looscid_replies), so they're still there after a
   reload. Each one keeps the Dream it answers (replyTo), the reply it answers when it's a reply to a reply
   (replyToReply), its Audience and content warning, who was notified, and for Nostr its note id and tags.
   Like looscid_dreams, Settings backup doesn't include them, so the backup format is unchanged. */
const LC_REPLIES_KEY = "looscid_replies";
Looscid.LC_REPLIES_KEY = LC_REPLIES_KEY;
const LC_REPLY_SAVE = ["id", "replyTo", "replyToReply", "text", "created", "aud", "cw", "notify", "likes", "liked", "nid", "pk", "tags", "nopv"];
let lcLastId = 0;
// A new id for something you write: the time in milliseconds, never the same twice (a thread is written in one go).
function lcNewId() { let t = Date.now(); if (t <= lcLastId) t = lcLastId + 1; lcLastId = t; return t; }
function lcRepliesRaw() {
  try { const a = JSON.parse(localStorage.getItem(LC_REPLIES_KEY) || "[]"); return Array.isArray(a) ? a.filter(function (r) { return r && r.id != null && r.replyTo != null && typeof r.text === "string"; }) : []; } catch (e) { return []; }
}
function lcReplyObj(r) {
  const o = { likes: 0, liked: false, isReply: true };
  LC_REPLY_SAVE.forEach(function (k) { if (r[k] !== undefined) o[k] = r[k]; });
  o.user = ME; o.time = lcSavedAgo(r);
  return o;
}
/* Build 151 (2three1y, Oct 12, in the Council of Dreamors): on a profile's Replies tab each reply says what it answers,
   like Feditext's and Twitter's replies tab: "Replying to Tomo: <the start of Tomo's Dream>". It answers the reply it
   was written to (replyToReply) when there is one, else the Dream (replyTo). When that isn't on this device, it says
   "Replying to @handle" from who the reply notified (the author of what it answers comes first) or from its Nostr
   p tag; with nothing known, "Replying to a Dream". A Dream hidden by a block, mute or blocked word shows no text, and
   one with a content warning shows the warning instead of its text. */
function lcReplySnippet(t, max) {
  const s = String(t || "").replace(/\s+/g, " ").trim(); max = max || 80;
  if (s.length <= max) return s;
  const cut = s.slice(0, max), sp = cut.lastIndexOf(" ");
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s.,;:!?-]+$/, "") + "\u2026";
}
function lcReplyContext(r, pool) {
  if (!r || (r.replyTo == null && r.replyToReply == null)) return null;
  const list = (pool || []).concat(Looscid.LC_APP_DREAMS || [], lcRepliesRaw().map(lcReplyObj));
  const find = function (id) { if (id == null) return null; const k = String(id); return list.find(function (x) { return x && (String(x.id) === k || (x.nid && String(x.nid) === k)); }) || null; };
  const p = r.replyToReply != null ? find(r.replyToReply) : find(r.replyTo);
  if (p && p.user && String(p.id) !== String(r.id)) {
    const name = p.user.name || p.user.handle || "someone";
    const f = lcFiltered(p);
    if (f && f.blockedUser) return { who: "", text: "" };
    if (f && (f.hide || f.bw)) return { who: name, text: "" };
    if (f && f.cw) return { who: name, text: "", cw: f.cw };
    return { who: name, text: lcReplySnippet(p.text) };
  }
  let h = Array.isArray(r.notify) && r.notify.length ? String(r.notify[0] || "") : "";
  if (!h && Array.isArray(r.tags)) {
    const pt = r.tags.find(function (t) { return Array.isArray(t) && t[0] === "p" && /^[0-9a-f]{64}$/i.test(String(t[1] || "")); });
    const u = pt && USERS.find(function (x) { return x && x.pk && String(x.pk).toLowerCase() === String(pt[1]).toLowerCase(); });
    if (u && u.handle) h = u.handle;
  }
  h = h.replace(/^@/, "").trim();
  return { who: h ? "@" + h : "", text: "", missing: true };
}
// The words: "Replying to Tomo: <text>", "Replying to Tomo, content warning: <cw>", "Replying to @tomo", "Replying to a Dream".
function lcReplyContextWords(c) {
  if (!c) return "";
  const who = c.who || "a Dream";
  return "Replying to " + who + (c.cw ? ", content warning: " + c.cw : c.text ? ": " + c.text : "");
}
Looscid.lcReplyContext = lcReplyContext; Looscid.lcReplyContextWords = lcReplyContextWords;
// Your saved replies to one Dream, newest first.
/* Nov 9 2026 (Carter: "Your reply does not appear"): the same Dream can have a few ids. A Dream from Rem or Nostr is
   "n:<id>" in the app, the Reply on an alert saved its reply under the bare <id>, and your own Dream is saved under a
   number but has its Rem id too. So a reply only showed under the one id it was saved with: one written from Alerts never
   showed in its Dream's thread. Now all the ids of one Dream count as that Dream. */
function lcHexOf(x) { const s = String(x == null ? "" : x).replace(/^n:/, ""); return /^[0-9a-f]{64}$/i.test(s) ? s.toLowerCase() : ""; }
function lcReplyKeys(parentId, alt) {
  const keys = {}, add = function (x) { if (x == null || x === "") return; keys[String(x)] = 1; const h = lcHexOf(x); if (h) { keys[h] = 1; keys["n:" + h] = 1; } };
  add(parentId); add(alt);
  // Your own Dream saved under a number: its Rem id points back to it (and the other way round).
  const hx = Object.keys(keys).filter(lcHexOf);
  (Looscid.LC_APP_DREAMS || []).forEach(function (d) { if (!d || d.id == null) return; const n = lcHexOf(d.nid); if (keys[String(d.id)] && n) { keys[n] = 1; keys["n:" + n] = 1; } else if (n && hx.indexOf(n) >= 0) keys[String(d.id)] = 1; });
  return keys;
}
function lcRepliesFor(parentId, alt) {
  const keys = lcReplyKeys(parentId, alt);
  return lcRepliesRaw().filter(function (r) { return keys[String(r.replyTo)] === 1; }).sort(function (a, b) { return (+b.created || 0) - (+a.created || 0); }).map(lcReplyObj);
}
function lcAddReply(r) {
  const id = r.id != null ? r.id : lcNewId();
  const o = { id: id, created: r.created || (typeof id === "number" ? id : Date.now()) };
  LC_REPLY_SAVE.forEach(function (k) { if (r[k] !== undefined && o[k] === undefined) o[k] = r[k]; });
  const all = lcRepliesRaw().filter(function (x) { return String(x.id) !== String(id); });
  all.unshift(o);
  try { localStorage.setItem(LC_REPLIES_KEY, JSON.stringify(all.slice(0, 2000))); } catch (e) {}
  lcRepliesChanged();
  return id;
}
// When something was written: its time, or its id when that is a time (Nostr ids are not).
function lcWhen(x) { return +x.created || (typeof x.id === "number" ? x.id : 0) || 0; }
// How many replies a Dream has: its count plus the replies saved on this device.
function lcReplyCount(d) {
  if (d.isReply) return d.comments || 0;
  const mine = lcRepliesFor(d.id, d.nid);
  // Nov 9 2026: a Dream from Rem already counts your replies that reached Rem before the feed was read (remAt). Only the
  // ones Rem hasn't counted yet are added here, so your reply isn't counted twice.
  if (d.fromServer) { const L = Looscid.lcNet; return (d.comments || 0) + mine.filter(function (r) { return !lcHexOf(r.nid) || !(+r.created < (d.remAt || 0)) || (L && L.queued && L.queued(r.nid)); }).length; }
  return (d.comments || 0) + mine.length;
}
Looscid.lcReplyCount = lcReplyCount;
function lcRepliesChanged() { try { window.dispatchEvent(new Event("looscid-replies")); } catch (e) {} }
// Redraws a card when your replies change (a new reply, or replies read back from Nostr).
function useRepliesTick() {
  const [n, setN] = useState(0);
  useEffect(function () { const f = function () { setN(function (x) { return x + 1; }); }; window.addEventListener("looscid-replies", f); return function () { window.removeEventListener("looscid-replies", f); }; }, []);
  return n;
}
// Open the composer from anywhere: { mode: "new" | "reply" | "quote", parent, root, onSent }.
function lcCompose(req) { try { window.dispatchEvent(new CustomEvent("looscid-compose", { detail: req || {} })); } catch (e) {} }
function lcAgo(t) {
  const s = Math.max(0, (Date.now() - (+t || Date.now())) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m";
  if (s < 86400) return Math.floor(s / 3600) + "h";
  if (s < 604800) return Math.floor(s / 86400) + "d";
  return Math.floor(s / 604800) + "w";
}
/* Build 152 fix: the time on the card of a Dream or reply saved on this device comes from the same place as Dream info:
   its saved created time, else its id when that is the moment it was made (lcNewId). With nothing known the card shows no
   time at all, never a false "just now". */
function lcSavedAgo(x) { const t = +(x && x.created) || (x && typeof x.id === "number" && x.id > 1e12 ? x.id : 0); return t ? lcAgo(t) : ""; }
function lcSavedDreamsRaw() {
  try { const a = JSON.parse(localStorage.getItem(LC_DREAMS_KEY) || "[]"); return Array.isArray(a) ? a.filter(function (d) { return d && d.id != null && (typeof d.text === "string" || d.deleted === true); }) : []; } catch (e) { return []; }
}
Looscid.lcSavedAgo = lcSavedAgo; // Round 7.2: the profile Liked tab dates saved copies the same way
function lcLoadDreams() {
  return lcSavedDreamsRaw().map(function (d) {
    const o = { likes: 0, comments: 0, redreams: 0, quotes: 0, liked: false, redreamed: false, quoted: false, bookmarked: false };
    LC_DREAM_SAVE.forEach(function (k) { if (d[k] !== undefined) o[k] = d[k]; });
    o.user = ME; o.time = lcSavedAgo(d);
    return o;
  });
}
// Saved Dreams first (newest first), then the built-in ones, with no duplicates.
function lcMergeDreams(saved, init) {
  const have = new Set(saved.map(function (d) { return d.id; }));
  return saved.concat((init || []).filter(function (d) { return !have.has(d.id); }));
}
// Write only what changed between two lists: your Dreams that are new or edited, and your Dreams that are gone.
function lcSyncOwnDreams(prev, next) {
  if (!prev || prev === next || !next) return;
  const pm = new Map(prev.map(function (d) { return [d.id, d]; })), nm = new Set(next.map(function (d) { return d.id; }));
  const changed = next.filter(function (d) { return d.user === ME && pm.get(d.id) !== d; });
  const gone = new Set(prev.filter(function (d) { return d.user === ME && !nm.has(d.id); }).map(function (d) { return d.id; }));
  if (!changed.length && !gone.size) return;
  const all = lcSavedDreamsRaw();
  // A Dream from Nostr that you remove here stays removed: it isn't fetched again (Round 6.4).
  all.forEach(function (s) { if (gone.has(s.id) && s.nid && Looscid.lcNostr) Looscid.lcNostr.hide(s.nid); });
  let saved = all.filter(function (s) { return s.deleted === true || !gone.has(s.id); });
  changed.slice().reverse().forEach(function (d) {
    if (all.some(function (s) { return s.id === d.id && s.deleted === true; })) return;
    const o = {}; LC_DREAM_SAVE.forEach(function (k) { if (d[k] !== undefined) o[k] = d[k]; });
    const old = saved.find(function (s) { return s.id === d.id; });
    if (!o.created) o.created = (old && old.created) || (typeof d.id === "number" && d.id > 1e12 ? d.id : Date.now());
    if (!o.nid && old && old.nid) o.nid = old.nid;
    // Round 6.5: the note's author key and threading tags are learned after signing, so keep them too.
    if (old) ["pk", "tags"].forEach(function (k) { if (o[k] === undefined && old[k] !== undefined) o[k] = old[k]; });
    if (old) saved[saved.indexOf(old)] = o; else saved.unshift(o);
  });
  try { localStorage.setItem(LC_DREAMS_KEY, JSON.stringify(saved.slice(0, 1000))); } catch (e) {}
}
// Minimal root identity survives deletion; no original content is retained here.
function lcTombstoneOf(d) {
  if (!d) return null;
  const t = d.deleted === true ? d : lcSavedDreamsRaw().find(function (s) { return s.deleted === true && s.id === d.id; });
  return t ? Object.assign({}, t, { user: d.user || ME }) : null;
}
function lcSaveTombstone(d, index) {
  const t = { id: d.id, deleted: true };
  ["nid", "pk", "comments"].forEach(function (k) { if (d[k]) t[k] = d[k]; }); // Nov 8 2026: comments = it had replies
  const before = lcSavedDreamsRaw(), found = before.findIndex(function (s) { return s.id === d.id; });
  const all = before.filter(function (s) { return s.id !== d.id; });
  all.splice(Math.max(0, Math.min(index == null ? found : index, all.length)), 0, t);
  try {
    localStorage.setItem(LC_DREAMS_KEY, JSON.stringify(all));
    if (JSON.stringify(lcSavedDreamsRaw().find(function (s) { return s.id === d.id; })) !== JSON.stringify(t)) return false;
    window.dispatchEvent(new CustomEvent("looscid:tombstones", { detail: t })); return true;
  } catch (e) { return false; }
}
/* Nov 8 2026 (Carter: "remove deleted dream placeholder except when the dream is deleted by the original person, but only
   a thread"): a Dream its own Dreamor deleted leaves no trace when nobody replied to it. When it has replies, one line,
   "Dream deleted", stays so the thread still makes sense: no name, no words. Mod removals are different (ModRemovedDream). */
function lcHasReplies(d) {
  if (!d) return false;
  const mock = (typeof MOCK_COMMENTS !== "undefined" && MOCK_COMMENTS[d.id]) || [];
  return (d.comments || 0) > 0 || (d.replies || 0) > 0 || lcRepliesFor(d.id, d.nid).length > 0 || mock.length > 0;
}
Looscid.lcHasReplies = lcHasReplies;
// A tombstone that should show: its Dream had replies (the card's own counts are passed in when the list has them).
function lcTombstoneShows(t, d) {
  if (!t) return false;
  const raw = lcSavedDreamsRaw().find(function (s) { return s.deleted === true && s.id === t.id; }) || {};
  return lcHasReplies(Object.assign({}, d || {}, t, { comments: (d && d.comments) || t.comments || raw.comments || 0, replies: (d && d.replies) || t.replies || 0 }));
}
function DeletedDream({ dream }) {
  return lh('p', { id: "deleted-dream-" + dream.id }, "Dream deleted");
}
/* Nov 8 2026 (moderation reasons, adapted from Communities, see js/modreasons.js): a Dream a mod removed shows the reason in
   its place, one line, read in one swipe. Its author reads "Your Dream was removed by ... Reason: ...". The Circle's mods
   also get a Restore Dream button right under it. */
function ModRemovedDream({ dream, rec, modCircle }) {
  const id = "mod-removed-" + String(dream.id).replace(/[^A-Za-z0-9_-]/g, "");
  return lh('div', { className: "dc lc-mod-removed", "data-dream-id": dream.id },
    lh('p', { id: id, tabIndex: -1 }, Looscid.lcModText(rec, dream)),
    modCircle ? lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { announce(Looscid.lcModRestore(dream)); } }, "Restore Dream") : null);
}
// Slice 1: local own-root removal, with session suppression for cached cards.
const LC_DELETED_DREAMS = new Set();
function lcDeleteOwnDream(d) {
  if (!d || d.user !== ME || d.isReply || d.replyTo != null || d.circleId != null) return false;
  try {
    const saved = lcSavedDreamsRaw().find(function (s) { return s.id === d.id; });
    const ids = Array.from(new Set([d.nid, saved && saved.nid, String(d.id)].filter(function (nid) { return /^[0-9a-f]{64}$/i.test(String(nid || "")); })));
    const N = Looscid.lcNostr;
    if (ids.length) {
      if (!N || !N.hide) return false;
      ids.forEach(function (nid) { N.hide(nid); });
      const hidden = JSON.parse(localStorage.getItem("looscid_nostr_hidden") || "[]");
      if (!Array.isArray(hidden) || ids.some(function (nid) { return hidden.indexOf(nid) < 0; })) return false;
    }
    lcSyncOwnDreams([d], []);
    const remaining = JSON.parse(localStorage.getItem(LC_DREAMS_KEY) || "[]");
    if (!Array.isArray(remaining) || remaining.some(function (s) { return s && s.id === d.id; })) return false;
    LC_DELETED_DREAMS.add(String(d.id));
    window.dispatchEvent(new CustomEvent("looscid-dream-deleted", { detail: { id: d.id } }));
    return true;
  } catch (e) { return false; }
}
function useSavedDreams(dreams, setDreams) {
  const prev = useRef(dreams);
  useEffect(function () { lcSyncOwnDreams(prev.current, dreams); prev.current = dreams; }, [dreams]);
  useEffect(function () {
    if (!setDreams) return;
    const remove = function (e) {
      if (!e.detail) return;
      setDreams(function (ds) { return ds.filter(function (d) { return !(d.user === ME && !d.isReply && d.replyTo == null && d.id === e.detail.id); }); });
    };
    const restore = function (e) { if (!e.detail) return; setDreams(function (ds) {
      const t = Object.assign({}, e.detail, { user: ME }), index = prev.current.findIndex(function (d) { return d.id === t.id; });
      const out = ds.filter(function (d) { return d.id !== t.id; }); out.splice(index < 0 ? 0 : Math.min(index, out.length), 0, t); return out;
    }); };
    window.addEventListener("looscid:tombstones", restore);
    window.addEventListener("looscid-dream-deleted", remove);
    return function () { window.removeEventListener("looscid:tombstones", restore); window.removeEventListener("looscid-dream-deleted", remove); };
  }, [setDreams]);
}
/* Build 147 (2three1y, Oct 10 2026): liking is saving. One store, one name: Liked.
   looscid_liked keeps what you liked on this device, newest first (1000 at most): { k: kind, id, at, ...a small copy }.
   k is "dream" in build 147 (more kinds join in build 148). A Dream you liked or saved before build 147 is
   read as a like the first time it's seen, so nothing is lost. "bookmarked" now always equals "liked", so
   older code and backups keep working. Like looscid_dreams, it isn't in the settings backup (that holds settings). */
const LC_LIKED_KEY = "looscid_liked";
Looscid.LC_LIKED_KEY = LC_LIKED_KEY;
function lcLikedRaw() {
  try { const a = JSON.parse(localStorage.getItem(LC_LIKED_KEY) || "[]"); return Array.isArray(a) ? a.filter(function (x) { return x && x.k && x.id != null; }) : []; } catch (e) { return []; }
}
function lcLikedWrite(list) {
  try { if (list.length) localStorage.setItem(LC_LIKED_KEY, JSON.stringify(list.slice(0, 1000))); else localStorage.removeItem(LC_LIKED_KEY); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid-liked")); } catch (e) {}
}
function lcLikedHas(k, id) { const s = String(id); return lcLikedRaw().some(function (x) { return x.k === k && String(x.id) === s; }); }
function lcLikedItems(k) { const a = lcLikedRaw(); return k ? a.filter(function (x) { return x.k === k; }) : a; }
function lcDreamSnap(d) {
  const u = d.user || {};
  return { text: String(d.text || "").slice(0, 2000), nid: d.nid, created: d.created, likes: d.likes || 0, comments: d.comments || 0, redreams: d.redreams || 0, quotes: d.quotes || 0,
    user: { id: u.id, name: u.name, handle: u.handle, initials: u.initials, color: u.color, verified: !!u.verified } };
}
// Like or unlike one thing. snap is the small copy kept so it still shows in Liked after it scrolls away.
function lcLikedSet(k, id, on, snap) {
  const s = String(id), list = lcLikedRaw().filter(function (x) { return !(x.k === k && String(x.id) === s); });
  if (on) list.unshift(Object.assign({}, snap || {}, { k: k, id: s, at: Date.now() }));
  lcLikedWrite(list);
  return on;
}
// One item's fields, changed in place (148: a Liked Search's Alerts switch). Returns the new item or null.
function lcLikedPatch(k, id, patch) {
  const s = String(id), list = lcLikedRaw(); let out = null;
  list.forEach(function (x, i) { if (x.k === k && String(x.id) === s) { out = Object.assign({}, x, patch); list[i] = out; } });
  if (out) lcLikedWrite(list);
  return out;
}
// A Dream with its Liked state from the store. write=true also carries an older like or save into the store.
function lcWithLiked(d, write) {
  if (!d || d.id == null) return d;
  const has = lcLikedHas("dream", d.id), old = !!(d.liked || d.bookmarked);
  if (!has && old && write) { lcLikedSet("dream", d.id, true, lcDreamSnap(d)); }
  const on = has || (old && write);
  if (on === !!d.liked && on === !!d.bookmarked) return d;
  return Object.assign({}, d, { liked: on, bookmarked: on, likes: Math.max(0, (d.likes || 0) + (on && !d.liked ? 1 : !on && d.liked ? -1 : 0)) });
}
// Your liked Dreams for the Liked tab: the live copy when the Dream is loaded, else the copy kept when you liked it.
function lcLikedDreams(live) {
  const m = new Map((live || []).map(function (d) { return [String(d.id), d]; }));
  return lcLikedItems("dream").map(function (x) {
    const d = m.get(String(x.id));
    if (d) return Object.assign({}, d, { liked: true, bookmarked: true, likedAt: x.at });
    const u = x.user || {}, num = Number(x.id);
    return { id: String(num) === String(x.id) ? num : x.id, text: x.text || "", nid: x.nid, created: x.created, likes: Math.max(1, x.likes || 0), comments: x.comments || 0, redreams: x.redreams || 0, quotes: x.quotes || 0,
      liked: true, bookmarked: true, redreamed: false, quoted: false, likedAt: x.at, time: lcAgo(x.created || x.at),
      user: u.id === ME.id || (u.handle && u.handle === ME.handle) ? ME : { id: u.id, name: u.name || "Dreamor", handle: u.handle || "", initials: u.initials || String(u.name || "D").slice(0, 2).toUpperCase(), color: u.color || "#6d28d9", verified: !!u.verified } };
  });
}
// Re-render on any change to Liked.
function useLikedTick() { const [n, t] = useState(0); useEffect(function () { const f = function () { t(function (x) { return x + 1; }); }; window.addEventListener("looscid-liked", f); return function () { window.removeEventListener("looscid-liked", f); }; }, []); return n; }
/* Build 147: "Remove me from this Dream". A Dream that mentions your LooscidID (or tags your Nostr key)
   can be untagged on this device: the mention stops being a link to you and it stays that way (looscid_untagged). */
const LC_UNTAGGED_KEY = "looscid_untagged";
function lcUntaggedList() { try { const a = JSON.parse(localStorage.getItem(LC_UNTAGGED_KEY) || "[]"); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }
function lcIsUntagged(d) { return !!d && lcUntaggedList().indexOf(String(d.id)) >= 0; }
function lcSetUntagged(d, on) {
  const s = String(d.id), a = lcUntaggedList().filter(function (x) { return x !== s; });
  if (on) a.unshift(s);
  try { if (a.length) localStorage.setItem(LC_UNTAGGED_KEY, JSON.stringify(a.slice(0, 1000))); else localStorage.removeItem(LC_UNTAGGED_KEY); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid-untagged")); } catch (e) {}
}
function lcMyHandle() { return String(ME.handle || "").replace(/^@/, "").toLowerCase(); }
function lcMentionRe() { const h = lcMyHandle(); return h ? new RegExp("(^|[^\\w@])@" + h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w.-]*\\w)", "gi") : null; }
// Is this someone else's Dream that mentions or tags you?
function lcTagsMe(d) {
  if (!d || !d.user || d.user === ME || d.user.id === ME.id) return false;
  const re = lcMentionRe(); if (re && re.test(String(d._origText != null ? d._origText : (d.text || "")))) return true;
  let pk = ""; try { const idn = getIdentity(); pk = (idn && idn.pubkey) || ""; } catch (e) {}
  return !!pk && Array.isArray(d.tags) && d.tags.some(function (t) { return Array.isArray(t) && t[0] === "p" && t[1] === pk; });
}
// The Dream's text with your @mention turned into plain text once you removed yourself.
function lcUntaggedText(d) { const re = lcMentionRe(); return re ? String(d.text || "").replace(re, function (m, pre) { return pre + lcMyHandle(); }) : d.text; }
function useUntagTick() { const [, t] = useState(0); useEffect(function () { const f = function () { t(function (x) { return x + 1; }); }; window.addEventListener("looscid-untagged", f); return function () { window.removeEventListener("looscid-untagged", f); }; }, []); }
/* Build 147: your plain Redreams are kept on this device too (looscid_redreams: { id, at, ...a small copy }), so the
   Redreams tab on your profile shows them after you move around or reload. Quotes are Dreams you wrote, kept in looscid_dreams. */
const LC_REDREAMS_KEY = "looscid_redreams";
function lcRedreamsRaw() { try { const a = JSON.parse(localStorage.getItem(LC_REDREAMS_KEY) || "[]"); return Array.isArray(a) ? a.filter(function (x) { return x && x.id != null; }) : []; } catch (e) { return []; } }
function lcRedreamHas(id) { const s = String(id); return lcRedreamsRaw().some(function (x) { return String(x.id) === s; }); }
function lcRedreamSet(d, on) {
  const s = String(d.id), list = lcRedreamsRaw().filter(function (x) { return String(x.id) !== s; });
  if (on) list.unshift(Object.assign(lcDreamSnap(d), { id: s, at: Date.now() }));
  try { if (list.length) localStorage.setItem(LC_REDREAMS_KEY, JSON.stringify(list.slice(0, 1000))); else localStorage.removeItem(LC_REDREAMS_KEY); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid-redreams")); } catch (e) {} // Round 5 fixes: an open profile updates its counts
}
/* Build 147, from Feditext's profile menu: a private note about a Dreamor, Mute, and Hide Redreams. All on this device,
   by @handle: looscid_dreamor_notes { handle: text }, looscid_muted_dreamors [handles], looscid_hide_redreams [handles]. */
function lcPeopleList(key) { try { const a = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }
function lcPeopleSet(key, handle, on) {
  const h = lcHandle(handle); if (!h) return;
  const a = lcPeopleList(key).filter(function (x) { return x !== h; }); if (on) a.unshift(h);
  try { if (a.length) localStorage.setItem(key, JSON.stringify(a.slice(0, 500))); else localStorage.removeItem(key); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid:blocked")); } catch (e) {}
}
function lcPeopleHas(key, handle) { const h = lcHandle(handle); return !!h && lcPeopleList(key).indexOf(h) >= 0; }
function lcIsMuted(user) { return !!user && typeof user === "object" && lcPeopleHas("looscid_muted_dreamors", user.handle); }
function lcNoteFor(handle) { try { const o = JSON.parse(localStorage.getItem("looscid_dreamor_notes") || "{}"); return (o && typeof o === "object" && o[lcHandle(handle)]) || ""; } catch (e) { return ""; } }
function lcSetNote(handle, text) {
  let o = {}; try { o = JSON.parse(localStorage.getItem("looscid_dreamor_notes") || "{}") || {}; } catch (e) {}
  const h = lcHandle(handle), t = lcCap(String(text || "").trim(), "note"); if (!h) return;
  if (t) o[h] = t; else delete o[h];
  try { if (Object.keys(o).length) localStorage.setItem("looscid_dreamor_notes", JSON.stringify(o)); else localStorage.removeItem("looscid_dreamor_notes"); } catch (e) {}
}
/* Nov 9 2026 (UI audit, top 10 #5; Carter: guests read, they don't like): Like, ReDream and Follow need a LooscidID key,
   because Rem saves each one under your key so everyone sees it. A Guest (or an old LooscidID with no key) used to get a
   fake like that only lived on this phone. Now pressing one of them opens one plain question with one button that makes
   your LooscidID (Looscid.lcMakeIdNow). Taking a like or follow back is never blocked. A locked key is fine: the like waits
   on this device and goes to Rem when you unlock. Returns true when it stopped the action. */
const LC_GATE_WORDS = { like: ["like Dreams", "Like"], redream: ["ReDream", "ReDream"], follow: ["follow Dreamors", "Follow"], dream: ["Dream", "Dream"] };
function lcKeyGate(what) {
  const N = Looscid.lcNostr, st = N && N.state ? N.state() : null;
  if (st && st.canDream) return false;
  const from = document.activeElement;
  try { window.dispatchEvent(new CustomEvent("looscid:needkey", { detail: { what: LC_GATE_WORDS[what] ? what : "like", from: from } })); } catch (e) {}
  return true;
}
function LcKeyGateHost() {
  const [st, setSt] = useState(null);
  const hRef = useRef(null), boxRef = useRef(null);
  useEffect(function () {
    const f = function (e) { setSt({ what: e.detail.what, from: e.detail.from, n: Date.now() }); };
    window.addEventListener("looscid:needkey", f); return function () { window.removeEventListener("looscid:needkey", f); };
  }, []);
  useEffect(function () { if (!st) return; const t = setTimeout(function () { if (hRef.current) hRef.current.focus(); }, 60); return function () { clearTimeout(t); }; }, [st && st.n]);
  if (Looscid.useInertBehind) Looscid.useInertBehind(boxRef);
  if (!st) return null;
  const w = LC_GATE_WORDS[st.what];
  const close = function () { const el = st.from; setSt(null); setTimeout(function () { if (el && el.focus && document.contains(el)) el.focus(); }, 0); };
  const make = function () { setSt(null); lcMakeIdNow(); };
  return lh('div', { className: "lc-q-ov", ref: boxRef },
    lh('div', { className: "lc-q", role: "dialog", "aria-modal": "true", "aria-labelledby": "lc-gate-h",
        onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } else if (Looscid.lcTrapTab) Looscid.lcTrapTab(e, e.currentTarget); } },
      lh('h2', { id: "lc-gate-h", tabIndex: -1, ref: hRef, className: "lc-q-h lc-q-t" }, "Make a LooscidID to " + w[0]),
      lh('div', { className: "lc-q-intro" }, lh('p', null, "Guests can look around everything. To " + w[0] + ", you need a LooscidID, so your " + w[1] + " is saved on Rem and other people can see it. It takes one step, with no email and no phone number.")),
      lh('div', { className: "lc-q-btns" },
        lh('button', { type: "button", id: "lc-gate-make", className: "btn bp lc-big", onClick: make }, "Make my LooscidID"),
        lh('button', { type: "button", className: "btn bgb lc-big", onClick: close }, "Not now"))));
}
Object.assign(Looscid, { lcKeyGate, LcKeyGateHost });
function useDreams(init) {
  const [dreams, setDreams] = useState(function () { return (init || []).map(function (d) { d = lcWithLiked(d, true); return !d.redreamed && d.id != null && lcRedreamHas(d.id) ? Object.assign({}, d, { redreamed: true, redreams: (d.redreams || 0) + 1 }) : d; }); });
  useSavedDreams(dreams, setDreams);
  // Build 147: a like anywhere shows everywhere (the feed, a profile, Liked), with no reload.
  useEffect(function () { const f = function () { setDreams(function (ds) { let ch = false; const out = ds.map(function (d) { const n = lcWithLiked(d, false); if (n !== d) ch = true; return n; }); return ch ? out : ds; }); }; window.addEventListener("looscid-liked", f); return function () { window.removeEventListener("looscid-liked", f); }; }, []);
  // Liking is saving (build 147): one toggle, kept in Liked. tb (the old Save) is the same toggle.
  const tl = id => { if (!lcLikedHas("dream", id) && lcKeyGate("like")) return; setDreams(ds => ds.map(d => { if (d.id !== id) return d; const on = !d.liked; lcLikedSet("dream", d.id, on, lcDreamSnap(d)); return {...d, liked:on, bookmarked:on, likes:Math.max(0,(d.likes||0)+(on?1:-1))}; })); };
  const tr = id => { if (lcKeyGate("redream")) return; setDreams(ds => ds.map(d => { if (d.id !== id) return d; lcRedreamSet(d, true); return {...d, redreamed:true, redreams:(d.redreams||0)+1}; })); };
  const tur = id => setDreams(ds => ds.map(d => { if (d.id !== id) return d; lcRedreamSet(d, false); return {...d, redreamed:false, redreams:Math.max(0,(d.redreams||0)-1)}; }));
  const tq = id => setDreams(ds => ds.map(d => d.id===id ? {...d, quoted:true, quotes:(d.quotes||0)+1} : d));
  const tuq = id => setDreams(ds => ds.map(d => d.id===id ? {...d, quoted:false, quotes:Math.max(0,(d.quotes||1)-1)} : d));
  const tb = tl;
  // Increment comment count when a comment is posted - keeps feed count in sync
  const tc = id => setDreams(ds => ds.map(d => d.id===id ? {...d, comments:d.comments+1} : d));
  return {dreams, setDreams, tl, tr, tur, tq, tuq, tb, tc};
}
/* --- ICONS ------------------------------- */
const Ic = {
  Home:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"          ,}), React.createElement('polyline', { points: "9 22 9 12 15 12 15 22"       ,})),
  Bell:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"        ,}), React.createElement('path', { d: "M13.73 21a2 2 0 01-3.46 0"     ,})),
  Srch:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('circle', { cx: "11", cy: "11", r: "8",}), React.createElement('line', { x1: "21", y1: "21", x2: "16.65", y2: "16.65",})),
  Pls:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('line', { x1: "12", y1: "5", x2: "12", y2: "19",}), React.createElement('line', { x1: "5", y1: "12", x2: "19", y2: "12",})),
  Dots:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('circle', { cx: "5", cy: "12", r: "1.2",}), React.createElement('circle', { cx: "12", cy: "12", r: "1.2",}), React.createElement('circle', { cx: "19", cy: "12", r: "1.2",})),
  Hrt:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"                ,})),
  HrtF:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "currentColor", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"                ,})),
  Cmt:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"             ,})),
  Rep:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('polyline', { points: "17 1 21 5 17 9"     ,}), React.createElement('path', { d: "M3 11V9a4 4 0 014-4h14"    ,}), React.createElement('polyline', { points: "7 23 3 19 7 15"     ,}), React.createElement('path', { d: "M21 13v2a4 4 0 01-4 4H3"     ,})),
  Quot:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"                           ,}), React.createElement('path', { d: "M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"                   ,})),
  Bkm:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"         ,})),
  BkmF:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "currentColor", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"         ,})),
  Img:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('rect', { x: "3", y: "3", width: "18", height: "18", rx: "2",}), React.createElement('circle', { cx: "8.5", cy: "8.5", r: "1.5",}), React.createElement('polyline', { points: "21 15 16 10 5 21"     ,})),
  Snd:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('line', { x1: "22", y1: "2", x2: "11", y2: "13",}), React.createElement('polygon', { points: "22 2 15 22 11 13 2 9 22 2"         ,})),
  Bck:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('polyline', { points: "15 18 9 12 15 6"     ,})),
  Chv:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('polyline', { points: "9 18 15 12 9 6"     ,})),
  Pin:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"        ,}), React.createElement('circle', { cx: "12", cy: "10", r: "3",})),
  Lnk:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"        ,}), React.createElement('path', { d: "M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"         ,})),
  Cal:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('rect', { x: "3", y: "4", width: "18", height: "18", rx: "2",}), React.createElement('line', { x1: "16", y1: "2", x2: "16", y2: "6",}), React.createElement('line', { x1: "8", y1: "2", x2: "8", y2: "6",}), React.createElement('line', { x1: "3", y1: "10", x2: "21", y2: "10",})),
  Usr:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"        ,}), React.createElement('circle', { cx: "9", cy: "7", r: "4",})),
  Flg:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"            ,}), React.createElement('line', { x1: "4", y1: "22", x2: "4", y2: "15",})),
  Blk:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('circle', { cx: "12", cy: "12", r: "10",}), React.createElement('line', { x1: "4.93", y1: "4.93", x2: "19.07", y2: "19.07",})),
  Mut:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('polygon', { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5"             ,}), React.createElement('line', { x1: "23", y1: "9", x2: "17", y2: "15",}), React.createElement('line', { x1: "17", y1: "9", x2: "23", y2: "15",})),
  Lock:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('rect', { x: "3", y: "11", width: "18", height: "11", rx: "2",}), React.createElement('path', { d: "M7 11V7a5 5 0 0110 0v4"     ,})),
  Eye:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"        ,}), React.createElement('circle', { cx: "12", cy: "12", r: "3",})),
  Play:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "currentColor",}, React.createElement('polygon', { points: "5 3 19 12 5 21 5 3"       ,})),
  Pause: p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "currentColor",}, React.createElement('rect', { x: "6", y: "4", width: "4", height: "16",}), React.createElement('rect', { x: "14", y: "4", width: "4", height: "16",})),
  Vol:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('polygon', { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5"             ,}), React.createElement('path', { d: "M15.54 8.46a5 5 0 010 7.07"     ,})),
  Full:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"                  ,})),
  Sml:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('circle', { cx: "12", cy: "12", r: "10",}), React.createElement('path', { d: "M8 14s1.5 2 4 2 4-2 4-2"      ,}), React.createElement('line', { x1: "9", y1: "9", x2: "9.01", y2: "9",}), React.createElement('line', { x1: "15", y1: "9", x2: "15.01", y2: "9",})),
  Font:  p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('polyline', { points: "4 7 4 4 20 4 20 7"       ,}), React.createElement('line', { x1: "9", y1: "20", x2: "15", y2: "20",}), React.createElement('line', { x1: "12", y1: "4", x2: "12", y2: "20",})),
  Mn:    p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"          ,})),
  Key:   p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "none", stroke: "currentColor", strokeWidth: "1.9",}, React.createElement('path', { d: "M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"                  ,})),
  X:     p => React.createElement('svg', { ...p, viewBox: "0 0 24 24"   , fill: "currentColor",}, React.createElement('path', { d: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"          ,})),
};
/* 2three1y (Oct 12, 5:44 PM): VoiceOver's rotor offered Image Recognition, because icon svgs inside buttons were exposed
   as unlabeled images. Every icon is decorative (its button or row carries the name), so each one is aria-hidden and
   never focusable, unless a caller gives it a real name (aria-label or a role). */
Object.keys(Ic).forEach(function (k) { const draw = Ic[k]; Ic[k] = function (p) { p = p || {}; return draw(Object.assign(p["aria-label"] || p.role ? {} : { "aria-hidden": "true" }, { focusable: "false" }, p)); }; });
Looscid.Ic = Ic;
/* --- SHARED COMPONENTS ------------------- */
function Av({user, size=40}) {
  return (
    React.createElement('div', {
      className: "av",
      role: "img",
      "aria-label": (user.name || user.initials) + "'s profile picture",
      style: {width:size, height:size, fontSize:size*0.35, background:`linear-gradient(135deg,${user.color||"#6d28d9"},#a855f7)`},
    },
      React.createElement('span', {"aria-hidden":"true"}, user.initials)
    )
  );
}
function ChkMark() {
  return (
    React.createElement('svg', { viewBox: "0 0 12 10"   , width: "9", height: "9", "aria-hidden": "true", focusable: "false",}
      , React.createElement('polyline', { points: "1,5 4.5,8.5 11,1"  , stroke: "#fff", strokeWidth: "2.5", fill: "none", strokeLinecap: "round", strokeLinejoin: "round",})
    )
  );
}
/* Nov 8 2026 (Carter, 12:51 PM): one shared counter for Like on Dreams, Cherry reply Like and the issue tracker's
   Agree/Disagree. Same markup, same CSS (cbx-wrap + lc-count in css/a11y.css), same VoiceOver read: the button's name is
   its words ("Unlike, 12 likes", "you + 3 others agree"). Nov 9 2026: no aria-pressed any more (STANDING, Carter Nov 8
   9:43 PM: a button changes its words when it's on, Like to Unlike, never a pressed toggle). Dislike is gone. h is React.createElement
   or Looscid.lcEl, both work. o: { on, cls (the "on" class, e.g. liked), label, text, onClick, disabled, id, extra } */
function lcCountBtn(h, o) {
  o = o || {};
  const box = h('div', { className: "cbx-box" }, o.on ? h('svg', { viewBox: "0 0 12 10", width: "9", height: "9", "aria-hidden": "true", focusable: "false" },
    h('polyline', { points: "1,5 4.5,8.5 11,1", stroke: "#fff", strokeWidth: "2.5", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" })) : null);
  return h('button', Object.assign({ type: "button", className: "cbx-wrap lc-count" + (o.on ? " " + (o.cls || "liked") : "") + (o.className ? " " + o.className : ""),
    "aria-label": o.label, /* Nov 9 2026: no aria-pressed. STANDING (Carter, Nov 8): the words say the state (Like, Unlike) */ disabled: o.disabled || undefined, onClick: o.onClick }, o.id ? { id: o.id } : {}, o.extra || {}),
    box, h('span', null, o.text == null ? o.label : o.text));
}
function Cbx({on, onToggle, label}) {
  return (
    React.createElement('button', { className: "cbx" + (on?" on":""), onClick: onToggle, 'aria-checked': on, role: "checkbox", 'aria-label': label,}
      , on && React.createElement(ChkMark, null)
    )
  );
}
function Modal({onClose, title, subtitle, children}) {
  return (
    React.createElement('div', { className: "ov", onClick: e => e.target===e.currentTarget && onClose(),}
      , React.createElement('div', { className: "msh", role: "dialog", "aria-modal": "true", 'aria-label': title||"Menu", onKeyDown: e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); } },}
        , React.createElement('div', { className: "mhd", "aria-hidden":"true",})
        , React.createElement('div', { className: "min",}
          , title && React.createElement('div', {
              style:{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:subtitle?4:12},
            },
            React.createElement('h2', { className: "mtt", style:{margin:0,flex:1,fontWeight:400}}, title), // Round 5 fixes: the title is a heading (it was plain text)
            React.createElement('button', Object.assign({
              type: "button", className: "lc-close", onClick: onClose,
            }, lcCloseProps(title)), "Close")
          )
          , subtitle && React.createElement('div', { className: "msb",}, subtitle)
          , children
        )
      )
    )
  );
}
/* Bottom-anchored pop-up menu — matches Base44 design */

/* --- Dream options: an inline disclosure under each Dream (no modal, no focus trap) --- */
function lcThreadOf(d) { const reps = lcRepliesFor(d.id, d.nid).concat((typeof MOCK_COMMENTS !== "undefined" && MOCK_COMMENTS[d.id]) || []).slice().sort(function (x, y) { return lcWhen(x) - lcWhen(y); }); return [d].concat(reps.map(function (r) { return Object.assign({ isReply: true }, r); })); }
function lcHearThread(d) {
  const parts = []; lcThreadOf(d).forEach(function (x, i) { const p = lcDreamSpeechParts(x); if (i > 0) p.forEach(function (q) { q.secondary = true; }); parts.push.apply(parts, p); });
  return LcSpeech.speak(parts);
}
// The Dream above a Dream's actions: the thread as an ordered list, or a translation.
function DreamExtra({ extra, dream, onClose }) {
  const ref = useRef(null);
  useEffect(function () { if (ref.current) ref.current.focus(); }, [extra.kind]);
  const close = lh('button', Object.assign({ type: "button", className: "lc-close", onClick: onClose }, lcCloseProps(extra.kind === "thread" ? "thread" : extra.kind === "info" ? "Dream info" : extra.kind === "people" ? (extra.which === "likes" ? "Liked by" : "Redreamed by") : "translation")), "Close");
  if (extra.kind === "info") return lh('section', { className: "lc-extra", "aria-labelledby": "inf-h-" + dream.id },
    lh('h3', { id: "inf-h-" + dream.id, className: "lc-sub-h", tabIndex: -1, ref: ref }, "Dream info"),
    lh('ul', { className: "lc-info-list", role: "list" }, lcDreamInfoLines(dream).map(function (l, i) { return lh('li', { key: i }, l); })), close);
  if (extra.kind === "people") return lh(DreamPeople, { extra: extra, dream: dream, close: close, headRef: ref });
  if (extra.kind === "edit") return lh(DreamEdit, { dream: dream, onClose: onClose, headRef: ref });
  if (extra.kind === "history") {
    const hs = (Array.isArray(dream.edits) ? dream.edits : []).slice().reverse();
    return lh('section', { className: "lc-extra", "aria-labelledby": "hist-h-" + dream.id },
      lh('h3', { id: "hist-h-" + dream.id, className: "lc-sub-h", tabIndex: -1, ref: ref }, "Edit history"),
      lh('ol', { className: "lc-info-list lc-hist", role: "list" },
        lh('li', { key: "now" }, lh('span', { className: "lc-hist-when" }, "Now, edited " + (lcFullTime(dream.editedAt) || "") + ": "), dream.text),
        hs.map(function (v, i) { return lh('li', { key: i }, lh('span', { className: "lc-hist-when" }, (i === hs.length - 1 ? "Original, " : "Earlier, ") + (lcFullTime(v.at) || "") + ": "), v.text); })),
      close);
  }
  if (extra.kind === "thread") {
    const t = lcThreadOf(dream);
    return lh('section', { className: "lc-extra", "aria-labelledby": "thr-h-" + dream.id },
      lh('h3', { id: "thr-h-" + dream.id, className: "lc-sub-h", tabIndex: -1, ref: ref }, "Thread (" + fmt(t.length) + (t.length === 1 ? " Dream)" : " Dreams)")), // Round 7.20 (#150): counts in parens
      lh('ol', { className: "lc-thread" }, t.map(function (x, i) { return lh('li', { key: x.id || i }, lh('span', { className: "lc-thread-who" }, (i ? "Reply from " : "") + ((x.user && x.user.name) || "Someone") + ": "), lcSpeechText(x.text)); })),
      lh('div', { className: "lc-inrow" },
        lh('button', { type: "button", className: "btn bgb lc-btn", "aria-disabled": LcSpeech.ok ? undefined : "true", onClick: function () { if (!LcSpeech.ok) { announce("Hear thread isn't available: this browser can't read aloud."); return; } lcHearThread(dream); } }, "Hear thread"),
        lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { LcSpeech.stop(); } }, "Stop"), close));
  }
  return lh('section', { className: "lc-extra", "aria-labelledby": "tr-h-" + dream.id },
    lh('h3', { id: "tr-h-" + dream.id, className: "lc-sub-h", tabIndex: -1, ref: ref }, "Translation"),
    lh('p', { lang: extra.lang === "en" ? "en-US" : (extra.lang || undefined) }, extra.text || "Translating…"), close);
}
// Build 152 prep (#99, part 3): the edit box under the Dream. Save keeps the old text in Edit history.
function DreamEdit({ dream, onClose, headRef }) {
  const [text, setText] = useState(String(dream.text || "")), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const what = dream.replyTo ? "reply" : "Dream";
  const save = function () {
    const t = text.trim(); if (busy) return;
    if (!t) { setMsg("Type something first."); announce("Type something first."); return; }
    if (t === String(dream.text || "").trim()) { setMsg("Nothing changed."); announce("Nothing changed."); return; }
    lcEditSave(dream, t);
    const N = Looscid.lcNostr, nid = dream.nid;
    if (nid && N && N.publishEdit) { setBusy(true); N.publishEdit(nid, t).then(function (r) {
        // Nov 7 2026: the edit goes to the Looscid server, and to Nostr relays only with the Nostr bridge on (js/net.js).
        if (r && r.server && r.total === 1) { announce("Saved. It shows as Edited, and the edit went to Looscid."); onClose(); return; }
        announce(r && r.ok ? "Saved. It shows as Edited, and the edit went to " + (r.server ? "Looscid and " : "") + r.ok + " of " + r.total + " relays." : "Saved here. It shows as Edited. " + (r && r.err === "locked" ? "Enter your passcode to send the edit to Nostr." : r && r.err === "nokey" ? "Add a Nostr key to send edits to Nostr." : "Couldn't send the edit to Nostr.")); onClose(); }); return; }
    announce("Saved. It shows as Edited."); onClose();
  };
  return lh('section', { className: "lc-extra", "aria-labelledby": "edit-h-" + dream.id },
    lh('h3', { id: "edit-h-" + dream.id, className: "lc-sub-h", tabIndex: -1, ref: headRef }, dream.replyTo ? "Edit reply" : "Edit Dream"),
    lh('label', { htmlFor: "edit-t-" + dream.id, className: "lc-label" }, "Text of your " + what),
    lh('textarea', { id: "edit-t-" + dream.id, className: "inp lc-text", rows: 4, value: text, onChange: function (e) { setText(e.target.value); } }),
    lh('div', { className: "lc-inrow" },
      lh('button', { type: "button", id: "edit-save-" + dream.id, className: "btn bp lc-btn", "aria-disabled": busy ? "true" : undefined, onClick: save }, "Save"),
      lh('button', { type: "button", id: "edit-cancel-" + dream.id, className: "btn bgb lc-btn", onClick: onClose }, "Cancel")),
    msg ? lh('p', { className: "lc-muted" }, msg) : null);
}
// Build 152 prep (#99): Liked by / Redreamed by. Your own Like or Redream is on this device; others come from Nostr.
function DreamPeople({ extra, dream, close, headRef }) {
  const likes = extra.which === "likes", title = likes ? "Liked by" : "Redreamed by";
  const [st, setSt] = useState({ state: "loading", pks: [] });
  useEffect(function () {
    let live = true; const N = Looscid.lcNostr;
    if (!dream.nid || !N || !N.fetchReactions) { setSt({ state: "none", pks: [] }); return; }
    setSt({ state: "loading", pks: [] });
    N.fetchReactions(dream.nid).then(function (r) { if (!live) return; const pks = (likes ? r.likes : r.redreams) || []; setSt({ state: r.err ? "err" : "done", pks: pks });
      if (pks.length) lcNostrLearnNames(pks); });
    return function () { live = false; };
  }, [dream.nid, extra.which]);
  const [, bumpNames] = useState(0); // names learned from Nostr profiles arrive later
  useEffect(function () { const f = function () { bumpNames(function (x) { return x + 1; }); }; window.addEventListener("looscid:pms", f); return function () { window.removeEventListener("looscid:pms", f); }; }, []);
  const meIn = likes ? !!dream.liked : !!(dream.redreamed || dream.quoted);
  const total = likes ? (+dream.likes || 0) : (+dream.redreams || 0);
  const names = (meIn ? ["You"] : []).concat(st.pks.filter(function (pk) { return !(Looscid.lcNostr && Looscid.lcNostr.state && Looscid.lcNostr.state().pubkey === pk); }).map(function (pk) { return lcNostrName(pk); }));
  const shown = names.length;
  const note = st.state === "loading" ? "Looking on Nostr…" : st.state === "err" ? "Couldn't reach Nostr relays." :
    shown === 0 ? (total > 0 ? (likes ? "Looscid can't see who liked this Dream. " : "Looscid can't see who Redreamed this Dream. ") + total + (likes ? (total === 1 ? " Like" : " Likes") : (total === 1 ? " Redream" : " Redreams")) + " in total." : (likes ? "No Likes yet." : "No Redreams yet.")) :
    total > shown && !dream.nid ? "Looscid can't see the other " + (total - shown) + "." : "";
  // Build 152 fix: said once in #looscid-live when the list is ready, like "Liked by, 3 Dreamors".
  const said = useRef("");
  useEffect(function () {
    if (st.state === "loading" || said.current === extra.which) return; said.current = extra.which;
    announce(title + ", " + shown.toLocaleString("en-US") + (shown === 1 ? " Dreamor" : " Dreamors") + (note ? ". " + note : "."));
  }, [st.state, extra.which]);
  return lh('section', { className: "lc-extra", "aria-labelledby": "ppl-h-" + dream.id },
    lh('h3', { id: "ppl-h-" + dream.id, className: "lc-sub-h", tabIndex: -1, ref: headRef }, title),
    shown ? lh('ul', { className: "lc-info-list", role: "list" }, names.map(function (n, i) { return lh('li', { key: i }, n); })) : null,
    note ? lh('p', { className: "lc-muted" }, note) : null, close);
}
async function lcTranslate(text, to) {
  if (!lcTranslateOk()) throw new Error("not available");
  let from = "en";
  try { if ("LanguageDetector" in self) { const det = await self.LanguageDetector.create(); const r = await det.detect(text); if (r && r[0] && r[0].detectedLanguage && r[0].detectedLanguage !== "und") from = r[0].detectedLanguage; } } catch (e) {}
  if (from === to) return { text: text, same: true };
  const tr = await self.Translator.create({ sourceLanguage: from, targetLanguage: to });
  return { text: await tr.translate(text) };
}
// Dream options: the shared mini pop-up menu, real actions only (Mute, Block and Report are on
// the Coming soon list in Looscid Labs until they work).
/* Share uses the phone's own share sheet (2three1y, Oct 12): it has Copy and, in Chrome, a QR code, so Looscid's own
   Copy link and QR code items are gone. Share hands the sheet a title and the link only. Cancelling the sheet does
   nothing and says nothing. Only when there is no share sheet, or it fails for another reason, is the link copied
   instead (copy). When the sheet closes, focus goes back to the menu button (back returns it). */
function lcShareLink(o) {
  const back = function () { try { const b = o.back && o.back(); if (b && b.focus && document.activeElement !== b) b.focus(); } catch (e) {} };
  if (!navigator.share || typeof navigator.share !== "function") { o.copy(); return; }
  let p;
  try { p = navigator.share({ title: o.title, url: o.url }); }
  catch (e) { if (e && e.name === "AbortError") { back(); return; } o.copy(); return; }
  Promise.resolve(p).then(back, function (e) { back(); if (!(e && e.name === "AbortError")) o.copy(); });
}
function lcShareText(text, what) {
  if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { announce(what + " copied, ready to share."); }, function () { announce("Copy is not available here."); });
  else announce("Sharing is not available in this browser.");
}
/* Build 152 prep (#99): Copy link, Open original, Dream info, Liked by and Redreamed by. A Dream's public address is its
   Nostr note on njump.me (a public Nostr web viewer), or its own address when it came from Mastodon or another network
   with one. A Dream that is only on this device has no address yet. */
function lcDreamNet(d) { if (!d) return "looscid"; if (d.fromServer) return "looscid"; /* Nov 7 2026: from the Looscid server */ if (d.net === "activitypub" || d.net === "mastodon") return "mastodon"; if (d.net === "nostr" || (d.user && d.user.net === "nostr")) return "nostr"; return d.nid ? "looscid+nostr" : "looscid"; }
function lcDreamUrl(d) {
  if (d && typeof d.url === "string" && /^https:\/\//i.test(d.url)) return d.url;
  const nid = d && d.nid; if (!nid || !/^[0-9a-f]{64}$/i.test(nid)) return "";
  try { if (window.NostrTools) return "https://njump.me/" + window.NostrTools.nip19.noteEncode(nid.toLowerCase()); } catch (e) {}
  return "https://njump.me/" + nid.toLowerCase();
}
function lcCopyLine(text, what) {
  const done = function () { announce(what + " copied."); };
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, function () { announce("Couldn't copy. " + what + ": " + text); }); return; } } catch (e) {}
  announce("Couldn't copy. " + what + ": " + text);
}
/* Build 152 prep (#99, part 4): a profile's own places. Its LooscidID link (this site with #@handle, which opens the
   profile, see lcOpenProfileLink), and where it lives on other networks, for Open original profile: Nostr (njump.me, a
   public Nostr web viewer), Mastodon (the account's own server) and Bluesky (bsky.app). lcNpub turns a Nostr public key
   in hex into its npub (bech32, NIP-19) without loading the Nostr tools. */
function lcNpub(hex) {
  const h = String(hex || "").toLowerCase(); if (!/^[0-9a-f]{64}$/.test(h)) return "";
  const CH = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", G = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
  const data = []; let acc = 0, bits = 0;
  for (let i = 0; i < 32; i++) { acc = ((acc << 8) | parseInt(h.substr(i * 2, 2), 16)) & 0xfff; bits += 8; while (bits >= 5) { bits -= 5; data.push((acc >> bits) & 31); } }
  if (bits) data.push((acc << (5 - bits)) & 31);
  const hrp = "npub", vals = [];
  for (let i = 0; i < hrp.length; i++) vals.push(hrp.charCodeAt(i) >> 5);
  vals.push(0); for (let i = 0; i < hrp.length; i++) vals.push(hrp.charCodeAt(i) & 31);
  const all = vals.concat(data, [0, 0, 0, 0, 0, 0]); let chk = 1;
  all.forEach(function (v) { const top = chk >> 25; chk = ((chk & 0x1ffffff) << 5) ^ v; for (let i = 0; i < 5; i++) if ((top >> i) & 1) chk ^= G[i]; });
  chk ^= 1; const cs = []; for (let p = 0; p < 6; p++) cs.push((chk >> (5 * (5 - p))) & 31);
  return hrp + "1" + data.concat(cs).map(function (v) { return CH[v]; }).join("");
}
function lcProfileLink(handle) { return location.origin + LOOSCID_BASE + "#@" + String(handle || "").replace(/^@/, ""); }
function lcProfileOriginals(user, logins) {
  const u = user || {}, out = [], seen = {};
  const add = function (net, label, url) { if (!url || seen[net] || !/^https:\/\/[^\s"<>]+$/i.test(url)) return; seen[net] = 1; out.push({ net: net, label: label, url: url }); };
  const ls = Array.isArray(logins) ? logins : [];
  // Nostr: the npub, from the profile, its id ("npub:<hex>" for Dreamors from Nostr) or its Nostr login.
  let np = "";
  const fromAny = function (v) { v = String(v || "").trim(); if (/^npub1[02-9ac-hj-np-z]{58}$/.test(v)) return v; return lcNpub(v.replace(/^npub:/, "")); };
  [u.npub, u.pk, u.pubkey, /^npub:/.test(String(u.id || "")) ? u.id : ""].concat(ls.filter(function (m) { return m && m.provider === "nostr"; }).map(function (m) { return m.publicId; }))
    .some(function (v) { np = fromAny(v); return !!np; });
  if (np) add("nostr", "Nostr", "https://njump.me/" + np);
  // Mastodon and the fediverse: @name@server, from the profile or its login; or the profile's own address.
  const accts = [u.acct, (u.net === "mastodon" || u.net === "activitypub") ? u.handle : ""].concat(ls.filter(function (m) { return m && m.provider === "activitypub"; }).map(function (m) { return m.publicId; }));
  accts.some(function (a) { const m = /^@?([A-Za-z0-9_.\-]+)@([A-Za-z0-9.\-]+\.[A-Za-z]{2,})$/.exec(String(a || "").trim()); if (m) add("mastodon", "Mastodon", "https://" + m[2].toLowerCase() + "/@" + m[1]); return !!m; });
  if (!seen.mastodon && (u.net === "mastodon" || u.net === "activitypub") && typeof u.url === "string") add("mastodon", "Mastodon", u.url);
  // Bluesky: the handle (name.bsky.social) or did, from the profile or its login.
  [u.bsky, u.bluesky, u.did, u.net === "bluesky" || u.net === "atproto" ? u.handle : ""].concat(ls.filter(function (m) { return m && m.provider === "atproto"; }).map(function (m) { return m.publicId; }))
    .some(function (b) { const v = String(b || "").trim().replace(/^@/, ""); const ok = /^did:[a-z]+:[A-Za-z0-9._:%\-]+$/.test(v) || /^[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)+$/.test(v); if (ok) add("bluesky", "Bluesky", "https://bsky.app/profile/" + v); return ok; });
  return out;
}
/* Build 152 prep (#99, part 4b): Lists, laid out like Feditext's (Feditext by Metabolist; layout only, no code).
   Lists of Dreamors you make yourself, private to you: make, rename and delete them in More, Lists, and add or remove
   a Dreamor from a profile's options (Add to list). A list's page shows its Dreamors' Dreams. Kept on this device in
   looscid_lists, a JSON array, oldest first: { id: "l<time><random>", name, members: [{ id, handle, name, net }],
   created, shown } (shown, part 4d: on your profile's Lists tab for others; false until you choose). 100 lists at most, 500 Dreamors each. In Backup and Import (LC_EXPORT_KEYS, added at the end); an import
   adds the backup's lists to yours and, for a list you both have, its Dreamors (yours win on names). */
const LC_LISTS_KEY = "looscid_lists", LC_LISTS_MAX = 100, LC_LIST_MEMBERS_MAX = 500;
function lcListMemberKey(u) { if (!u) return ""; const h = u.handle ? lcHandle(String(u.handle)) : ""; return h ? "h:" + h.toLowerCase() : (u.id != null ? "i:" + String(u.id) : ""); }
function lcListMemberOk(m) { return !!m && typeof m === "object" && !!lcListMemberKey(m) && (m.handle == null || typeof m.handle === "string") && (m.name == null || typeof m.name === "string"); }
function lcListOk(l) { return !!l && typeof l === "object" && typeof l.id === "string" && /^[A-Za-z0-9_\-]{1,40}$/.test(l.id) && typeof l.name === "string" && l.name.trim() !== "" && Array.isArray(l.members); }
function lcListClean(l) { return { id: l.id, name: lcCap(String(l.name).trim(), "listName"), members: l.members.filter(lcListMemberOk).slice(0, LC_LIST_MEMBERS_MAX).map(lcListMemberSnap), created: typeof l.created === "string" ? l.created : "", shown: l.shown === true }; }
function lcListMemberSnap(u) {
  const m = { id: typeof u.id === "number" || typeof u.id === "string" ? u.id : null, handle: u.handle ? String(u.handle).slice(0, 120) : "", name: String(u.name || u.displayName || "").slice(0, 120) };
  if (u.net) m.net = String(u.net).slice(0, 20);
  return m;
}
function lcListsRead() {
  try { const a = JSON.parse(localStorage.getItem(LC_LISTS_KEY) || "[]"); return Array.isArray(a) ? a.filter(lcListOk).map(lcListClean) : []; } catch (e) { return []; }
}
function lcListsWrite(list) {
  try { localStorage.setItem(LC_LISTS_KEY, JSON.stringify(list.slice(-LC_LISTS_MAX))); } catch (e) { return false; }
  try { window.dispatchEvent(new Event("looscid:lists")); } catch (e) {}
  return true;
}
function useListsTick() { useIdListTick("looscid:lists"); }
function lcListGet(id) { return lcListsRead().find(function (l) { return l.id === id; }) || null; }
function lcListNameTaken(name, exceptId) { const n = String(name || "").trim().toLowerCase(); return lcListsRead().some(function (l) { return l.id !== exceptId && l.name.toLowerCase() === n; }); }
// Returns the new list, or { error } with words to say.
function lcListCreate(name) {
  const n = lcCap(String(name || "").trim(), "listName");
  if (!n) return { error: "Type a name for the list first." };
  if (lcListNameTaken(n)) return { error: "You already have a list called " + n + "." };
  const have = lcListsRead();
  if (have.length >= LC_LISTS_MAX) return { error: "You have " + LC_LISTS_MAX + " lists, the most Looscid keeps. Delete one first." };
  const l = { id: "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: n, members: [], created: new Date().toISOString() };
  if (!lcListsWrite(have.concat([l]))) return { error: "Couldn't save the list. This device's storage may be full." };
  return l;
}
function lcListRename(id, name) {
  const n = lcCap(String(name || "").trim(), "listName");
  if (!n) return { error: "Type a name for the list first." };
  if (lcListNameTaken(n, id)) return { error: "You already have a list called " + n + "." };
  const have = lcListsRead(), l = have.find(function (x) { return x.id === id; }); if (!l) return { error: "That list is gone." };
  l.name = n; lcListsWrite(have); lcPinRelabel("list", id, n); return l;
}
// Part 4d: a list is only yours until you choose to show it on your profile (like a Circle's privacy). shown: true.
function lcListSetShown(id, on) { const have = lcListsRead(), l = have.find(function (x) { return x.id === id; }); if (!l) return false; l.shown = !!on; lcListsWrite(have); return true; }
function lcListDelete(id) { const have = lcListsRead(); const l = have.find(function (x) { return x.id === id; }); lcListsWrite(have.filter(function (x) { return x.id !== id; })); if (lcPinHas("list", id)) lcPinRemove(lcPinId({ kind: "list", ref: id }), true); return l || null; }
function lcListHas(l, u) { const k = lcListMemberKey(u); return !!l && !!k && l.members.some(function (m) { return lcListMemberKey(m) === k; }); }
// Adds (on true) or removes a Dreamor. Returns false when a full list can't take one more.
function lcListSetMember(id, u, on) {
  const have = lcListsRead(), l = have.find(function (x) { return x.id === id; }); if (!l) return false;
  const k = lcListMemberKey(u); if (!k) return false;
  const rest = l.members.filter(function (m) { return lcListMemberKey(m) !== k; });
  if (on) { if (rest.length >= LC_LIST_MEMBERS_MAX) return false; rest.push(lcListMemberSnap(u)); }
  l.members = rest; lcListsWrite(have); return true;
}
function lcListsOf(u) { return lcListsRead().filter(function (l) { return lcListHas(l, u); }); }
// A list's Dreams: top-level Dreams and Redreams by its Dreamors, newest first.
function lcListDreams(l, dreams) {
  if (!l) return [];
  const keys = new Set(l.members.map(lcListMemberKey));
  return (dreams || []).filter(function (d) { return d && d.user && !d.replyTo && (keys.has(lcListMemberKey(d.user)) || (d.user.id != null && keys.has("i:" + String(d.user.id)))); });
}
// Import: the backup's lists join yours. Same id: you keep your name and get any Dreamors only the backup had.
function lcListsMerge(text) {
  let a; try { a = JSON.parse(text); } catch (e) { return false; }
  if (!Array.isArray(a)) return false;
  const have = lcListsRead();
  a.filter(lcListOk).map(lcListClean).forEach(function (l) {
    const mine = have.find(function (x) { return x.id === l.id; });
    if (!mine) { if (have.length < LC_LISTS_MAX) have.push(l); return; }
    l.members.forEach(function (m) { if (!lcListHas(mine, m) && mine.members.length < LC_LIST_MEMBERS_MAX) mine.members.push(m); });
  });
  lcListsWrite(have); return true;
}
Object.assign(Looscid, { lcListSetShown, LC_LISTS_KEY, LC_LISTS_MAX, LC_LIST_MEMBERS_MAX, lcListsRead, lcListGet, lcListCreate, lcListRename, lcListDelete, lcListHas, lcListSetMember, lcListsOf, lcListDreams, lcListsMerge, useListsTick, lcListMemberKey });
/* Round 9 (2three1y, Oct 13): Time format. Every clock time Looscid shows or says takes its hour and minute options from
   here: 12-hour as before (the default), or 24-hour, "14:46" (two-digit hour, hourCycle h23). Relative words ("just now",
   "5m") are not clock times and don't change. */
function lcHour24() { const a = Looscid.A11Y_NOW; return !!(a && a.timeFormat === "24"); }
function lcTimeOpts(o) { o = Object.assign({ hour: "numeric", minute: "2-digit" }, o || {}); if (lcHour24()) { o.hour = "2-digit"; o.hourCycle = "h23"; delete o.hour12; } return o; }
Looscid.lcHour24 = lcHour24; Looscid.lcTimeOpts = lcTimeOpts;
function lcFullTime(ms) { const t = +ms; if (!t || !isFinite(t)) return ""; try { return new Date(t).toLocaleString(undefined, lcTimeOpts({ weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })); } catch (e) { return new Date(t).toString(); } }
function lcDreamInfoLines(d) {
  const net = lcDreamNet(d), mine = !!d.user && (d.user === ME || lcHandle(d.user.handle || "") === lcHandle(ME.handle || ""));
  const client = (Array.isArray(d.tags) ? d.tags : []).filter(function (t) { return t && t[0] === "client" && t[1]; }).map(function (t) { return String(t[1]).slice(0, 60); })[0];
  const out = [];
  // Build 152 fix: your own older Dreams have no saved time, but their id is the moment they were made (lcNewId).
  const when = lcFullTime(d.created || (mine && typeof d.id === "number" && d.id > 1e12 ? d.id : 0));
  out.push("Published: " + (when || (d.time && d.time !== "just now" ? d.time : "time not known")));
  if (d.editedAt) out.push("Edited: " + (lcFullTime(d.editedAt) || "yes") + (Array.isArray(d.edits) && d.edits.length > 1 ? ", " + d.edits.length + " times" : ""));
  out.push("Network: " + ({ looscid: "Looscid, on this device", "looscid+nostr": "Looscid, also published to Nostr", nostr: "Nostr", mastodon: "Mastodon" })[net]);
  out.push("App: " + (client || (mine || net === "looscid" || net === "looscid+nostr" ? "Looscid" : "not stated")));
  if (d.cw) out.push("Content warning: " + d.cw);
  return out;
}
/* Build 152 prep (#99, part 2): Pin to profile (your own Dreams, up to 5, shown first on your Dreams tab with "Pinned"),
   Mute this conversation (no alerts from that thread) and Not interested (hides a Dream from For You). Saved on this
   device as looscid_pinned_dreams, looscid_muted_threads and looscid_not_interested, and in the settings backup. */
function lcIdList(key) { const v = lcJsonLs(key, []); return Array.isArray(v) ? v.map(String) : []; }
function lcIdListSet(key, list, ev, max) { try { if (list.length) localStorage.setItem(key, JSON.stringify(list.slice(0, max || 500))); else localStorage.removeItem(key); } catch (e) {} try { window.dispatchEvent(new CustomEvent(ev)); } catch (e) {} }
const LC_PINNED_KEY = "looscid_pinned_dreams", LC_MUTED_THREADS_KEY = "looscid_muted_threads", LC_NOT_INT_KEY = "looscid_not_interested";
function lcPinnedIds() { return lcIdList(LC_PINNED_KEY); }
function lcPinnedHas(d) { return !!d && lcPinnedIds().indexOf(String(d.id)) >= 0; }
function lcPinnedToggle(d) { const id = String(d.id), l = lcPinnedIds(), on = l.indexOf(id) >= 0;
  if (!on && l.length >= 5) return "You can pin up to 5 Dreams. Unpin one first.";
  lcIdListSet(LC_PINNED_KEY, on ? l.filter(function (x) { return x !== id; }) : [id].concat(l), "looscid:pinned", 5);
  return on ? "Unpinned from your profile." : "Pinned to your profile. It shows first on your Dreams tab."; }
function lcThreadKeys(d) { if (!d) return []; return [d._root, d.replyTo, d.id, d.nid].filter(function (x) { return x != null && x !== ""; }).map(String); }
function lcThreadMuted(ref) { if (ref == null) return false; const l = lcIdList(LC_MUTED_THREADS_KEY); return (Array.isArray(ref) ? ref : [ref]).some(function (r) { return r != null && l.indexOf(String(r)) >= 0; }); }
// Oct 31 2026: muting from a reply also keeps the first Dream's Nostr id, so alerts that arrive from relays (named by that id) stay quiet too.
function lcThreadRootNid(k) { if (k == null) return null; k = String(k); const s = lcSavedDreamsRaw().find(function (x) { return String(x.id) === k; }) || (Looscid.LC_APP_DREAMS || []).find(function (x) { return x && String(x.id) === k; });
  return s && s.nid && String(s.nid) !== k ? String(s.nid) : null; }
function lcThreadMuteToggle(d) { const k0 = lcThreadKeys(d).slice(0, 1), rn = lcThreadRootNid(k0[0]), keys = k0.concat(rn ? [rn] : []).concat(d && d.nid && String(d.nid) !== rn ? [String(d.nid)] : []), l = lcIdList(LC_MUTED_THREADS_KEY), on = lcThreadMuted(k0);
  lcIdListSet(LC_MUTED_THREADS_KEY, on ? l.filter(function (x) { return keys.indexOf(x) < 0; }) : keys.concat(l.filter(function (x) { return keys.indexOf(x) < 0; })), "looscid:mutedthreads", 500);
  return on ? "Unmuted this conversation. Its alerts come back." : "Muted this conversation. You won't get alerts from it."; }
function lcNotInterested() { return lcIdList(LC_NOT_INT_KEY); }
/* Nov 9 2026 (Carter said yes: "Not interested" instead of Dislike). It's in the More menu of every Dream that isn't yours.
   It's private: nobody else sees it, Rem shows no count, and the Dreamor is never told. It hides that Dream from your Home
   feed and gently moves Dreams like it (same Dreamor, same hashtags, same words) further down For You. Only your feed.
   looscid_not_interested keeps the ids (synced through Rem as a private list, like mutes), and
   looscid_not_interested_info keeps what "like it" means, on this device only: { id: { who, h, text, tags, words, at } }.
   Review or clear it in Settings, Privacy & Security, Not interested. */
const LC_NOT_INT_INFO_KEY = "looscid_not_interested_info";
const LC_NI_STOP = new Set("also been does done each even ever from gets give goes good have here into just keep kind know less like look made make many more most much must need next only over real said same says some such sure take than that them then they this time very want well went were what when will with yeah your okay dont cant didnt isnt wont about after again also because been before being between could doing don't every going gonna great having here into just know like literally little looking looscid made make maybe might more most much never only other people pretty really right should since some something still than that their them then there these they thing things think this those through today very wanna want what when where which while will with would your yours dream dreams".split(" "));
function lcNiWords(text) {
  const seen = {}, out = [];
  String(text || "").toLowerCase().replace(/https?:\/\/\S+/g, " ").split(/[^a-z0-9\u00c0-\u024f']+/).forEach(function (w) {
    w = w.replace(/^'+|'+$/g, ""); if (w.length < 4 || LC_NI_STOP.has(w) || seen[w]) return; seen[w] = 1; out.push(w); });
  return out.slice(0, 8);
}
function lcNiTags(d) { const out = []; String((d && d.text) || "").replace(/#([a-z0-9_]+)/gi, function (m, t) { t = t.toLowerCase(); if (out.indexOf(t) < 0) out.push(t); return m; });
  ((d && d.tags) || []).forEach(function (t) { if (Array.isArray(t) && t[0] === "t" && t[1]) { const v = String(t[1]).toLowerCase(); if (out.indexOf(v) < 0) out.push(v); } }); return out.slice(0, 8); }
function lcNotIntInfo() { const o = lcJsonLs(LC_NOT_INT_INFO_KEY, {}); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }
function lcNotIntInfoSet(o) { try { const ks = Object.keys(o); if (ks.length > 500) ks.sort(function (a, b) { return (o[a].at || 0) - (o[b].at || 0); }).slice(0, ks.length - 500).forEach(function (k) { delete o[k]; });
  if (Object.keys(o).length) localStorage.setItem(LC_NOT_INT_INFO_KEY, JSON.stringify(o)); else localStorage.removeItem(LC_NOT_INT_INFO_KEY); } catch (e) {} }
function lcNotInterestedHas(d) { return !!d && d.id != null && lcNotInterested().indexOf(String(d.id)) >= 0; }
function lcNotInterestedAdd(d) {
  const id = String(d.id), l = lcNotInterested();
  const u = d.user && typeof d.user === "object" ? d.user : {}, o = lcNotIntInfo();
  o[id] = { who: u.name || "", h: lcHandle(u.handle || ""), text: lcReplySnippet(d.text, 140), tags: lcNiTags(d), words: lcNiWords(d.text), at: Date.now() };
  lcNotIntInfoSet(o);
  if (l.indexOf(id) < 0) lcIdListSet(LC_NOT_INT_KEY, [id].concat(l), "looscid:notinterested", 500);
  else { try { window.dispatchEvent(new CustomEvent("looscid:notinterested")); } catch (e) {} }
}
function lcNotInterestedUndo(d) { const id = String(d.id), o = lcNotIntInfo(); if (o[id]) { delete o[id]; lcNotIntInfoSet(o); }
  lcIdListSet(LC_NOT_INT_KEY, lcNotInterested().filter(function (x) { return x !== id; }), "looscid:notinterested", 500); }
function lcNotInterestedClear() { lcNotIntInfoSet({}); lcIdListSet(LC_NOT_INT_KEY, [], "looscid:notinterested", 500); }
// How much a Dream looks like the ones you marked Not interested: 0 (not at all) to 4. Same Dreamor counts most.
function lcNiPenalty(d, sig) {
  if (!d || !sig || !sig.n) return 0; let p = 0;
  const h = lcHandle((d.user && d.user.handle) || ""); if (h && sig.h[h]) p += 2;
  const tg = lcNiTags(d).filter(function (t) { return sig.t[t]; }).length; p += Math.min(2, tg);
  const ws = lcNiWords(d.text).filter(function (w) { return sig.w[w]; }).length; if (ws >= 2) p += 1;
  return Math.min(4, p);
}
function lcNiSignals() { const o = lcNotIntInfo(), s = { h: {}, t: {}, w: {}, n: 0 };
  Object.keys(o).forEach(function (k) { const v = o[k] || {}; s.n++; if (v.h) s.h[v.h] = 1; (v.tags || []).forEach(function (t) { s.t[t] = 1; }); (v.words || []).forEach(function (w) { s.w[w] = 1; }); }); return s; }
// For You only: each Dream moves down 3 places per point, so it's a nudge, not a wall. Nothing is hidden by this.
function lcNiRank(list) {
  const sig = lcNiSignals(); if (!sig.n || !list.length) return list;
  return list.map(function (d, i) { return { d: d, k: i + (LC_NI_JUST.has(String(d.id)) ? 0 : 3 * lcNiPenalty(d, sig)), i: i }; }).sort(function (a, b) { return a.k - b.k || a.i - b.i; }).map(function (x) { return x.d; });
}
// Dreams you just marked this visit keep a small "Not interested" line with Undo where they were, until you leave.
const LC_NI_JUST = new Set();
function useIdListTick(ev) { const [, f] = useState(0); useEffect(function () { const h = function () { f(function (x) { return x + 1; }); }; window.addEventListener(ev, h); return function () { window.removeEventListener(ev, h); }; }, [ev]); }
Object.assign(Looscid, { LC_PINNED_KEY, LC_MUTED_THREADS_KEY, LC_NOT_INT_KEY, LC_NOT_INT_INFO_KEY, LC_NI_JUST, lcPinnedIds, lcPinnedHas, lcPinnedToggle, lcThreadMuted, lcThreadMuteToggle, lcThreadKeys, lcNotInterested, lcNotInterestedAdd, lcNotInterestedUndo, lcNotInterestedHas, lcNotInterestedClear, lcNotIntInfo, lcNiRank, useIdListTick });
/* Build 152 prep (#99, part 3): Edit Dream and Edit history. Your edits are kept on this device as looscid_dream_edits
   { id: { text, at, history: [{ text, at }] } } and shown everywhere the Dream shows, marked "Edited". A Dream on Nostr
   also gets its edit published (kind 1010, see nostr.js publishEdit). Earlier versions stay readable in Edit history. */
const LC_EDITS_KEY = "looscid_dream_edits";
function lcEdits() { const v = lcJsonLs(LC_EDITS_KEY, {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
function lcEditOf(d) { if (!d || d.id == null) return null; const e = lcEdits()[String(d.id)]; return e && typeof e.text === "string" ? e : null; }
function lcEditSave(d, text) {
  const all = lcEdits(), k = String(d.id), cur = all[k], now = Date.now();
  const prevText = cur ? cur.text : String(d._origText || d.text || ""), prevAt = cur ? cur.at : (+d.created || now);
  const history = (cur && Array.isArray(cur.history) ? cur.history : (Array.isArray(d.edits) ? d.edits : [])).concat([{ text: prevText, at: prevAt }]).slice(-20);
  all[k] = { text: String(text).slice(0, 20000), at: now, history: history };
  try { localStorage.setItem(LC_EDITS_KEY, JSON.stringify(all)); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid:edits")); } catch (e) {}
  return all[k];
}
function lcWithEdit(d) { const t = lcTombstoneOf(d); if (t) return t; const e = lcEditOf(d); return e ? Object.assign({}, d, { text: e.text, edits: e.history, editedAt: e.at }) : d; }
function lcIsMine(d) { return !!d && !!d.user && (d.user === ME || (!!d.user.handle && lcHandle(d.user.handle) === lcHandle(ME.handle || ""))); }
Object.assign(Looscid, { LC_EDITS_KEY, lcEdits, lcEditOf, lcEditSave, lcWithEdit });
/* Nov 7 2026: Report Dream. Plain buttons, one per reason, and Cancel. The report is signed with your LooscidID key and
   goes to the Looscid server (js/net.js). When 3 different people report a Dream, the server hides it from the feed. */
function DreamReportDialog({ id, dream, authorPk, onDone }) {
  const headingRef = useRef(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  // Focus the heading once the More menu has finished closing (it hands focus back to its button first).
  useEffect(function () { const f = function () { if (headingRef.current) headingRef.current.focus(); }; f(); const t = setTimeout(f, 120); return function () { clearTimeout(t); }; }, []);
  useEffect(function () {
    const onKey = function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onDone(); } };
    document.addEventListener("keydown", onKey); return function () { document.removeEventListener("keydown", onKey); };
  }, [onDone]);
  const send = function (reason) {
    if (busy) return; setBusy(true); setMsg("Sending the report.");
    Looscid.lcNet.report(dream.nid, authorPk, reason).then(function (r) { setBusy(false); announce(r.say); if (r.ok) onDone(); else setMsg(r.say); });
  };
  return lh('div', { className: "lid-alert-bg" },
    lh('div', { className: "lid-alert", role: "alertdialog", "aria-modal": "true", "aria-labelledby": id + "-title", "data-lc-no-focus-trap": "" },
      lh('h2', { ref: headingRef, tabIndex: -1, "data-lc-autofocus": "", id: id + "-title", className: "lid-sub" }, "Report this Dream?"),
      lh('p', { className: "lid-help" }, "Pick what's wrong. Your report goes to Rem with your LooscidID. The person you report isn't told who reported them."),
      msg ? lh('p', { className: "lid-help", role: "status" }, msg) : null,
      Looscid.lcNet.REPORT_REASONS.map(function (r) {
        return lh('button', { key: r[0], type: "button", className: "btn bgb lid-wide", disabled: busy, onClick: function () { send(r[0]); } }, r[1]);
      }),
      lh('button', { type: "button", className: "btn bgb lid-wide", onClick: onDone }, "Cancel")));
}
/* Nov 8 2026: Remove a Dream as a mod (moderation reasons, adapted from Communities, see js/modreasons.js). A reason is
   required: pick one (the Circle's rules come first) or type your own. Each choice is one radio button, so VoiceOver
   reads each in one swipe. Remove Dream stays dimmed until there's a reason, and says why if pressed early. */
function DreamModDialog({ id, dream, circle, onDone }) {
  const headingRef = useRef(null), [pick, setPick] = useState(""), [own, setOwn] = useState(""), [msg, setMsg] = useState("");
  useEffect(function () { const f = function () { if (headingRef.current) headingRef.current.focus(); }; f(); const t = setTimeout(f, 120); return function () { clearTimeout(t); }; }, []);
  useEffect(function () {
    const onKey = function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onDone(); } };
    document.addEventListener("keydown", onKey); return function () { document.removeEventListener("keydown", onKey); };
  }, [onDone]);
  const reasons = Looscid.lcModReasonsFor(circle);
  const chosen = pick === "own" ? own : ((reasons.find(function (r) { return r[0] === pick; }) || [])[1] || "");
  const ready = !!String(chosen || "").trim();
  const who = (dream.user && dream.user.name) || "The Dreamor";
  const go = function () {
    if (!ready) { setMsg("Pick a reason or type one first. " + who + " sees it."); return; }
    const r = Looscid.lcModRemove(dream, chosen, circle); announce(r.say); if (r.ok) onDone(); else setMsg(r.say);
  };
  return lh('div', { className: "lid-alert-bg" },
    lh('div', { className: "lid-alert", role: "alertdialog", "aria-modal": "true", "aria-labelledby": id + "-title", "data-lc-no-focus-trap": "" },
      lh('h2', { ref: headingRef, tabIndex: -1, "data-lc-autofocus": "", id: id + "-title", className: "lid-sub" }, "Remove this Dream from " + (circle ? circle.name || "this Circle" : "Looscid") + "?"),
      lh('p', { className: "lid-help" }, "Pick a reason or type your own. " + who + " sees the reason where the Dream was."),
      msg ? lh('p', { className: "lid-help", role: "status" }, msg) : null,
      lh('fieldset', { className: "lc-fs" },
        lh('legend', { className: "lc-fs-l" }, "Reason"),
        lh('div', { className: "lc-radios lc-radios-col" },
          reasons.concat([["own", "Type a reason"]]).map(function (r) {
            return lh('label', { key: r[0], className: "lc-radio" + (pick === r[0] ? " on" : "") },
              lh('input', { type: "radio", name: id + "-reason", value: r[0], checked: pick === r[0], onChange: function () { setPick(r[0]); setMsg(""); } }),
              lh('span', null, r[1]));
          }))),
      pick === "own" ? lh(React.Fragment, null,
        lh('label', { htmlFor: id + "-own", className: "lc-fs-l", style: { display: "block" } }, "Reason in your words"),
        lh('input', { id: id + "-own", type: "text", className: "lc-text", value: own, maxLength: Looscid.LC_MOD_MAX_REASON - 1, onChange: function (e) { setOwn(e.target.value); setMsg(""); },
          onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } } })) : null,
      lh('button', { type: "button", className: "btn bp lid-wide", id: id + "-go", "aria-disabled": ready ? "false" : "true", onClick: go }, "Remove Dream"),
      lh('button', { type: "button", className: "btn bgb lid-wide", onClick: onDone }, "Cancel")));
}
function DreamDeleteDialog({ id, onConfirm, onCancel, onNostr, reply }) {
  const W = reply ? "reply" : "Dream"; // Nov 9 2026: your own replies can be deleted too
  const boxRef = useRef(null), headingRef = useRef(null);
  // Oct 31 2026: a Dream on Nostr needs the unlocked key to sign its deletion (NIP-09, kind 5). When the key is locked the
  // dialog asks for the passcode right here, so Delete Dream really asks relays to delete it instead of failing quietly.
  const NS = Looscid.lcNostr, locked = !!(onNostr && NS && NS.state && NS.state().mode === "locked");
  const [pass, setPass] = useState(""), [passMsg, setPassMsg] = useState(""), [busy, setBusy] = useState(false);
  const confirm = function () {
    if (!locked || !pass) { onConfirm(); return; }
    setBusy(true); setPassMsg("");
    NS.unlock(pass).then(function (r) { setBusy(false); if (r && r.ok) onConfirm(); else setPassMsg((r && r.err) || "That passcode isn't right. Try again."); },
      function () { setBusy(false); setPassMsg("That passcode isn't right. Try again."); });
  };
  useEffect(function () { if (headingRef.current) headingRef.current.focus(); }, []);
  const onKey = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onCancel(); return; }
  };
  useEffect(function () {
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }, [onCancel]);
  return lh('div', { className: "lid-alert-bg" },
    lh('div', { ref: boxRef, className: "lid-alert", role: "alertdialog", "aria-modal": "true", "aria-labelledby": id + "-title " + id + "-message", "data-lc-no-focus-trap": "", onKeyDown: onKey },
      lh('h2', { ref: headingRef, tabIndex: -1, "data-lc-autofocus": "", id: id + "-title", className: "lid-sub" }, "Delete this " + W + "?"),
      lh('p', { id: id + "-message", className: "lid-help" }, "Confirming removes this " + W + " from this device." + (reply ? "" : " Replies stay readable.") + " This cannot be undone. Copies on relays may remain. Cancel makes no changes."),
      locked && lh('div', { className: "lc-cr-unlock" },
        lh('p', { id: id + "-locked", className: "lid-help" }, "Your Nostr key is locked. Enter your passcode so Nostr relays are asked to delete it too. Leave it empty to delete it from this device only."),
        lh('label', { htmlFor: id + "-pass", className: "lc-fs-l" }, "Passcode"),
        lh('input', { id: id + "-pass", type: "password", className: "lc-text", autoComplete: "off", autoCapitalize: "off", spellCheck: false, value: pass,
          onChange: function (e) { setPass(e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); confirm(); } } }),
        passMsg && lh('p', { className: "lid-err", role: "alert" }, passMsg)),
      lh('div', { className: "lid-actions" },
        lh('button', { type: "button", className: "btn bgb", "aria-label": "Cancel", onClick: onCancel }, "Cancel"),
        lh('button', { type: "button", className: "btn bp", disabled: busy, onClick: confirm }, reply ? "Delete reply" : "Delete Dream"))));
}
function DreamOptionsMenu({ id, dream, btnRef, onBookmark, onLike, navigate, cherryCtx, onExtra, forYou, allowDelete, onDeleted, modCircle }) {
  useThreadSubsTick(); // #148: Follow Thread / Unfollow Thread is always current
  useFollowTick(); // Nov 9 2026: Follow @name / Unfollow @name in More is always current
  const [deleting, setDeleting] = useState(false);
  const [reporting, setReporting] = useState(false); // Nov 7 2026: Report Dream (DreamReportDialog)
  const [modding, setModding] = useState(false); // Nov 8 2026: Remove as a mod, with a reason (DreamModDialog)
  const canDelete = allowDelete && dream.user === ME && !dream.isReply && dream.replyTo == null && dream.circleId == null;
  // Nov 9 2026: your own replies have Delete reply too (they only had Edit before).
  const canDeleteReply = allowDelete && !canDelete && lcIsMine(dream) && (dream.isReply || dream.replyTo != null) && dream.circleId == null;
  const cancelDelete = function () {
    setDeleting(false);
    setTimeout(function () { const b = (btnRef && btnRef.current) || document.getElementById(id + "-btn"); if (b) b.focus(); }, 0);
  };
  const confirmDelete = function () {
    if (canDeleteReply) {
      const rn = [dream.nid, String(dream.id)];
      if (!lcDeleteOwnReply(dream)) { announce("Reply could not be deleted. Try again."); return; }
      setDeleting(false); announce("Reply deleted.");
      setTimeout(function () { const a = document.activeElement; if (a && a !== document.body && a.isConnected) return;
        const el = document.getElementById("cv-h1") || document.querySelector("#main-content h1"); if (el) el.focus(); }, 120);
      const RN = Looscid.lcNostr, rforget = function (draftsOnly) { if (RN && RN.forget) { try { RN.forget(dream.id, rn, draftsOnly); } catch (e) {} } };
      rforget(true);
      if (RN && RN.publishDeletion) RN.publishDeletion(rn).then(function () { rforget(false); }, function () { rforget(false); });
      else rforget(false);
      return;
    }
    if (!canDelete || dream.user !== ME) { cancelDelete(); return; }
    // Capture relay identity before the unchanged local removal discards the saved record.
    const saved = lcSavedDreamsRaw().find(function (s) { return s.id === dream.id; });
    const nids = [dream.nid, saved && saved.nid, String(dream.id)];
    const position = lcSavedDreamsRaw().findIndex(function (s) { return s.id === dream.id; });
    if (!lcDeleteOwnDream(dream)) { announce("Dream could not be deleted from this device. Try again."); return; }
    // Nov 8 2026: only a Dream with replies keeps the "Dream deleted" line; one nobody replied to is just gone.
    const hadReplies = lcHasReplies(Object.assign({}, saved || {}, dream));
    const tombstoned = hadReplies && lcSaveTombstone({ id: dream.id, nid: dream.nid || (saved && saved.nid), pk: dream.pk || (saved && saved.pk), comments: lcReplyCount(dream) || 1 }, position);
    setDeleting(false);
    if (tombstoned) announce("Dream deleted. Its replies stay.");
    else announce("Dream deleted.");
    // Oct 31 2026: the More button is gone with the Dream, so focus lands on the "This Dream was deleted" line in its place
    // (or the page heading), never on nothing.
    if (tombstoned || !onDeleted) setTimeout(function () { const a = document.activeElement;
      if (a && a !== document.body && a.isConnected) return;
      const el = document.getElementById("deleted-dream-" + dream.id) || document.querySelector("h1");
      if (el) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus(); } }, 120);
    const N = Looscid.lcNostr;
    // Oct 31 2026: a deleted Dream is never sent later: drafts leave the send queue now, signed copies once the deletion is asked for.
    const forget = function (draftsOnly) { if (N && N.forget) { try { N.forget(dream.id, nids, draftsOnly); } catch (e) {} } };
    forget(true);
    if (N && N.publishDeletion) N.publishDeletion(nids).then(function () { forget(false); }, function () { forget(false); announce("Relay deletion could not be requested. Copies may remain."); });
    else forget(false);
    if (!tombstoned && onDeleted) onDeleted();
  };
  useIdListTick("looscid:pinned"); useIdListTick("looscid:mutedthreads"); // build 152 fix: Pin and Mute labels follow the change
  const handle = (dream.user && dream.user.handle || "").replace("@", "");
  const lang = Looscid.A11Y_NOW.translateTo || "en", langName = (LC_LANGS.find(function (x) { return x[0] === lang; }) || [0, "English"])[1];
  const items = [
    // Round 7.16 (#216): Read this Dream and Hear thread show only with Settings, Accessibility, Speech, "Read aloud in Dream
    // menus" on (off by default: VoiceOver already reads Dreams). The Commandbar's read this Dream still works.
    LcSpeech.ok && Looscid.A11Y_NOW.readAloudMenu ? { id: "read", name: "Read this Dream", hint: "Reads this Dream aloud.", a: function () { LcSpeech.speak(lcDreamSpeechParts(dream)); } } : null,
    onExtra && LcSpeech.ok && Looscid.A11Y_NOW.readAloudMenu ? { id: "thread", name: "Hear thread", hint: "Reads the whole thread aloud.", a: function () { onExtra({ kind: "thread" }); lcHearThread(dream); } } : null,
    onExtra && lcTranslateOk() ? { id: "translate", name: "Translate into " + langName, a: function () {
      onExtra({ kind: "translation", text: "", lang: lang });
      lcTranslate(dream.text || "", lang).then(function (r) { onExtra({ kind: "translation", text: r.same ? "This Dream is already in " + langName + "." : r.text, lang: lang }); announce("Translated."); },
        function () { onExtra({ kind: "translation", text: "This browser couldn't translate it on this device." }); });
    } } : null,
    // Round 7.16 (#216): no Like or Unlike item here; the Like button is right next to More.
    // Share opens the phone's share sheet with the Dream's link (its Copy replaced our Copy link item); see lcShareLink.
    // Round 7.25 (#164): no Share for others on a Dream whose author turned off Let others share my Dreams.
    lcShareOff(dream) ? null : lcDreamUrl(dream) ? { id: "share", name: "Share Dream", a: function () {
        const url = lcDreamUrl(dream);
        lcShareLink({ title: dream.user && dream.user.name ? "Dream by " + dream.user.name : "Dream", url: url,
          copy: function () { lcCopyLine(url, "Link"); }, back: function () { return (btnRef && btnRef.current) || document.getElementById(id + "-btn"); } });
      } }
      : { id: "share", name: "Share Dream", note: "unavailable: this Dream is only on this device", hint: "Not available yet: this Dream has no public address until it's on Nostr.", disabled: true },
    // Nov 9 2026 (Carter: "I don't see the full dream Controls"): Copy link and Copy text, right after Share.
    !lcShareOff(dream) && lcDreamUrl(dream) ? { id: "copylink", name: "Copy link", a: function () { lcCopyLine(lcDreamUrl(dream), "Link"); } } : null,
    { id: "copytext", name: "Copy text", a: function () { lcCopyLine(String(dream.text || ""), "Text"); } },
    lcDreamUrl(dream) && lcDreamNet(dream) !== "looscid" ? { id: "original", name: lcDreamNet(dream) === "mastodon" ? "Open original on Mastodon" : "Open original on Nostr", a: function () { const w = window.open(lcDreamUrl(dream), "_blank", "noopener,noreferrer"); if (w) w.opener = null; } } : null,
    onExtra ? { id: "likedby", name: "Liked by", a: function () { onExtra({ kind: "people", which: "likes" }); } } : null,
    onExtra ? { id: "redreamedby", name: "Redreamed by", a: function () { onExtra({ kind: "people", which: "redreams" }); } } : null,
    onExtra ? { id: "info", name: "Dream info", a: function () { onExtra({ kind: "info" }); } } : null,
    // Build 152 prep (#99, part 3)
    onExtra && lcIsMine(dream) ? { id: "edit", name: dream.replyTo ? "Edit reply" : "Edit Dream", a: function () { onExtra({ kind: "edit" }); } } : null,
    onExtra && Array.isArray(dream.edits) && dream.edits.length ? { id: "history", name: "Edit history", a: function () { onExtra({ kind: "history" }); } } : null,
    // Build 152 prep (#99, part 2)
    dream.user && (dream.user === ME || lcHandle((dream.user && dream.user.handle) || "") === lcHandle(ME.handle || "")) && !dream.replyTo
      ? { id: "pinprofile", name: lcPinnedHas(dream) ? "Unpin from profile" : "Pin to profile", a: function () { announce(lcPinnedToggle(dream)); } } : null,
    { id: "mutethread", name: lcThreadMuted(lcThreadKeys(dream).slice(0, 1)) ? "Unmute this conversation" : "Mute this conversation", a: function () { announce(lcThreadMuteToggle(dream)); } },
    // Nov 9 2026 (Carter said yes: Not interested instead of Dislike): on every Dream that isn't yours, wherever it shows.
    // In the Home feed the Dream turns into one short line with Undo, right where it was, and focus goes to that line.
    // Anywhere else (a thread, a profile) the Dream stays put and this item reads Undo Not interested.
    !lcIsMine(dream) ? (lcNotInterestedHas(dream)
      ? { id: "notinterested", name: "Undo Not interested", a: function () { LC_NI_JUST.delete(String(dream.id)); lcNotInterestedUndo(dream); announce("Okay. Dreams like this can show up again."); } }
      : { id: "notinterested", name: "Not interested", hint: "Hides this Dream from your Home feed and shows you less like it. Only you see this.", a: function () {
          const inFeed = !!document.querySelector('#feed-list [data-dream-id="' + String(dream.id).replace(/"/g, "") + '"]');
          if (inFeed) LC_NI_JUST.add(String(dream.id));
          lcNotInterestedAdd(dream);
          if (inFeed) setTimeout(function () { const el = document.getElementById("ni-ph-" + lcSafeId(dream.id)); if (el) el.focus(); else announce("Not interested. I'll show you less like this."); }, 60);
          else announce("Got it. I'll show you less like this in your feed. Undo is in this menu."); } }) : null,
    // Round 7.16 (#216): no View profile item; the Dreamor's name on the Dream opens their profile.
    // Build 147 (2three1y): when a Dream tags you, you can remove yourself from it (on this device).
    lcTagsMe(dream) ? (lcIsUntagged(dream)
      ? { id: "retag", name: "Add me back to this Dream", a: function () { lcSetUntagged(dream, false); announce("You're back in this Dream."); } }
      : { id: "untag", name: "Remove me from this Dream", a: function () { lcSetUntagged(dream, true); announce("Removed you from this Dream. Your mention in it isn't a link to you anymore."); } }) : null,
    // Round 7.16 (#216): one way to follow a thread here, Subscribe (Alerts). Pin thread as a tab is gone from this menu; a
    // thread can still be pinned in Settings, Customization, Feeds, Feed tabs. A thread tab already pinned can
    // still be unpinned here.
    (function () { const root = dream._root || dream.replyTo || dream.id; if (!lcPinHas("thread", root)) return null;
      return { id: "pinthread", name: "Unpin thread tab", a: function () { lcPinRemove(lcPinId({ kind: "thread", ref: root })); } }; })(),
    // Build 151 (#74, 2three1y Oct 11 4:56-4:58 PM): Subscribe to thread. New Replies in it land in Alerts, Replies.
    // Round 7.18 (#148, Carter Oct 25 2026): it's Follow Thread or Unfollow Thread, in the More menu of every Dream in a thread
    // (the first Dream and every reply), all for the same thread. New replies land in Inbox, Alerts, Followed Threads.
    lcFollowThreadItem(dream),
    handle && !(dream.user === ME || lcHandle(handle) === lcHandle(ME.handle || "")) ? (function () { const on = lcPinHas("person", lcHandle(handle));
      return { id: "pinperson", name: on ? "Unpin @" + handle + " tab" : "Pin @" + handle + " as a tab", a: function () { if (on) lcPinRemove(lcPinId({ kind: "person", ref: lcHandle(handle) })); else lcPinAdd("person", lcHandle(handle), (dream.user && dream.user.name) || "@" + handle); } }; })() : null,
    // Round 7.16 (#216): no Ask Cherry about this Dream (not social).
  ].filter(Boolean);
  // Build 150 (#46): Feditext's More button. Its own pop-up items come first, in Feditext's order (Bookmark is Like in
  // Looscid, then Mute, Block, Report for someone else's Dream), then Looscid's own. Feditext layout only, no code.
  const mine = !!dream.user && (dream.user === ME || (handle && lcHandle(handle) === lcHandle(ME.handle || "")));
  const muted = !mine && handle && lcPeopleHas("looscid_muted_dreamors", handle), blocked = !mine && handle && lcBlocked("dreamers").indexOf(lcHandle(handle)) >= 0;
  const who = handle ? "@" + handle : "this Dreamor";
  // Nov 7 2026: the author's key (from a Looscid or Nostr Dream) lets Block and Report reach the Looscid server.
  const authorPk = (function () { const u = dream.user && typeof dream.user === "object" ? String(dream.user.id || "") : ""; const m = u.match(/^npub:([0-9a-f]{64})$/i); return m ? m[1].toLowerCase() : (/^[0-9a-f]{64}$/i.test(String(dream.pk || "")) ? String(dream.pk).toLowerCase() : null); })();
  const reportable = !mine && !!Looscid.lcNet && /^[0-9a-f]{64}$/i.test(String(dream.nid || ""));
  // Nov 9 2026 (Carter, 5:43 PM: follow from anywhere): Follow @name or Unfollow @name, the same follow as their profile.
  const authorObj = dream.user && typeof dream.user === "object" && dream.user.id != null ? dream.user : null;
  const fx = mine || !handle ? [] : [
    authorObj ? (lcFollowingHas(authorObj.id)
      ? { id: "unfollow", name: "Unfollow " + who, a: function () { lcFollowToggle(authorObj); announce("Unfollowed " + who + ".", "state", "follow:" + authorObj.id); } }
      : { id: "follow", name: "Follow " + who, a: function () { if (lcFollowToggle(authorObj) === false) return; announce("Following " + who + ".", "state", "follow:" + authorObj.id); } }) : null,
    muted ? { id: "unmute", name: "Unmute " + who, a: function () { lcPeopleSet("looscid_muted_dreamors", handle, false); announce("Unmuted " + who + "."); } }
          : { id: "mute", name: "Mute " + who, a: function () { lcPeopleSet("looscid_muted_dreamors", handle, true); announce("Muted " + who + ". Their Dreams are hidden from your feed."); } },
    blocked ? { id: "unblock", name: "Unblock " + who, a: function () { lcBlockedSet("dreamers", lcBlocked("dreamers").filter(function (h) { return h !== lcHandle(handle); })); announce("Unblocked " + who + "."); } }
            : { id: "block", name: "Block " + who, a: function () { lcBlockedSet("dreamers", lcBlocked("dreamers").concat([handle])); if (authorPk && Looscid.lcNet) Looscid.lcNet.block(authorPk, handle); announce("Blocked " + who + ". Unblock here or in Settings, Privacy & Security."); } },
    // Nov 7 2026: Report is back now that the Looscid server takes reports (js/net.js). It's on Dreams with a Looscid id.
    // Nov 8 2026 (Carter): Report opens the Report Center with this Dream filled in (js/reportcenter.js); the old dialog stays as the fallback.
    reportable ? { id: "report", name: "Report Dream", a: function () { try { if (Looscid.lcOpenReport) { Looscid.lcOpenReport({ type: "dream", target: String(dream.nid).toLowerCase(), label: who + ": " + String(dream.text || "").replace(/\s+/g, " ").slice(0, 80) }); return; } } catch (e) {} setReporting(true); } } : null,
  ].filter(Boolean);
  // Oct 31 2026 (Carter): Delete Dream is on your own Dreams everywhere they show (Home, profiles, Liked, Replies page),
  // not only on the Replies page. Its visible name says what it deletes, and it's last so it's never hit by accident.
  // Nov 8 2026 (moderation reasons, from Communities): in a Circle you run, someone else's Dream has Remove from <Circle>.
  // It asks for a reason first, and the Dreamor sees that reason. Last, next to Delete, so it's never hit by accident.
  // A Looscid moderator (Rem's list) gets Remove from Looscid on Dreams that are on Rem.
  const siteMod = !modCircle && !mine && Looscid.lcModIsSiteMod && Looscid.lcModIsSiteMod() && /^[0-9a-f]{64}$/i.test(String(dream.nid || ""));
  const modItem = (modCircle || siteMod) && !mine && Looscid.lcModRemove ? [{ id: "modremove", name: "Remove from " + (modCircle ? modCircle.name || "this Circle" : "Looscid"), danger: true, a: function () { setModding(true); } }] : [];
  const ordered = fx.concat(items).concat(modItem).concat(canDelete ? [{ id: "delete", name: "Delete Dream", aria: "Delete Dream", exactAria: true, danger: true, a: function () { setDeleting(true); } }] : [])
    .concat(canDeleteReply ? [{ id: "delete", name: "Delete reply", aria: "Delete reply", exactAria: true, danger: true, a: function () { setDeleting(true); } }] : []);
  // Round 5 fixes: each Dream's More button says whose Dream it is ("More, Dream by Ava"), so the rotor list isn't a row of "More".
  return lh(React.Fragment, null,
    modding && lh(DreamModDialog, { id: id + "-mod", dream: dream, circle: modCircle, onDone: function () { setModding(false); setTimeout(function () { const el = document.getElementById("mod-removed-" + String(dream.id).replace(/[^A-Za-z0-9_-]/g, "")); if (el) el.focus(); else if (btnRef && btnRef.current) btnRef.current.focus(); }, 80); } }),
    reporting && lh(DreamReportDialog, { id: id + "-report", dream: dream, authorPk: authorPk, onDone: function () { setReporting(false); setTimeout(function () { if (btnRef && btnRef.current) btnRef.current.focus(); }, 60); } }),
    deleting && lh(DreamDeleteDialog, { id: id + "-delete", reply: canDeleteReply, onConfirm: confirmDelete, onCancel: cancelDelete, onNostr: [dream.nid, String(dream.id)].concat((lcSavedDreamsRaw().find(function (s) { return s.id === dream.id; }) || {}).nid || []).some(function (x) { return /^[0-9a-f]{64}$/i.test(String(x || "")); }) }),
    lh(LcMenu, { id: id + "-btn", menuId: id, kind: "action", title: "More", btnLabel: "More, " + (dream && dream.user && dream.user.name ? "Dream by " + dream.user.name : "Dream"), btnHint: "Opens actions for this Dream.", btnClass: "ixn-btn", btnRef: btnRef, noCaret: true, align: "right", up: true,
    className: "lc-dmenu", style: { flex: ".5", display: "flex" }, itemClass: "lc-dopt", btnText: lh(Ic.Dots, { style: { width: 15, height: 15 } }), items: ordered,
    onSelect: function (k, it) { if (it.a) it.a(); } }));
}
/* Nov 9 2026 (Carter: "I don't see the full dream Controls"). One row of Dream controls, the same everywhere a Dream
   shows: Home, profiles, Liked, Lists, Circles, a thread (the Dream you opened AND every reply), and a Dream opened from
   Alerts or Discover. Before this, each place drew its own row, so some places had less:
     - replies in a thread had only a Like that was never saved, and a small menu with no Redream, Quote, Report, Mute,
       Block, Edit or Delete;
     - a Dream opened from an alert (the quick copy) had Like and Redream buttons that did nothing, because that Dream wasn't
       in the screen's own list, so the screen's handler never found it;
     - the thread's Dream had no Share in its row and its More had no Edit, Dream info, Liked by or Redreamed by.
   Now every row is LcDreamActions: Replies (or Reply), Redream (Redream or Quote), Like, Share and More. Like and Redream
   read and write the one shared store (looscid_liked, looscid_redreams, synced by js/remlists.js), so a change in one place
   shows in every place at once. STANDING (Carter, Nov 8 9:43 PM): a button says what it does next, Like or Unlike,
   Redream or Unredream. Never a pressed toggle. */
function lcSafeId(x) { return String(x == null ? "" : x).replace(/[^A-Za-z0-9_-]/g, ""); }
// A Dream with the shared Like and Redream state, wherever it came from.
function lcLiveDream(d) {
  if (!d || d.id == null) return d;
  d = lcWithLiked(d, false);
  const rd = lcRedreamHas(d.id);
  if (rd !== !!d.redreamed) d = Object.assign({}, d, { redreamed: rd, redreams: Math.max(0, (d.redreams || 0) + (rd ? 1 : -1)) });
  return d;
}
function lcLikeToggle(d) {
  const on = !lcLikedHas("dream", d.id);
  if (on && lcKeyGate("like")) return false;
  if (on) { try { Earcon.play("like"); } catch (e) {} lcThreadLikeNudge(d); }
  lcLikedSet("dream", d.id, on, lcDreamSnap(d));
  announce(on ? "Liked" : "Like removed", "state", "like:" + d.id);
  return on;
}
function lcRedreamToggle(d) { const on = !lcRedreamHas(d.id); if (on && lcKeyGate("redream")) return false; lcRedreamSet(d, on); announce(on ? "Redreamed" : "Redream removed", "state", "rd:" + d.id); return on; }
// Your own reply, gone from this device (Rem and relays get the signed deletion from DreamOptionsMenu).
function lcDeleteOwnReply(d) {
  try {
    if (!d || !lcIsMine(d)) return false;
    const keys = [String(d.id), d.nid ? String(d.nid) : "", lcHexOf(d.id), lcHexOf(d.nid)].filter(Boolean);
    const keep = lcRepliesRaw().filter(function (r) { return keys.indexOf(String(r.id)) < 0 && !(r.nid && keys.indexOf(String(r.nid).toLowerCase()) >= 0); });
    localStorage.setItem(LC_REPLIES_KEY, JSON.stringify(keep));
    const N = Looscid.lcNostr; keys.filter(lcHexOf).forEach(function (k) { if (N && N.hide) { try { N.hide(lcHexOf(k)); } catch (e) {} } });
    LC_DELETED_DREAMS.add(String(d.id)); keys.forEach(function (k) { LC_DELETED_DREAMS.add(k); LC_DELETED_DREAMS.add("n:" + k); });
    lcRepliesChanged();
    try { window.dispatchEvent(new CustomEvent("looscid-dream-deleted", { detail: { id: d.id } })); } catch (e) {}
    return true;
  } catch (e) { return false; }
}
function useRedreamTick() { useIdListTick("looscid-redreams"); }
/* first: "replies" (feed cards: N Replies opens the thread) or "reply" (in a thread: Reply opens the composer).
   opts: passed to DreamOptionsMenu (More). */
function LcDreamActions({ dream, idp, first, onComment, onReply, onQuote, onUndoQuote, optsBtn, opts, calm, style }) {
  useLikedTick(); useRedreamTick();
  const d = lcLiveDream(dream);
  const sid = lcSafeId(idp || ("d-" + d.id));
  const nReplies = lcReplyCount(d);
  const rdTotal = (d.redreams || 0) + (d.quotes || 0), rdActive = d.redreamed || d.quoted;
  const liked = !!d.liked, likes = d.likes || 0;
  const likeWord = liked ? "Unlike" : "Like";
  const url = !lcShareOff(d) ? lcDreamUrl(d) : "";
  const shareRef = useRef(null);
  const share = function () {
    if (!url) { announce(lcShareOff(d) ? "This Dreamor turned off sharing for this Dream." : "This Dream doesn't have a link yet. Try again once it's on Rem."); return; }
    lcShareLink({ title: d.user && d.user.name ? "Dream by " + d.user.name : "Dream", url: url, copy: function () { lcCopyLine(url, "Link"); }, back: function () { return shareRef.current; } });
  };
  const firstBtn = first === "reply"
    ? lh('button', { type: "button", id: sid + "-reply", className: "ixn-btn lc-act-reply", onClick: function (e) { if (onReply) onReply(d, e.currentTarget); else lcCompose({ mode: "reply", parent: d, opener: e.currentTarget }); } },
        lh(Ic.Cmt, { style: { width: 15, height: 15 }, "aria-hidden": "true" }), lh('span', null, "Reply"))
    : lh('button', { type: "button", id: sid + "-replies", className: "ixn-btn", onClick: function () { if (onComment) onComment(d); }, "aria-label": calm ? "Replies" : fmt(nReplies) + (nReplies === 1 ? " reply" : " replies") },
        lh(Ic.Cmt, { style: { width: 15, height: 15 }, "aria-hidden": "true" }), lh('span', null, calm ? "Replies" : fmt(nReplies) + (nReplies === 1 ? " Reply" : " Replies")));
  return lh('div', { className: "ixn-row lc-acts", style: style },
    firstBtn,
    lh(LcMenu, { id: "rd-" + sid, kind: "action", title: "Redream or Quote", btnLabel: (d.redreamed ? "Unredream or Quote" : "Redream or Quote") + (calm ? "" : ", " + lcCountWord(rdTotal, "Redream", "Redreams")),
      btnHint: "Opens Redream and Quote.", btnClass: "cbx-wrap" + (rdActive ? " redd" : ""), noCaret: true, up: true, className: "lc-rdmenu",
      btnText: [lh('div', { key: "b", className: "cbx-box" }, rdActive && lh(ChkMark, null)), lh('span', { key: "s" }, (d.redreamed ? "Unredream" : "Redream") + (calm ? "" : " " + fmt(rdTotal)))],
      items: [{ id: "rd", name: d.redreamed ? "Unredream" : "Redream" }, { id: "q", name: d.quoted ? "Unquote Dream" : "Quote Dream" }],
      onSelect: function (k) { if (k === "rd") lcRedreamToggle(d); else if (d.quoted) { if (onUndoQuote) onUndoQuote(d.id); } else lcCompose({ mode: "quote", parent: d, onSent: function () { if (onQuote) onQuote(d.id); } }); } }),
    lcCountBtn(lh, { on: liked, cls: "liked", id: sid + "-like", onClick: function () { lcLikeToggle(d); },
      label: likeWord + (calm || lcVerb() === "low" ? "" : ", " + lcCountWord(likes, "like", "likes")), text: likeWord + (calm ? "" : " " + fmt(likes)) }),
    lh('button', { type: "button", ref: shareRef, id: sid + "-share", className: "ixn-btn lc-act-share", "aria-disabled": url ? undefined : "true", onClick: share },
      lh(Ic.Lnk, { style: { width: 15, height: 15 }, "aria-hidden": "true" }), lh('span', null, "Share")),
    lh(DreamOptionsMenu, Object.assign({ id: "dopts-" + sid, dream: d, btnRef: optsBtn, allowDelete: true }, opts || {})));
}
Looscid.LcDreamActions = LcDreamActions; Looscid.lcLiveDream = lcLiveDream; Looscid.lcLikeToggle = lcLikeToggle;
/* Nov 9 2026 (Carter said yes to Not interested): Settings, Privacy & Security, Not interested. Only you see this page.
   Each Dream you marked is one line with Show again; Clear all brings them all back and forgets what For You learned. */
function LcNotIntPanel() {
  useIdListTick("looscid:notinterested");
  const [ask, setAsk] = useState(false);
  const ids = lcNotInterested(), info = lcNotIntInfo();
  const rows = ids.map(function (id) { const v = info[id] || {}; const who = v.who || (v.h ? "@" + v.h : "");
    return { id: id, label: (who ? "Dream by " + who : "A Dream") + (v.text ? ": " + v.text : "") }; });
  const focusSoon = function (x) { setTimeout(function () { const b = document.getElementById(x); if (b) b.focus(); }, 40); };
  return lh('div', { className: "lc-ni-panel" },
    lh('p', { className: "lc-intro" }, "Only you see this. When you pick Not interested on a Dream, I hide it from your Home feed and show you a little less from the same Dreamor and about the same stuff in For You. Nobody gets told, and there's no count anywhere."),
    rows.length
      ? lh('ul', { className: "lc-people lc-ni-list", role: "list", id: "ni-list" }, rows.map(function (r, i) {
          const bid = "ni-show-" + lcSafeId(r.id);
          return lh('li', { key: r.id, className: "lc-ni-row" },
            lh('p', { className: "lc-ni-label" }, r.label),
            lh('button', { type: "button", id: bid, className: "btn bgb lc-btn", "aria-label": lcNameJoin("Show again", r.label), onClick: function () {
              const next = rows[i + 1] || rows[i - 1];
              LC_NI_JUST.delete(String(r.id)); lcNotInterestedUndo({ id: r.id }); announce("Okay. It can show up again.");
              focusSoon(next ? "ni-show-" + lcSafeId(next.id) : "ni-empty"); } }, "Show again"));
        }))
      : lh('p', { className: "lc-muted", id: "ni-empty", tabIndex: -1 }, "Nothing here. You haven't marked any Dream Not interested."),
    rows.length ? lh('button', { type: "button", id: "ni-clear", className: "btn bgb lc-big", onClick: function () { setAsk(true); } }, "Clear all") : null,
    ask ? lh(AlertDialog, { title: "Clear Not interested?", message: "All " + fmt(rows.length) + (rows.length === 1 ? " Dream comes" : " Dreams come") + " back to your feed, and For You stops showing less of the stuff like them.",
      confirmLabel: "Clear all", onConfirm: function () { setAsk(false); LC_NI_JUST.clear(); lcNotInterestedClear(); announce("Cleared."); focusSoon("ni-empty"); },
      onCancel: function () { setAsk(false); focusSoon("ni-clear"); } }) : null);
}
Looscid.LcNotIntPanel = LcNotIntPanel;
/* Build 194: the Looscid logo, from Looscid itself (assets/icons/icon-512.png, no outside requests), sized with CSS so it
   stays sharp on Retina. The logo itself reads "Looscid" (Carter, Nov 1 2026, 3:23 PM: "alt tex on the logo"); where the word
   Looscid sits right next to it (the footer), that word is hidden from VoiceOver instead, so it is said once, by the logo.
   alt "" plus aria-hidden is still there for a logo inside a card that already says Looscid. Never put it inside a heading.
   Carter, Nov 1 2026, 3:53 PM ("Bro no Alt text"): a named logo also carries role="img" and aria-label, so VoiceOver on
   iPhone always treats it as an image with that name, whatever else the page does around it. */
/* Nov 1 2026 (Carter, 4:03 PM: "Describe it lol", "The site as no descriptions for the logo"): every named logo says what
   it looks like, not just its name. Checked against icon-512.png: a white ring with its gap on the right (an open ring), a
   white dot in the middle, on blue. Same words on the Help Center, changelog and status pages. */
const LC_LOGO_ALT = "Looscid logo: a white open ring with a dot in the middle, on blue";
function LcLogo({ size, alt, className }) {
  const named = !!alt;
  return lh('img', Object.assign({ src: LOOSCID_BASE + "assets/icons/icon-512.png?v=nl1", alt: named ? alt : "", width: size, height: size,
    className: "lc-logo" + (className ? " " + className : ""), decoding: "async", draggable: false },
    named ? { role: "img", "aria-label": alt } : { "aria-hidden": "true" }));
}
Looscid.LcLogo = LcLogo; Looscid.LC_LOGO_ALT = LC_LOGO_ALT;
function BackHeader({title, onBack, right, hid}) {
  return (
    React.createElement('div', { className: "hdr",}
      , React.createElement('div', { className: "hdr-row",}
        , React.createElement('button', { className: "bi", onClick: onBack, 'aria-label': "Back" ,}
          , React.createElement(Ic.Bck, { style: {width:21,height:21},})
        )
        , React.createElement('h1', { className: "hdr-title", id: hid, tabIndex:-1,}, title)
        , right
      )
    )
  );
}
/* --- DREAM TEXT RENDERER — handles newlines and hashtags ----------------- */
function DreamText({text, style}) {
  // Split on \n to get paragraphs, then within each line find hashtags
  const paras = (text || "").split("\n");
  const children = [];
  paras.forEach((para, pi) => {
    if (pi > 0) children.push(React.createElement('br', {key:"b"+pi}));
    // split on word boundaries around hashtags
    const parts = para.split(/(#\w+)/g);
    parts.forEach((part, i) => {
      if (!part) return;
      if (part.startsWith('#')) {
        children.push(React.createElement('span', {key:pi+"_"+i, className:"dc-tag"}, part));
      } else {
        children.push(part);
      }
    });
  });
  return React.createElement('span', {style: Object.assign({whiteSpace:"pre-wrap"}, style||{})}, children);
}
function SiteEmbed({domain}) {
  return (
    React.createElement('div', { className: "embed",}
      , React.createElement('div', { style: {width:"100%",height:80,background:"linear-gradient(135deg,#0a0820,#181030)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,opacity:.5},}, "Website")
      , React.createElement('div', { className: "embed-bot",}
        , React.createElement('div', { className: "embed-edom",}, domain)
        , React.createElement('div', { className: "embed-etit",}, "Visit " , domain)
        , React.createElement('div', { className: "embed-edesc",}, "External link — tap to open"     )
      )
    )
  );
}
/* Round 6.5: link previews with no server. YouTube, Vimeo and Spotify have their own players, which
   load only when you press Play (nothing from those sites loads before that). Any other link gets a
   plain card with its domain. Looscid never fetches the page itself, through any proxy or otherwise. */
const LC_EMBED_NAMES = { youtube: "YouTube", vimeo: "Vimeo", spotify: "Spotify" };
function lcLinkCard(text) {
  const m = String(text || "").match(/https?:\/\/[^\s<>"']+/i);
  if (!m) return null;
  let u; try { u = new URL(m[0].replace(/[.,!?;:)\]}]+$/, "")); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");
  // B4: a Looscid Circle link (looscid.github.io/Looscid/#c/name, or this copy of Looscid) gets a Looscid card.
  const cm = /^#c\/([A-Za-z0-9_.\-]{1,64})$/i.exec(u.hash || "");
  if (cm && (host === "looscid.github.io" || u.origin === location.origin) && /^\/looscid\/?$/i.test(u.pathname))
    return { url: u.href, kind: "circle", handle: "c/" + cm[1].toLowerCase(), domain: "Looscid", label: "Circle c/" + cm[1].toLowerCase(), site: "Looscid" };
  let kind = "site", id = null, sub = null;
  if (host === "youtube.com" || host === "music.youtube.com") { id = u.searchParams.get("v") || (u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/) || [])[1]; }
  else if (host === "youtu.be") { id = (u.pathname.match(/^\/([\w-]{6,})/) || [])[1]; }
  if (id && /^[\w-]{6,20}$/.test(id)) kind = "youtube"; else id = null;
  if (host === "vimeo.com" || host === "player.vimeo.com") { const v = (u.pathname.match(/(?:^|\/)(\d{5,12})(?:\/|$)/) || [])[1]; if (v) { kind = "vimeo"; id = v; } }
  if (host === "open.spotify.com") { const s = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,40})/); if (s) { kind = "spotify"; sub = s[1]; id = s[2]; } }
  const what = kind === "youtube" ? "YouTube video" : kind === "vimeo" ? "Vimeo video" : kind === "spotify" ? "Spotify " + sub : "Link to " + host;
  const embed = kind === "youtube" ? "https://www.youtube-nocookie.com/embed/" + id : kind === "vimeo" ? "https://player.vimeo.com/video/" + id + "?dnt=1" : kind === "spotify" ? "https://open.spotify.com/embed/" + sub + "/" + id : null;
  return { url: u.href, kind: kind, id: id, sub: sub, domain: host, label: what, embed: embed, site: LC_EMBED_NAMES[kind] || host };
}
// The card under a Dream. Plain text says what it is; Play loads the player only when you ask; the link opens the page.
function LinkCard({ info }) {
  const [play, setPlay] = useState(false);
  if (!info) return null;
  // B4: a Circle link's card, like the Looscid link previews elsewhere: the Looscid logo (from Looscid itself, hidden from
  // screen readers), the Circle's name and c/name, and Open Circle when it is on this device (else the link opens it).
  if (info.kind === "circle") {
    const g = lcCircleByHandle(info.handle), d = g && g.description ? String(g.description).replace(/\s+/g, " ").trim() : "";
    return lh('div', { className: "lc-link-card lc-circ-card" },
      lh('img', { src: LOOSCID_BASE + "assets/looscid-logo.png?v=nl1", alt: "", "aria-hidden": "true", className: "lc-circ-card-logo", width: 48, height: 48 }),
      lh('div', { className: "lc-circ-card-t" },
        lh('p', { className: "lc-link-what" }, (g ? g.name + ", " : "") + "Circle " + info.handle + " on Looscid"),
        d ? lh('p', { className: "lc-muted" }, d.length > 140 ? d.slice(0, 139) + "\u2026" : d) : null,
        lh('div', { className: "lc-inrow" }, g
          ? lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { if (Looscid.LC_NAV) Looscid.LC_NAV("groups", { circle: g.id }); } }, "Open Circle")
          : lh('a', { href: info.url, target: "_blank", rel: "noopener noreferrer", className: "lc-link" }, "Open " + info.handle))));
  }
  const tall = info.kind === "spotify" ? (info.sub === "track" || info.sub === "episode" ? 152 : 352) : null;
  return lh('div', { className: "lc-link-card embed" },
    lh('p', { className: "lc-link-what" }, info.label + ", " + info.domain),
    info.embed && play && lh('iframe', { src: info.embed, "aria-label": info.label, className: "lc-link-frame", loading: "lazy", referrerPolicy: "strict-origin-when-cross-origin",
      allow: "encrypted-media; picture-in-picture; fullscreen", allowFullScreen: true, style: tall ? { height: tall, aspectRatio: "auto" } : undefined }),
    lh('div', { className: "lc-inrow" },
      info.embed && lh('button', { type: "button", className: "btn bgb lc-btn", "aria-pressed": play, onClick: function () { setPlay(!play); } }, play ? "Stop " + info.site + " player" : "Play " + info.label),
      lh('a', { href: info.url, target: "_blank", rel: "noopener noreferrer", className: "lc-link" }, "Open " + (info.embed ? "on " + info.site : info.domain))));
}
/* --- REPLIES PAGE (Round 6.5: one word for these everywhere, Replies) --- */
/* One reply in the list. It can take focus (after you reply, focus lands on it), and a reply with a
   content warning keeps its text behind "Show reply". */
function ReplyItem({cm, navigate, onReply}) {
  /* Nov 9 2026 (Carter: "I don't see the full dream Controls"): a reply is a Dream, so it gets the same row as every Dream
     (LcDreamActions): Reply, Redream or Quote, Like, Share and More with Report, Mute, Block, Not interested, Copy link,
     Edit and Delete on your own. Its Like was a local switch that was never saved; now it's the shared one. */
  const [open, setOpen] = useState(false);
  const [extra, setExtra] = useState(null);
  const optsBtn = useRef(null);
  useIdListTick("looscid:edits"); cm = lcWithEdit(cm);
  const name = (cm.user && cm.user.name) || "Someone", handle = (cm.user && cm.user.handle) || "";
  const body = lcWordHit(cm.text) ? lh(LcBlockedHidden, { what: "reply" }, lh('p', { className: "cm-body" }, cm.text)) : lh('p', { className: "cm-body" }, cm.text);
  const closeExtra = function () { setExtra(null); setTimeout(function () { if (optsBtn.current) optsBtn.current.focus(); }, 0); };
  return lh('div', { className: "cm-item", "data-dream-id": String(cm.id), tabIndex: -1 },
    lh('div', { className: "cm-meta" },
      lh(Av, { user: cm.user, size: 30 }),
      lh('div', { style: {flex:1} },
        navigate && cm.user && typeof cm.user === "object"
          ? lh('button', { type: "button", className: "lc-cm-name", style: {background:"none",border:"none",padding:0,cursor:"pointer",color:"inherit",fontWeight:700,fontSize:13,minHeight:44}, onClick: function () { navigate("dp", cm.user); } }, name)
          : lh('span', { style: {fontWeight:700,fontSize:13} }, name),
        lh('span', { style: {fontSize:11,color:"var(--tx3)",marginLeft:6} }, handle, cm.time ? ", " + cm.time : ""), cm.editedAt ? lh('span', { className: "dc-edited", style: {fontSize:11,marginLeft:6} }, "Edited") : null)),
    cm.cw ? lh(React.Fragment, null,
      lh('p', { className: "lc-cw-t" }, "Content warning: " + cm.cw),
      lh('button', { type: "button", className: "btn bgb lc-btn", "aria-expanded": open, onClick: function () { setOpen(!open); } }, open ? "Hide reply" : "Show reply"),
      open && body) : body,
    extra && lh('div', { style: { display: "contents" }, onKeyDown: function (e) { if (e.key !== "Escape" || e.defaultPrevented || extra.kind === "edit") return; e.preventDefault(); e.stopPropagation(); closeExtra(); } },
      lh(DreamExtra, { extra: extra, dream: cm, onClose: closeExtra })),
    lh(LcDreamActions, { dream: cm, idp: "cm-" + String(cm.id), first: "reply", onReply: onReply ? function (x, el) { onReply(cm, el); } : null, optsBtn: optsBtn, calm: !!(Looscid.A11Y_NOW && Looscid.A11Y_NOW.calmFeed),
      opts: { navigate: navigate, onExtra: setExtra, allowDelete: true } }));
}
function CommentItem(props) { return lh(ReplyItem, props); } // the old name, kept for anything that still uses it
/* The Replies page: the Dream, a Reply button that opens the composer in Reply mode, then the replies.
   Replies you write are saved on this device (looscid_replies) and come back after a reload. */
// Build 150 (#46): the Dreams above a Dream in its thread, oldest first (its parent, the parent's parent, ...).
function lcThreadAbove(d) {
  const pool = (Looscid.LC_APP_DREAMS || []).concat(lcRepliesRaw().map(lcReplyObj));
  const byId = {}; pool.forEach(function (x) { if (x && x.id != null) byId[String(x.id)] = x; });
  const out = []; let cur = d, guard = 0;
  while (cur && cur.replyTo != null && guard++ < 1000) { const up = byId[String(cur.replyTo)]; if (!up || out.indexOf(up) >= 0) break; out.unshift(up); cur = up; }
  return out;
}
/* Round 5 fixes: "1 like", "1 Redream" (singular), and the Redream button says whether you Redreamed or Quoted it.
   Like is a toggle button (aria-pressed); Redream opens a menu, so its state is in its name instead. */
// Round 5 fixes: shortened text ends at a whole word with "…" (a pinned thread tab read "…from the as-Alha").
// Round 6 fixes: a hyphen is a place to cut too, so "as-Carter-test-oct13-with-a-v…" ends at a whole part.
function lcCutWords(t, n) { t = String(t || "").replace(/\s+/g, " ").trim(); if (t.length <= n) return t; const c = t.slice(0, n + 1), i = Math.max(c.lastIndexOf(" "), c.lastIndexOf("-")); return (i > n / 2 ? c.slice(0, i) : t.slice(0, n)).replace(/[\s,.;:!?-]+$/, "") + "…"; }
Looscid.lcCutWords = lcCutWords;
function lcCountWord(n, one, many) { return fmt(n) + " " + (n === 1 ? one : many); }
function lcRdState(d) { return d.redreamed ? ", Redreamed" : d.quoted ? ", Quoted" : ""; }
/* Nov 9 2026 (Carter: "Your reply does not appear in the feed"): a thread only showed the replies saved on this device, so
   nobody else ever saw a reply, and you didn't see yours on another device. Now the thread also reads its replies from Rem
   (js/net.js threadReplies) in the background. The replies on this device show right away; the ones from Rem join the
   list quietly when they arrive (nothing is announced and focus doesn't move). Your own replies show as yours. */
function lcRemReplyObj(ev, parentId) {
  const N = Looscid.lcNostr, mePk = N && N.state ? N.state().pubkey : null, mine = mePk && ev.pubkey === mePk;
  let np = ""; try { np = Looscid.lcNpub ? Looscid.lcNpub(ev.pubkey) : ""; } catch (e) {}
  const short = String(np || ev.pubkey).slice(0, 14), cwT = (ev.tags || []).find(function (t) { return t && t[0] === "content-warning"; });
  const name = Looscid.lcNostrName ? Looscid.lcNostrName(ev.pubkey, np) : short, created = ev.created_at * 1000;
  return { id: "n:" + ev.id, nid: ev.id, isReply: true, replyTo: parentId, text: ev.content, created: created, time: lcSavedAgo({ created: created }),
    user: mine ? ME : { id: "npub:" + ev.pubkey, pk: ev.pubkey, name: name || short, handle: "@" + short, net: "looscid" },
    likes: 0, liked: false, comments: 0, cw: cwT ? cwT[1] || "Content warning" : undefined, tags: ev.tags || [], fromServer: true, net: "looscid", sigOk: !!window.NostrTools };
}
function useRemReplies(dream) {
  const hx = lcHexOf(dream && dream.nid) || lcHexOf(dream && dream.id);
  const [list, setList] = useState([]);
  useEffect(function () {
    setList([]); const L = Looscid.lcNet; if (!hx || !L || !L.threadReplies) return;
    let live = true;
    const tools = Looscid.lcNostr && Looscid.lcNostr.load ? Looscid.lcNostr.load().catch(function () { return null; }) : Promise.resolve(null); // signature checks need NostrTools
    tools.then(function () { return L.threadReplies(hx); }).then(function (evs) { if (live && evs && evs.length) setList(evs.map(function (e) { return lcRemReplyObj(e, dream.id); })); }, function () {});
    return function () { live = false; };
  }, [hx]);
  return list;
}
function CommentView({dream, backTo, onBack, onLike, onRedream, onUndoRedream, onQuote, onUndoQuote, onBookmark, onCommentPosted, navigate}) {
  useIdListTick("looscid:tombstones"); dream = lcTombstoneOf(dream) || dream;
  const tick = useRepliesTick();
  useIdListTick("looscid:blocked"); // Nov 8 2026: replies from a Dreamor you blocked disappear for you
  const remReplies = useRemReplies(dream);
  const comments = React.useMemo(function () {
    const local = lcRepliesFor(dream.id, dream.nid), have = {};
    local.forEach(function (r) { const h = lcHexOf(r.nid); if (h) have[h] = 1; });
    return local.concat(remReplies.filter(function (r) { return !have[r.nid]; })).concat(MOCK_COMMENTS[dream.id] || []);
  }, [dream.id, dream.nid, tick, remReplies]).filter(function (c) { return !(c && c.user && typeof c.user === "object" && lcBlockedUser(c.user)) && !(c && LC_DELETED_DREAMS.has(String(c.id))); });
  const [extra, setExtra] = useState(null); // Nov 9 2026: Edit, Dream info, Liked by and Redreamed by from the thread's More
  const [sort, setSort] = useState("newest");
  const dreamOptsBtn = useRef(null);
  const endRef = useRef(null);
  const rdTotal = dream.redreams + (dream.quotes||0);
  const rdActive = dream.redreamed || dream.quoted;
  const reply = function (parent, opener) { lcCompose({ mode: "reply", parent: parent || dream, root: dream, opener: opener || document.activeElement }); };
  const sorted = [...comments].sort((a,b) => {
    if (sort==="oldest") return lcWhen(a)-lcWhen(b);
    if (sort==="top") return (b.likes||0)-(a.likes||0);
    return lcWhen(b)-lcWhen(a);
  });
  const linkInfo = lcLinkCard(dream.text);
  // Build 150 (#46, 2three1y 3:49 AM Oct 11): only the Dream you opened is shown. "Expand thread" shows the whole
  // thread (the Dreams above it and every reply); the same button then reads "Collapse thread". Its words change in
  // place, focus stays on it, and nothing is announced.
  const [expanded, setExpanded] = useState(false);
  // Round 5 fixes: focus went to <body> when the Replies view opened and when Back closed it. The control that opened it
  // (read while the Dream card is still on screen) gets focus again on Back; opening puts focus on the Replies heading.
  const openerRef = useRef(null), reopened = useRef(false);
  if (openerRef.current === null && Looscid.LC_CV_OPENER_NEXT) { openerRef.current = Looscid.LC_CV_OPENER_NEXT; Looscid.LC_CV_OPENER_NEXT = null; reopened.current = true; }
  if (openerRef.current === null) { const a = lcOpenerEl(); const card = a && a.closest ? a.closest("[data-dream-id]") : null;
    openerRef.current = { card: card ? card.getAttribute("data-dream-id") : null, cls: a && typeof a.className === "string" ? a.className.split(" ")[0] : "", desc: lcOpenerDesc(a) }; }
  useEffect(function () {
    const lost = function () { const a = document.activeElement; return !a || a === document.body || !a.isConnected; };
    // Reopened by Back from a footer page: focus goes to that footer link instead (lcFocusFooterLink).
    if (!reopened.current) setTimeout(function () { const h = document.getElementById("cv-h1"); if (h && lost()) h.focus(); }, 30);
    const me = { dream: dream, opener: openerRef.current, back: backTo || null }; Looscid.LC_CV_NOW = me; lcCvSignal();
    return function () { if (Looscid.LC_CV_NOW === me) { Looscid.LC_CV_NOW = null; lcCvSignal(); } const o = openerRef.current; setTimeout(function () { if (!lost()) return;
      const c = o.card != null ? Array.from(document.querySelectorAll("#main-content [data-dream-id]")).find(function (x) { return x.getAttribute("data-dream-id") === o.card; }) : null;
      const e = (c && o.cls ? c.querySelector("." + o.cls) : null) || lcFindOpener(o.desc) || c;
      if (e) { if (e === c && !e.hasAttribute("tabindex")) e.setAttribute("tabindex", "-1"); e.focus(); } else lcFocusHeading(); }, 60); };
  }, []);
  const above = React.useMemo(function () { return lcThreadAbove(dream); }, [dream.id, tick]).filter(function (c) { return !(c && c.user && typeof c.user === "object" && c.user !== ME && lcBlockedUser(c.user)); });
  const threadBtn = lh('button', { type: "button", id: "cv-thread-btn", className: "btn bgb lc-btn lc-thread-btn", "aria-controls": "cv-thread",
    onClick: function () { setExpanded(!expanded); } }, expanded ? "Collapse thread" : "Expand thread");
  return (
    /* Round 5 fixes: the Replies view scrolls like every other page. It was a column with its own inner scroll box, so the
       site footer (kept last on the page) took the space at the bottom and was drawn over the Dream once Reply opened. */
    React.createElement('div', { className: "pg", style: {paddingBottom:0},}
      , React.createElement('div', { className: "hdr",}
        , React.createElement('div', { className: "hdr-row",}
          , React.createElement('button', { className: "bi", onClick: onBack, 'aria-label': "Back",}, React.createElement(Ic.Bck, { style: {width:21,height:21},}))
          /* Round 5 fixes: the Replies view has a heading (it was plain text), and opening it puts focus there. */
          , React.createElement('h1', { className: "hdr-title", tabIndex: -1, id: "cv-h1", "aria-label": "Replies, " + fmt(comments.length),}, "Replies",
              React.createElement('span', { style: {fontSize:13,color:"var(--tx3)",fontWeight:600,fontFamily:"inherit",marginLeft:8},}, fmt(comments.length)))
        )
      )
      , React.createElement('div', null
        , React.createElement('div', null
          , lh('div', { style: { padding: "10px 16px 0" } }, threadBtn)
          /* Build 150: the Dreams above this one, when the thread is expanded */
          , lh('div', { id: "cv-thread" }, expanded && above.length ? lh('div', { id: "cv-above", role: "list", "aria-label": "Earlier in this thread" }, above.map(function (cm) { return lh('div', { role: "listitem", key: "a" + cm.id }, lh(ReplyItem, { cm: cm, navigate: navigate, onReply: function (c, el) { reply(c, el); } })); })) : null)
          /* Original Dream */
          , dream.deleted ? lh(DeletedDream, { dream: dream, inThread: true }) : React.createElement('div', { style: {padding:"14px 16px",borderBottom:"1px solid var(--bd)",background:"var(--sf2)"},}
            , React.createElement('div', { className: "dc-meta", style: {marginBottom:6},}
              , React.createElement('button', { className: "dc-namebtn", style: {background:"none",border:"none",cursor:"pointer",padding:0,color:"inherit",font:"inherit"}, onClick: ()=>navigate("dp",dream.user), 'aria-label': "View " + dream.user.name + "'s profile",}
                , React.createElement('span', { className: "dc-name",}, dream.user.name)
              )
              , dream.sigOk && lh('span', { className: "dc-verified", style: {color:"var(--ac2)",fontSize:12,fontWeight:600,marginLeft:4} }, "Verified")
              , React.createElement('span', { className: "dc-dot", "aria-hidden": "true"}, "·")
              , React.createElement('span', { className: "dc-handle",}, dream.user.handle)
              , dream.time && React.createElement('span', { className: "dc-dot", "aria-hidden": "true"}, "·")
              , dream.time && React.createElement('span', { className: "dc-time",}, dream.time)
            )
            , React.createElement('p', { style: {fontSize:14,lineHeight:1.65,color:"var(--tx)",marginBottom:8},}
              , React.createElement(DreamText, {text: dream.text})
            )
            , linkInfo && !dream.nopv && lh(LinkCard, { info: linkInfo })
            /* Nov 9 2026 (Carter: "I don't see the full dream Controls"): the same row as everywhere else (LcDreamActions), with
               Reply first because you're already in the thread. More has Edit, Dream info, Liked by and Redreamed by too. */
            , extra && lh('div', { style: { display: "contents" }, onKeyDown: function (e) { if (e.key !== "Escape" || e.defaultPrevented || extra.kind === "edit") return; e.preventDefault(); e.stopPropagation(); setExtra(null); setTimeout(function () { if (dreamOptsBtn.current) dreamOptsBtn.current.focus(); }, 0); } },
                lh(DreamExtra, { extra: extra, dream: dream, onClose: function () { setExtra(null); setTimeout(function () { if (dreamOptsBtn.current) dreamOptsBtn.current.focus(); }, 0); } }))
            , lh(LcDreamActions, { dream: dream, idp: "cv-" + String(dream.id), first: "reply", onReply: function (x, el) { reply(dream, el); }, onQuote: onQuote, onUndoQuote: onUndoQuote, optsBtn: dreamOptsBtn,
                style: { margin: "0 -16px", borderTop: "1px solid var(--bd)" }, calm: !!(Looscid.A11Y_NOW && Looscid.A11Y_NOW.calmFeed),
                opts: { onBookmark: onBookmark, onLike: onLike, navigate: navigate, onExtra: setExtra, allowDelete: true, onDeleted: onBack } })
          )
          /* Nov 9 2026: Reply is the first button in the row above now (it was its own big button here, said twice). */
          /* Sort bar and replies: shown when the thread is expanded */
          , expanded && React.createElement('div', { className: "sort-bar",}
            , React.createElement('span', { className: "sort-lbl",}, "Replies " , React.createElement('strong', { style: {color:"var(--tx)"},}, comments.length))
            , lh(LcMenu, { id: "cv-sort", label: "Sort replies", hideLabel: true, title: "Sort replies", btnClass: "sort-btn", prefix: "Sort: ", align: "right", value: sort,
                items: SORT_OPTIONS.map(function (o) { return { id: o.id, name: o.label }; }), onSelect: function (v) { setSort(v); announce("Sorted by " + (SORT_OPTIONS.find(o=>o.id===v)||{label:v}).label + "."); } })
          )
          /* Replies */
          , expanded && lh('div', { id: "cv-replies", role: "list", "aria-label": "Replies" }, sorted.map(cm => lh('div', { role: "listitem", key: cm.id }, lh(ReplyItem, { cm: cm, navigate: navigate, onReply: function (c, el) { reply(c, el); } }))))
          , expanded && comments.length===0 && React.createElement('div', { className: "es",}, React.createElement('div', { className: "esi",}, "No replies yet"), React.createElement('div', { className: "esl",}, "Be the first to reply."))
          , React.createElement('div', { ref: endRef, style: {height:16},})
        )
      )
      , React.createElement('div', { style: {height:72},})
    )
  );
}
/* --- DREAM CARD -------------------------- */
function DreamCard(props) {
  useIdListTick("looscid:tombstones"); const t = lcTombstoneOf(props.dream);
  useIdListTick("looscid:moderations"); // Nov 8 2026: moderation reasons (js/modreasons.js)
  const mod = !t && Looscid.lcModFor ? Looscid.lcModFor(props.dream) : null;
  if (mod) return lh(ModRemovedDream, { dream: props.dream, rec: mod, modCircle: props.modCircle });
  if (t && !lcTombstoneShows(t, props.dream)) return null; // Nov 8 2026: deleted by its Dreamor with no replies: gone
  return t ? lh('div', { className: "dc" }, lh(DeletedDream, { dream: t }), props.onComment ? lh('button', { type: "button", className: "btn bgb", onClick: function () { props.onComment(t); } }, "Open deleted Dream") : null) : lh(DreamBodyCard, props);
}
function DreamBodyCard({dream, onLike, onRedream, onUndoRedream, onQuote, onUndoQuote, onBookmark, onComment, navigate, cherryCtx, replyCtx, forYou, pinned, modCircle}) {
  const [showRD, setShowRD] = useState(false);
  const [showOpts, setShowOpts] = useState(false);
  const optsBtn = useRef(null);
  useRepliesTick(); // Round 6.5: the reply count includes your saved replies
  useUntagTick(); // Build 147: Remove me from this Dream
  useIdListTick("looscid:edits"); dream = lcWithEdit(dream); // build 152 prep (#99): your edits show everywhere
  useIdListTick("looscid:notinterested"); // Nov 9 2026: Not interested, with Undo right where the Dream was
  const untagged = lcTagsMe(dream) && lcIsUntagged(dream);
  if (untagged) dream = Object.assign({}, dream, { text: lcUntaggedText(dream), _origText: dream.text });
  const nReplies = lcReplyCount(dream);
  const linkInfo = lcLinkCard(dream.text);
  const rdTotal = dream.redreams + (dream.quotes||0);
  const rdActive = dream.redreamed || dream.quoted;
  // Round 4: how the Dream is read (Verbosity, read order, timestamps, emoji, hashtags) and shown on braille.
  const A = Looscid.A11Y_NOW, calm = !!A.calmFeed, verb = A.verbosity || "normal";
  const [cwOpen, setCwOpen] = useState(false);
  const [extra, setExtra] = useState(null); // { kind: "thread" | "translation", ... }
  const flt = lcFiltered(dream);
  const tp = lcTimeParts(dream.time), kind = lcDreamKind(dream);
  const srTime = verb !== "short" && tp && A.speakTime !== "off" ? (A.speakTime === "short" ? tp.short : tp.full) : "";
  const srMeta = [verb === "detailed" && kind !== "Dream" ? kind : "", verb === "detailed" ? lcSpeechText(dream.user.handle || "") : "", srTime].filter(Boolean).join(", ");
  const srText = lcSpeechText(dream.text), textFirst = A.readOrder === "text";
  const rewrite = textFirst || A.speakEmoji === "skip" || A.speakEmoji === "word" || A.speakTags === "skip";
  // Build 151: on a profile's Replies tab, what the reply answers comes first ("Replying to Tomo: ...").
  const ctxWords = replyCtx ? lcReplyContextWords(replyCtx) : "";
  const ctxSpeech = ctxWords ? (/[.!?\u2026]$/.test(ctxWords) ? ctxWords + " " : ctxWords + ". ") : "";
  const artProps = { className: "dc", role: "article", tabIndex: -1, "data-dream-id": dream.id, "aria-label": ctxSpeech + lcDreamWords(dream, "speech"), "aria-braillelabel": A.brailleOutput ? (replyCtx ? "Re " + (replyCtx.who || "a Dream") + ": " : "") + lcDreamWords(dream, "braille") : undefined,
    onFocus: function () { Looscid.LC_LAST_DREAM = dream; } };
  if (dream.sigOk) { artProps["aria-label"] += ". Verified"; if (artProps["aria-braillelabel"]) artProps["aria-braillelabel"] += " (verified)"; } // Nov 7 2026
  if (dream.editedAt) { artProps["aria-label"] += ". Edited"; if (artProps["aria-braillelabel"]) artProps["aria-braillelabel"] += " (edited)"; } // build 152 prep
  if (pinned) { artProps["aria-label"] = "Pinned. " + artProps["aria-label"]; if (artProps["aria-braillelabel"]) artProps["aria-braillelabel"] = "Pinned " + artProps["aria-braillelabel"]; } // build 152 prep
  // Nov 9 2026 (Carter said yes): a Dream you just marked Not interested in the Home feed is one short line with Undo.
  // Focus lands on the line, so VoiceOver reads it right away; Undo brings the Dream back and puts focus on its More button.
  if (LC_NI_JUST.has(String(dream.id)) && lcNotInterestedHas(dream)) {
    const pid = "ni-ph-" + lcSafeId(dream.id);
    return lh('div', { className: "dc lc-ni-ph", "data-dream-id": dream.id },
      lh('p', { id: pid, className: "lc-ni-t", tabIndex: -1 }, "Not interested. I'll show you less like this."),
      lh('button', { type: "button", id: pid + "-undo", className: "btn bgb lc-btn lc-ni-undo", onClick: function () {
        LC_NI_JUST.delete(String(dream.id)); lcNotInterestedUndo(dream); announce("Okay. It's back.");
        setTimeout(function () { const b = document.getElementById("dopts-" + lcSafeId(dream.id) + "-btn"); if (b) b.focus(); }, 60); } }, "Undo"));
  }
  if (flt && flt.bw && !cwOpen) return lh('div', Object.assign({}, artProps, { "aria-label": "Hidden: contains a blocked word", "aria-braillelabel": A.brailleOutput ? "Hidden: blocked word" : undefined }),
    lh('div', { className: "dc-inner lc-cw lc-bw" },
      lh('p', { className: "lc-cw-t" }, "Hidden: contains a blocked word"),
      lh('button', { type: "button", className: "btn bgb lc-btn", "aria-expanded": false, onClick: function () { setCwOpen(true); } }, "Show Dream")));
  if (flt && flt.cw && !cwOpen) return lh('div', Object.assign({}, artProps, { "aria-label": "Content warning: " + flt.cw, "aria-braillelabel": A.brailleOutput ? "CW: " + flt.cw : undefined }),
    lh('div', { className: "dc-inner lc-cw" },
      lh('p', { className: "lc-cw-t" }, "Content warning: " + flt.cw),
      lh('button', { type: "button", className: "btn bgb lc-btn", "aria-expanded": false, onClick: function () { setCwOpen(true); } }, "Show Dream")));

  return (
    React.createElement(React.Fragment, null
      , dream.reddreamer && (
        React.createElement('div', { className: "rd-source",}, React.createElement(Ic.Rep, { style: {width:11,height:11},}), React.createElement('strong', { style: {fontWeight:600},}, dream.reddreamer.name), " Redreamed")
      )
      , React.createElement('div', artProps
        , React.createElement('div', { className: "dc-inner",}
          , pinned && lh('p', { className: "lc-pinned-tag", "aria-hidden": "true" }, "Pinned")
          , ctxWords && lh('p', { className: "lc-reply-ctx" }, ctxWords)
          , textFirst && lh('p', { className: "sr-only" }, srText)
          , React.createElement('div', { className: "dc-meta",}
            , React.createElement('button', { className: "dc-namebtn", style: {background:"none",border:"none",cursor:"pointer",padding:0,color:"inherit",font:"inherit"}, onClick: ()=>navigate("dp",dream.user), 'aria-label': "View "+dream.user.name+"'s profile", "aria-braillelabel": A.brailleOutput ? dream.user.name : undefined,}
              , React.createElement('span', { className: "dc-name",}, dream.user.name, dream.user.verified && React.createElement('span', { style: {color:"var(--ac2)",marginLeft:3,fontSize:11},}, "✓"))
            )
            /* Nov 7 2026: "Verified" in words, next to the name, when this Dream's signature checked out against the Dreamor's
               key (js/feed.js lcRemSigOk; Nostr Dreams are checked as they arrive). VoiceOver reads it in the Dream's label too. */
            , dream.sigOk && lh('span', { className: "dc-verified", style: {color:"var(--ac2)",fontSize:12,fontWeight:600,marginLeft:4} }, "Verified")
            , srMeta && lh('span', { className: "sr-only" }, srMeta)
            , React.createElement('span', { className: "dc-dot", "aria-hidden": "true"}, "·")
            , React.createElement('span', { className: "dc-handle", "aria-hidden": "true"}, dream.user.handle)
            , (dream.user.isOriginals || dream.time) && React.createElement('span', { className: "dc-dot", "aria-hidden": "true"}, "·")
            , dream.user.isOriginals
              ? React.createElement('span', { style: {fontSize:10,background:"rgba(124,58,237,.15)",color:"var(--ac3)",padding:"1px 6px",borderRadius:4,fontWeight:700},}, "Founding Dream")
              : dream.time && React.createElement('span', { className: "dc-time", "aria-hidden": "true"}, dream.time)
            , linkInfo && React.createElement(React.Fragment, null, React.createElement('span', { className: "dc-dot", "aria-hidden": "true"}, "·"), React.createElement('span', { className: "dc-domain",}, linkInfo.domain))
            , dream.editedAt && React.createElement(React.Fragment, null, React.createElement('span', { className: "dc-dot", "aria-hidden": "true"}, "·"), lh('span', { className: "dc-edited" }, "Edited"))
          )
          , React.createElement('div', { className: "dc-body", "aria-hidden": rewrite ? "true" : undefined}
            , React.createElement(DreamText, {text: dream.text})
          )
          , rewrite && !textFirst && lh('p', { className: "sr-only" }, srText)
          , untagged && lh('p', { className: "lc-muted lc-untagged" }, "You removed yourself from this Dream.")
          /* Round 6 fixes: Escape closes Dream info, Liked by, Redreamed by, the thread and the rest of these inline panels, the
             same as their Close button (focus goes back to the Dream's More button). Edit Dream keeps its text: not there. */
          , extra && lh('div', { style: { display: "contents" }, onKeyDown: function (e) { if (e.key !== "Escape" || e.defaultPrevented || extra.kind === "edit") return; e.preventDefault(); e.stopPropagation(); setExtra(null); setTimeout(function () { if (optsBtn.current) optsBtn.current.focus(); }, 0); } },
              lh(DreamExtra, { extra: extra, dream: dream, onClose: function () { setExtra(null); setTimeout(function () { if (optsBtn.current) optsBtn.current.focus(); }, 0); } }))
          , dream.quoteOf != null && dream.qText != null && lh('div', { className: "qbub lc-quoted" }, lh('p', { style: {fontSize:12,color:"var(--tx2)",lineHeight:1.5,margin:0} }, "Quoting " + (dream.qWho || "a Dream") + ": " + dream.qText))
          , linkInfo && !dream.nopv && lh(LinkCard, { info: linkInfo })
          /* Round 7.16 (#216): no Cherry insights panel (its related tags were made up). */
        )
        /* Nov 9 2026: the one shared row (LcDreamActions), the same as in a thread, a reply and a Dream opened from Alerts. */
        , lh(LcDreamActions, { dream: dream, idp: String(dream.id), first: "replies", onComment: onComment, onQuote: onQuote, onUndoQuote: onUndoQuote, optsBtn: optsBtn, calm: calm,
            opts: { onBookmark: onBookmark, onLike: onLike, navigate: navigate, cherryCtx: cherryCtx, onExtra: setExtra, forYou: !!forYou, allowDelete: true, modCircle: modCircle || null } })
        )

    )
  );
}
/* --- Round 6: category order and visibility (Messages tab, and the Alerts tab's notification categories).
   looscid_msg_cat_order / looscid_msg_cat_hidden, looscid_alert_cat_order / looscid_alert_cat_hidden. */
function lcCatState(kind, defs) {
  const rd = function (k) { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const ids = defs.map(function (d) { return d.id; });
  const saved = rd("looscid_" + kind + "_cat_order").filter(function (x) { return ids.indexOf(x) >= 0; });
  const order = saved.concat(ids.filter(function (x) { return saved.indexOf(x) < 0; }));
  const hidden = rd("looscid_" + kind + "_cat_hidden").filter(function (x) { return ids.indexOf(x) >= 0; });
  return { order: order, hidden: hidden };
}
function useCats() { const [, t] = useState(0); useEffect(function () { const f = function () { t(function (x) { return x + 1; }); }; window.addEventListener("looscid:cats", f); return function () { window.removeEventListener("looscid:cats", f); }; }, []); }
const LC_MSG_CATS = [{ id: "all", label: "All" }, { id: "requests", label: "Requests" }, { id: "starred", label: "Starred" }, { id: "archived", label: "Archived" }];
Looscid.LC_MSG_CATS = LC_MSG_CATS;
// Build 151 (#73, 2three1y Oct 11 4:53-4:58 PM): the Inbox tabs, Reddit's Inbox layout as an idea only. Settings, Alerts
// can reorder or hide them (All stays). New Dreams and From Looscid show under All and Unread.
// Round 7.17 (#149, Carter Oct 25 2026, "NAMING FINAL"): the bottom tab is Inbox, and Inbox has two views, Alerts and Chats,
// picked with one menu button. These are the Alerts view's filters; Messages moved out (it is the Chats view), Circles is
// new (Circles activity), and Deleted Dreams sits after the others instead of before All.
// Round 7.18 (#148): Followed Threads is its own filter; those replies are no longer mixed into Replies.
const LC_INBOX_TABS = [{ id: "all", label: "All" }, { id: "unread", label: "Unread" }, { id: "circle", label: "Circles" }, { id: "thread", label: "Followed Threads" }, { id: "reply", label: "Replies" }, { id: "mention", label: "Mentions" },
  { id: "like", label: "Likes" }, { id: "redream", label: "Redreams" }, { id: "quote", label: "Quotes" }, { id: "follow", label: "New Dreamor" }, { id: "deletedDream", label: "Deleted Dreams" }];
function lcAlertCats() { return LC_INBOX_TABS.slice(); }
/* --- Round 6: Reset. The last item in every settings list opens one native <dialog>, scoped to
   where you are: collapsible groups (one open at a time), a checkbox per setting, "Reset all
   [Section] settings" and "Reset selected". On the main Settings list it covers the whole app.
   Keys and IDs need one more confirm. Focus goes back to the Reset button. */
Looscid.LC_SET_PREFS = null; Looscid.LC_SET_THEME = null;
const LC_RESET_LABELS = { textSize: "Text size", highContrast: "High contrast", boldText: "Bold text", dyslexiaFont: "Dyslexia-friendly spacing", captions: "Captions for audio", visualCue: "Visual cue instead of sounds",
  calmMode: "Calm motion", flashSafety: "Block flashing and strobes", reduceMotion: "Reduce Motion (part of Calm motion)", termOutput: "Commandbar output", termHeadings: "Heading per command", largeBtns: "Larger buttons", switchAccess: "Strong focus outline",
  feedSwitch: "Feed switching", shortcuts: "Your shortcuts", earcons: "Earcons", earconVolume: "Volume", pitchCues: "Pitch cues" };
Looscid.LC_RESET_LABELS = LC_RESET_LABELS;
function lcResetKeyItems(sec, only, extra) {
  const defs = lcSectionDefaults(sec);
  return lcSectionKeys(sec).concat(extra || []).filter(function (k, i, a) { return a.indexOf(k) === i && k !== "srNames" && (!only || only.indexOf(k) >= 0); }).map(function (k) {
    const p = {}; p[k] = k === "shortcuts" ? [] : (k in defs ? defs[k] : A11Y_DEFAULTS[k]);
    return { id: k, l: (LC_SET_BY[k] && LC_SET_BY[k].l) || LC_RESET_LABELS[k] || k, patch: p };
  });
}
function lcLsDel(keys, ev) { return function () { keys.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); if (ev) try { window.dispatchEvent(new CustomEvent(ev)); } catch (e) {} }; }
function lcAudioCat(id) { return LC_AUDIO_CATS.find(function (c) { return c.id === id; }); }
const LC_RESET_G = {
  vision: { l: "Vision", items: function () { return lcResetKeyItems("vision"); } },
  sr_general: { l: "Screen reader, General", items: function () { return lcResetKeyItems("sr_general"); } },
  sr_speech: { l: "Screen reader, Speech", items: function () { return lcResetKeyItems("sr_speech"); } },
  verbosity: { l: "Verbosity and pitch cues", items: function () { return lcResetKeyItems("verbosity"); } },
  sr_braille: { l: "Braille", items: function () { return lcResetKeyItems("sr_braille"); } },
  hearing: { l: "Hearing", items: function () { return lcResetKeyItems("hearing"); } },
  motion: { l: "Motion", items: function () { return lcResetKeyItems("motion"); } },
  terminal: { l: "Commandbar output", items: function () { return lcResetKeyItems("terminal"); } },
  motor: { l: "Motor", items: function () { return lcResetKeyItems("motor"); } },
  snd_volume: { l: "Volume, focus sounds and keyboard clicks", items: function () { return lcResetKeyItems("audio", lcAudioCat("volume").keys, lcAudioCat("volume").keys); } },
  snd_pack: { l: "Soundpacks", items: function () { return lcResetKeyItems("audio", lcAudioCat("pack").keys, lcAudioCat("pack").keys); } },
  snd_events: { l: "Event earcons", items: function () { return lcResetKeyItems("audio", lcAudioCat("events").keys, lcAudioCat("events").keys); } },
  snd_haptics: { l: "Music and haptics", items: function () { return lcResetKeyItems("audio", lcAudioCat("haptics").keys, lcAudioCat("haptics").keys); } },
  // Nov 9 2026: the Alert sound (Earcons, Alerts). Each kind of alert's own sound resets with Alerts.
  snd_alerts: { l: "Alert sound", items: function () { return lcResetKeyItems("audio", lcAudioCat("alerts").keys, lcAudioCat("alerts").keys); } },
  // Round 7.42 (b191 QA): Appearance's Reset includes the Heading character: back to the Robot (LC_US_DEFAULT), Surround, on
  // everything, and turned back on even after None.
  theme: { l: "Appearance", items: function () { return [{ id: "theme", l: "Light or dark mode", run: function () { saveTheme("dark"); if (Looscid.LC_SET_THEME) Looscid.LC_SET_THEME("dark"); } },
    { id: "uschar", l: "Heading character", patch: lcSectionDefaults("uschar") }]; } },
  feeds: { l: "Feeds", items: function () { return lcResetKeyItems("feeds", null, ["feedSwitch"]); } },
  menu: { l: "Menu", items: function () { return [{ id: "menu", l: "Menu button position and Close buttons", run: function () { if (Looscid.LC_SET_PREFS) Looscid.LC_SET_PREFS(function (p) { return Object.assign({}, p, { menu: { pos: "bottom", hideTopClose: false, hideBotClose: false } }); }); } }]; } },
  posting: { l: "Dreaming", items: function () { return [{ id: "charLimit", l: "Character limit", run: function () { if (Looscid.LC_SET_PREFS) Looscid.LC_SET_PREFS(function (p) { return Object.assign({}, p, { charLimitEnabled: false, charLimit: 280 }); }); } }].concat(lcResetKeyItems("posting")); } },
  media: { l: "Media", items: function () { return lcResetKeyItems("media"); } },
  alertTypes: { l: "Alert types", items: function () { return [{ id: "alertPrefs", l: "Each alert's on, sound and who, and Group similar alerts", run: lcLsDel([LC_ALERT_PREFS_KEY], "looscid:alerts") }]; } },
  quiet: { l: "Quiet hours", items: function () { return lcResetKeyItems("quiet"); } },
  cats: { l: "Category order", items: function () { return [{ id: "catOrder", l: "Category order and hidden categories on Messages and Alerts", run: lcLsDel(["looscid_msg_cat_order", "looscid_msg_cat_hidden", "looscid_alert_cat_order", "looscid_alert_cat_hidden"], "looscid:cats") }]; } },
  perm: { l: "Permissions", items: function () { return lcResetKeyItems("perm").concat([{ id: "audCustom", l: "Custom audience lists", run: function () { try { Object.keys(localStorage).filter(function (k) { return k.indexOf("looscid_aud_custom_perm_") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:aud")); } }]); } },
  pchats: { l: "Chats", items: function () { return lcResetKeyItems("pchats"); } },
  pcherry: { l: "What Noctis can see", items: function () { return lcResetKeyItems("pcherry"); } },
  pmedia: { l: "Media and content", items: function () { return lcResetKeyItems("pmedia"); } },
  blocked: { l: "Blocked", items: function () { return [["dreamers", "Blocked Dreamors"], ["circles", "Blocked Circles"], ["words", "Blocked words"]].map(function (x) { return { id: "bl_" + x[0], l: x[1], run: function () { lcBlockedSet(x[0], []); } }; }); } },
  filters: { l: "Muted words and content warnings", items: function () { return lcResetKeyItems("filters"); } },
  ai: { l: "Noctis settings", items: function () { return lcResetKeyItems("ai").concat([{ id: "habits", l: "Learn from my habits, and what Noctis learned", run: function () { lcLsDel(["looscid_habits"])(); if (Looscid.LC_SET_PREFS) Looscid.LC_SET_PREFS(function (p) { return Object.assign({}, p, { cherry: {} }); }); } }]); } },
  cherry: { l: "Noctis on or off, model and Commandbar answers", items: function () { return [{ id: "aiPrefs", l: "Noctis on or off, model and Commandbar answers", run: lcLsDel([AI_PREFS_KEY], "looscid:llm") }]; } },
  apps: { l: "App settings", items: function () { return [["Insomnia", ["insomnia-os:volume", "insomnia-os:muted", "insomnia-os:mix"]], ["Desktop", ["looscid:volume", "looscid:muted", "looscid:key_sounds", "looscid:beat_genre"]], ["Kernel", ["nexos-real-sound"]]].map(function (x) { return { id: "app_" + x[0].toLowerCase(), l: x[0] + " settings", run: function () { lcLsDel(x[1])(); } }; }); } },
  keyboard: { l: "Keyboard", items: function () { return lcResetKeyItems("keyboard"); } },
  drafts: { l: "Drafts and history", items: function () { return [{ id: "drafts", l: "Saved drafts", run: lcLsDel([DRAFTS_KEY]) }, { id: "autosave", l: "Autosaved text in New Dream", run: lcLsDel([LC_AUTOSAVE_KEY]) }, { id: "cmdlog", l: "Commandbar history", run: lcLsDel([LC_CMD_LOG_KEY], "looscid:cmdlog") }]; } },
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
  ["sounds", "Earcons", ["snd_volume", "snd_pack", "snd_events", "snd_alerts", "snd_haptics"]],
  ["customizability", "Customization", ["theme", "feeds", "menu", "posting", "media"]],
  ["alerts", "Alerts", ["alertTypes", "quiet", "cats"]],
  ["privacy", "Privacy", ["perm", "pchats", "pcherry", "pmedia", "blocked", "filters"]],
  ["intelligence", "Intelligence", ["ai", "cherry"]],
  ["apps", "Apps", ["apps"]],
  ["keyboard", "Keyboard", ["keyboard"]],
  ["drafts", "Drafts and history", ["drafts"]],
  ["keys", "Keys and IDs", ["keys"]],
];
Looscid.LC_RESET_SECTIONS = LC_RESET_SECTIONS;
// scope: "all", a section id, or "g:" + group ids joined with commas (one page).
function lcResetModel(scope) {
  const G = LC_RESET_G;
  if (scope === "all") return { name: "Looscid", groups: LC_RESET_SECTIONS.map(function (s) {
    return { id: s[0], l: s[1], items: s[2].map(function (g) { return { id: g, l: G[g].l, parts: G[g].items(), danger: !!G[g].danger }; }) }; }) };
  const sec = LC_RESET_SECTIONS.find(function (s) { return s[0] === scope; });
  const ids = sec ? sec[2] : String(scope).replace(/^g:/, "").split(",").filter(function (g) { return G[g]; });
  return { name: sec ? sec[1] : (ids.length === 1 ? G[ids[0]].l : ids.map(function (g) { return G[g].l; }).join(" and ")), groups: ids.map(function (g) {
    return { id: g, l: G[g].l, items: G[g].items().map(function (it) { return { id: it.id, l: it.l, parts: [it], danger: !!it.danger }; }) }; }) };
}
/* Round 7.38 (Carter, Oct 26 2026: Logout is one word, like Login): Logout, one word everywhere. The same words and
   the same steps from Settings, Search, Commandbar and your profile's More: it asks first in the app's own dialog, then
   removes every login method (a Nostr key saved here is deleted) and resets the local profile (Looscid.LC_LOG_OUT).
   Cancel or Escape puts focus back where you were. */
const LC_LOGOUT_TXT = { title: "Logout of Looscid?", ok: "Logout", done: "Logout complete on this device.",
  msg: "Logout removes your login methods and your LooscidID from this device, and deletes any Nostr key saved here. If you haven't saved your key or a backup file somewhere else, it's gone for good. After that you're a Guest until you create a LooscidID or restore yours. Your Dreams and settings stay on this device." };
/* Nov 7 2026: after Logout, one plain question (no new LooscidID is made on its own anymore). */
function LcLoggedOutAsk({ onDone, navigate }) {
  const hRef = useRef(null), boxRef = useRef(null);
  if (Looscid.useInertBehind) Looscid.useInertBehind(boxRef);
  useEffect(function () { const t = setTimeout(function () { if (hRef.current) hRef.current.focus(); }, 200); return function () { clearTimeout(t); }; }, []);
  const pick = function (v) {
    onDone();
    if (v === "create") { lcMakeIdNow(navigate); return; } // Nov 9 2026: the one-step flow, key included
    if (v === "restore") { navigate("settings_backup"); setTimeout(function () { const h = document.getElementById("bk-restore-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }, 500); return; }
    announce("Browsing as a Guest. Create a LooscidID any time in Settings, LooscidID.");
  };
  return lh('div', { className: "lc-q-ov", ref: boxRef },
    lh('div', { className: "lc-q", role: "dialog", "aria-modal": "true", "aria-labelledby": "lc-out-h",
        onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); pick("guest"); } else if (Looscid.lcTrapTab) Looscid.lcTrapTab(e, e.currentTarget); } },
      lh('h2', { id: "lc-out-h", tabIndex: -1, ref: hRef, className: "lc-q-h lc-q-t" }, "You're logged out"),
      lh('div', { className: "lc-q-intro" }, lh('p', null, "You're a Guest now. No new LooscidID was made. What next?")),
      lh('div', { className: "lc-q-btns" },
        lh('button', { type: "button", className: "btn bp lc-big", onClick: function () { pick("create"); } }, "Create a LooscidID"),
        lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { pick("restore"); } }, "Restore from a backup file"),
        lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { pick("guest"); } }, "Keep browsing as a Guest"))));
}
function lcLogoutMessage() { const N = Looscid.lcNostr, w = N && N.forgetWarning ? N.forgetWarning() : ""; return LC_LOGOUT_TXT.msg + (w ? " " + w : ""); }
function lcDoLogout() { if (Looscid.LC_LOG_OUT) Looscid.LC_LOG_OUT(); setTimeout(function () { announce(LC_LOGOUT_TXT.done); }, 120); }
function lcOpenLogout() { const from = document.activeElement; try { window.dispatchEvent(new CustomEvent("looscid:logout", { detail: { from: from } })); } catch (e) {} }
function LcLogoutHost() {
  const [st, setSt] = useState(null);
  useEffect(function () {
    const f = function (e) { setSt({ from: e.detail && e.detail.from, n: Date.now() }); };
    window.addEventListener("looscid:logout", f); return function () { window.removeEventListener("looscid:logout", f); };
  }, []);
  if (!st) return null;
  const back = function () { const el = st.from; setSt(null);
    setTimeout(function () { const t = el && el.focus && document.contains(el) && el.offsetParent !== null ? el : document.getElementById("set-row-logout"); if (t && t.focus) t.focus(); }, 0); };
  return lh(AlertDialog, { key: st.n, title: LC_LOGOUT_TXT.title, message: lcLogoutMessage(), confirmLabel: LC_LOGOUT_TXT.ok, onCancel: back,
    onConfirm: function () { setSt(null); lcDoLogout(); } });
}
Object.assign(Looscid, { LC_LOGOUT_TXT, lcLogoutMessage, lcDoLogout, lcOpenLogout, LcLogoutHost, LcLoggedOutAsk });
function lcOpenReset(scope) { const from = document.activeElement; try { window.dispatchEvent(new CustomEvent("looscid:reset", { detail: { scope: scope, from: from } })); } catch (e) {} }
function LcResetHost() {
  const [st, setSt] = useState(null); // { scope, from }
  const [sel, setSel] = useState({});
  const [open, setOpen] = useState("");
  const [confirm, setConfirm] = useState(null); // the selection waiting for the keys confirm
  const ref = useRef(null), fromRef = useRef(null);
  useEffect(function () {
    const f = function (e) { fromRef.current = e.detail.from; const m = lcResetModel(e.detail.scope); setSel({}); setConfirm(null); setOpen(m.groups.length === 1 ? m.groups[0].id : ""); setSt({ scope: e.detail.scope }); };
    window.addEventListener("looscid:reset", f); return function () { window.removeEventListener("looscid:reset", f); };
  }, []);
  useEffect(function () {
    const d = ref.current; if (!st || !d) return;
    try { if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } } catch (e) { d.setAttribute("open", ""); }
    setTimeout(function () { const h = document.getElementById("lc-reset-h"); if (h) h.focus(); }, 30);
  }, [st]);
  useEffect(function () { if (confirm) setTimeout(function () { const h = document.getElementById("lc-reset-confirm-h"); if (h) h.focus(); }, 30); }, [confirm]);
  const close = function (said) {
    const d = ref.current; try { if (d && d.open) { if (d.close) d.close(); else d.removeAttribute("open"); } } catch (e) {}
    setSt(null); setConfirm(null);
    const back = fromRef.current; fromRef.current = null;
    setTimeout(function () {
      if (back && back.isConnected && typeof back.focus === "function") back.focus();
      else { const h = document.querySelector("#main-content h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }
      if (said) announce(said);
    }, 40);
  };
  if (!st) return lh('dialog', { ref: ref, className: "lc-dialog", "aria-labelledby": "lc-reset-h" });
  const m = lcResetModel(st.scope);
  const key = function (g, it) { return g.id + ":" + it.id; };
  const all = []; m.groups.forEach(function (g) { g.items.forEach(function (it) { all.push([g, it]); }); });
  const doReset = function (list, keysOk) {
    if (!list.length) { announce("Nothing selected. Check the settings to reset first."); return; }
    if (!keysOk && list.some(function (x) { return x[1].danger; })) { setConfirm(list); return; }
    const patch = {}, runs = [], names = [], extra = [];
    list.forEach(function (x) { x[1].parts.forEach(function (pt) { if (pt.patch) Object.assign(patch, pt.patch); if (pt.run) runs.push(pt.run); }); });
    // Build 152 fix: match groups by id. The keys confirmation hands back a list from an earlier render, whose group objects
    // aren't the same objects as this render's, so the announcement used to be a blank "Reset: .".
    m.groups.forEach(function (g) { const n = list.filter(function (x) { return x[0].id === g.id; }); if (!n.length) return; if (n.length === g.items.length || m.groups.length > 1 && st.scope !== "all") names.push(g.l); else n.forEach(function (x) { names.push(x[1].l); }); });
    // Nov 8 2026: resetting Calm mode means it matches your device again.
    if ("calmMode" in patch) { patch.calmMode = lcCalmDevice(); lcSetCalmChosen(false); }
    if (Object.keys(patch).length) lcSet(patch);
    runs.forEach(function (r) { try { const said = r(); if (typeof said === "string" && said) extra.push(said); } catch (e) {} });
    close("Reset: " + (st.scope === "all" && list.length === all.length ? "all Looscid settings" : names.join(", ")) + "." + (extra.length ? " " + extra.join(" ") : ""));
  };
  const picked = all.filter(function (x) { return sel[key(x[0], x[1])]; });
  const sectionWord = m.name;
  return lh('dialog', { ref: ref, className: "lc-dialog", "aria-labelledby": "lc-reset-h", "aria-modal": "true",
      onCancel: function (e) { e.preventDefault(); close(); },
      onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } } },
    lh('div', { className: "lc-dlg-top" },
      lh('h2', { id: "lc-reset-h", tabIndex: -1 }, "Reset " + sectionWord + " settings"),
      lh('button', Object.assign({ type: "button", className: "btn bgb lc-btn lc-dlg-x", id: "lc-reset-x", onClick: function () { close(); } }, lcCloseProps("Reset"), { "aria-braillelabel": "Close" }), "\u2715")),
    confirm ? lh('div', { className: "lc-dlg-body" },
      lh('h3', { id: "lc-reset-confirm-h", tabIndex: -1 }, "Remove your keys too?"),
      lh('p', null, "This removes your Nostr key and your LooscidID from this device. Without a backup they can't be recovered, and you'd start fresh as Dreamor."),
      (function () { // Build 152 fix: a locked key's sealed Mastodon/Bluesky sign-ins are signed out; say so before it happens.
        const N = Looscid.lcNostr, w = N && N.forgetWarning && confirm.some(function (x) { return x[1].parts.some(function (pt) { return pt.run === lcResetNostrKey; }); }) ? N.forgetWarning() : "";
        return w ? lh('p', { id: "lc-reset-keys-warn" }, w) : null; })(),
      lh('button', { type: "button", id: "lc-reset-keys-yes", className: "btn bp lc-big lc-danger", onClick: function () { doReset(confirm, true); } }, "Yes, remove my keys too"),
      lh('button', { type: "button", id: "lc-reset-keys-no", className: "btn bgb lc-big", onClick: function () { const rest = confirm.filter(function (x) { return !x[1].danger; }); if (rest.length) doReset(rest, true); else setConfirm(null); } }, "Keep my keys")) :
    lh('div', { className: "lc-dlg-body" },
      lh('p', null, st.scope === "all" ? "Choose what to reset, or reset the whole app. Settings come back to their defaults; flash blocking comes back on, and Calm motion matches your device again." : "Choose what to reset. Each setting comes back to its default."),
      m.groups.map(function (g) {
        const on = open === g.id, n = g.items.filter(function (it) { return sel[key(g, it)]; }).length;
        const setAll = function (v) { setSel(function (s) { const o = Object.assign({}, s); g.items.forEach(function (it) { o[key(g, it)] = v; }); return o; }); };
        // Round 7.28 (Carter, Oct 26 2026): a plain button with aria-expanded, no heading around it, so iOS VoiceOver reads name and state only.
        return lh('div', { key: g.id, className: "lc-acc-item" },
          lh('div', { className: "lc-acc-h" }, lh('button', { type: "button", id: "lc-reset-g-" + g.id, className: "lc-acc-btn", "aria-expanded": on ? "true" : "false", "aria-controls": "lc-reset-p-" + g.id, onClick: function () { setOpen(on ? "" : g.id); } },
            lh('span', null, g.l + (n ? ", " + n + " selected" : "")), lh('span', { className: "msec-toggle-ic" + (on ? " open" : ""), "aria-hidden": "true" }, "\u203a"))),
          lh('div', { id: "lc-reset-p-" + g.id, className: "lc-acc-p", hidden: !on }, on ? lh('fieldset', { className: "lc-fs" },
            lh('legend', { className: "lc-fs-l" }, g.l),
            lh('div', { className: "lc-radios lc-radios-col" },
              g.items.length > 1 ? lh('label', { className: "lc-radio" }, lh('input', { type: "checkbox", id: "lc-reset-all-" + g.id, checked: n === g.items.length, onChange: function () { setAll(n !== g.items.length); } }), lh('span', null, "All of " + g.l)) : null,
              g.items.map(function (it) {
                const k = key(g, it);
                return lh('label', { key: k, className: "lc-radio" }, lh('input', { type: "checkbox", id: "lc-reset-c-" + g.id + "-" + it.id, checked: !!sel[k], onChange: function () { setSel(function (s) { const o = Object.assign({}, s); o[k] = !s[k]; return o; }); } }), lh('span', null, it.l + (it.danger ? ", asks again" : "")));
              }))) : null));
      }),
      lh('button', { type: "button", id: "lc-reset-sel", className: "btn bp lc-big", onClick: function () { doReset(picked, false); } }, "Reset selected" + (picked.length ? " (" + picked.length + ")" : "")),
      lh('button', { type: "button", id: "lc-reset-all", className: "btn bgb lc-big", onClick: function () { doReset(all, false); } }, "Reset all " + sectionWord + " settings")));
}
/* --- Settings > Intelligence (round 5): every Cherry and AI setting, and nowhere else. ----
   Cherry is OFF until you turn it on. Only real controls: the model picker downloads a
   real on-device model (WebLLM, needs WebGPU) after you say yes; nothing leaves the device. */
function lcAiOn() { return getAIPrefs().enabled === true; }
// Settings > Accessibility (round 5): a short menu of categories, Sense first.
// Each category is its own page with a Back button (2three1y: "not all one gigantic list").
const LC_A11Y_CATS = [
  { id: "sr", page: "settings_a11y_sr", l: "Sense", grp: "sense", sub: "General, Speech, Verbosity and Braille, button style on braille" },
  { id: "vision", page: "settings_a11y_vision", l: "Vision", grp: "body", sub: "Text size, high contrast, bold text, spacing" },
  { id: "hearing", page: "settings_a11y_hearing", l: "Hearing", grp: "body", sub: "Captions and visual cues for sounds" },
  { id: "motion", page: "settings_a11y_motion", l: "Motion", old: "motion and seizure flashing", grp: "body", sub: "Calm motion, Block flashing and strobes" },
  { id: "motor", page: "settings_a11y_motor", l: "Motor", old: "motor and switch", grp: "body", sub: "Larger buttons, strong focus outline" },
  // Round 7.37 (Carter, Oct 26 1:47 AM: Commandbar settings go in General): same page and id, listed in General now.
  { id: "terminal", page: "settings_a11y_terminal", l: "Commandbar", hide: true, sub: "How Commandbar output is laid out and read" },
  // Round 7.37 (#176): Earcons is a top-level row of Settings, so Accessibility no longer lists it.
  { id: "audio", page: "settings_audio", l: "Earcons", hide: true, sub: "Opens Settings, Earcons: Soundpacks, volume, keyboard and command earcons, haptics" },
];
Looscid.LC_A11Y_CATS = LC_A11Y_CATS;
const LC_A11Y_PAGE = {};
Looscid.LC_A11Y_PAGE = LC_A11Y_PAGE;
 LC_A11Y_CATS.forEach(function (c) { if (c.id !== "audio") LC_A11Y_PAGE[c.page] = c; });
/* --- Find a setting (round 5): a native search field at the top of Settings. ---------
   Typing "label" or "braille" lists the matching settings; picking one opens its page
   (and tab) and puts focus on it. The result count goes to the one polite live region. */
const LC_FIND_STATIC = [
  { l: "Button style on braille", pri: true, w: "label labels labeling labelling button role roles edbt btn short role custom braille iphone android braillenote keysoft radio checkbox", page: "settings_a11y_sr", tab: "braille", focus: "lc-bs-h" },
  { l: "Custom braille label", w: "custom label new custom edbt2 rename delete name braille button labeling", page: "settings_a11y_sr", tab: "braille", focus: "lc-bs-r-new" },
  { l: "Past names for custom braille labels", w: "history past names old names label braille", page: "settings_a11y_sr", tab: "braille", focus: "lc-bs-h" },
  { l: "Text size", w: "font bigger larger", page: "settings_a11y_vision", focus: "a11y-textSize" },
  { l: "High contrast", w: "contrast", page: "settings_a11y_vision", focus: "a11y-highContrast" },
  { l: "Bold text", w: "bold", page: "settings_a11y_vision", focus: "a11y-boldText" },
  { l: "Dyslexia-friendly spacing", w: "dyslexia spacing", page: "settings_a11y_vision", focus: "a11y-dyslexiaFont" },
  { l: "Captions for audio", w: "captions deaf", page: "settings_a11y_hearing", focus: "a11y-captions" },
  { l: "Visual cue instead of sounds", w: "glow visual", page: "settings_a11y_hearing", focus: "a11y-visualCue" },
  { l: "Calm motion", w: "calm mode calm quiet reduce motion reduced animation", page: "settings_a11y_motion", focus: "a11y-calmMotion" },
  { l: "Block flashing and strobes", w: "flash safety flash flashing strobe strobes seizure epilepsy", page: "settings_a11y_motion", focus: "a11y-flashSafety" },
  { l: "Reduce Motion", w: "motion animation calm motion", page: "settings_a11y_motion", focus: "a11y-calmMotion" },
  { l: "Larger buttons", w: "motor targets big", page: "settings_a11y_motor", focus: "a11y-largeBtns" },
  { l: "Strong focus outline", w: "switch keyboard focus outline", page: "settings_a11y_motor", focus: "a11y-switchAccess" },
  { l: "Commandbar", w: "commandbar command bar terminal console run commands output history", page: "terminal", where: "Apps" },
  { l: "Commandbar output", w: "terminal collapsible expanded latest", page: "settings_a11y_terminal", focus: "a11y-termOutput" },
  { l: "Heading per command", w: "terminal headings", page: "settings_a11y_terminal", focus: "a11y-termHeadings" },
  { l: "Rename screen reader sections", w: "rename tabs general speech braille names", page: "settings_a11y_sr", tab: "general", focus: "lc-rename-h" },
  { l: "Import a Soundpack", w: "soundpack custom sounds zip import earcons", page: "settings_audio", focus: "lc-imp-h" },
  { l: "Accessibility", w: "a11y categories", page: "settings_accessibility", where: "Settings" },
  { l: "Sense", w: "sense screen reader and braille voiceover talkback nvda speech braille", page: "settings_a11y_sr", where: "Settings, Accessibility" },
  { l: "LooscidID", w: "account profile login methods security nostr mastodon bluesky funkwhale hubzilla friendica rem bridges data", page: "settings_account", where: "Settings" },
  { l: "Alerts", w: "alerts settings notification settings notifications push quiet hours alert types sound who can trigger categories order inbox tabs", page: "settings_notifications", where: "Settings" },
  { l: "Privacy & Security", w: "privacy security permissions muted words blocked keys passcode backup login methods", page: "settings_privacy", where: "Settings" },
  // Nov 8 2026 (Carter: "Rem should get it's own settings section"): Rem's own screen and what's on it.
  // Nov 9 2026 (Carter: "local mode should be discontinued immediately"): the Mode row is gone. Searching mode or local
  // finds the Rem screen, which says what happens to your Dreams now.
  { l: "Rem", w: "rem server looscid server mode local mode local sync syncing online status protocol", page: "settings_rem", where: "Settings, LooscidID" },
  { l: "About Rem", w: "about rem what is rem learn more about rem synced to rem my dreams were synced", page: "settings_rem", focus: "rem-h-about", where: "Settings, LooscidID, Rem" },
  { l: "Sync my Dreams to Rem", w: "put my dreams on rem upload sync now syncing server", page: "settings_rem", focus: "rem-h-dreams", where: "Settings, LooscidID, Rem" },
  { l: "Sync my lists", w: "lists likes redreams pins mutes followed threads sync my lists again devices", page: "settings_rem", focus: "rem-h-lists", where: "Settings, LooscidID, Rem" },
  { l: "Download my Dreams", w: "download my dreams export rem signed file", page: "settings_backup", focus: "bk-d-h", where: "Settings, LooscidID, Your data" },
  // Nov 8 2026 (LooscidID cleanup): Download and back up, one screen for every way to save your stuff.
  { l: "Export my data", w: "export my data download json copy", page: "settings_backup", focus: "bk-x-h", where: "Settings, LooscidID, Your data" },
  { l: "Backup file", w: "backup file locked passcode key restore bring back", page: "settings_backup", focus: "bk-f-h", where: "Settings, LooscidID, Your data" },
  { l: "Delete my Rem data", w: "delete my rem data forget me erase server", page: "settings_rem", focus: "rem-forget", where: "Settings, LooscidID, Rem" },
  { l: "Private account", w: "private account approve followers lock", page: "settings_privacy", focus: "set-privateAccount", where: "Settings, Privacy & Security" },
  { l: "Let others share my Dreams", w: "allow sharing share my dreams reshare", page: "settings_privacy", focus: "set-shareMine", where: "Settings, Privacy & Security" },
  { l: "Privacy Policy", w: "privacy policy we care data", page: "settings_privacy", focus: "priv-policy-link", where: "Settings, Privacy & Security" },
  { l: "Reset", pri: true, w: "reset defaults factory reset start over clear settings", reset: "all", where: "Settings, General" },
  { l: "Check for updates", w: "update updates new version upgrade refresh", page: "settings_updates", focus: "upd-check", where: "Settings, General, Updates" },
  { l: "Automatically check for updates", w: "auto update updates automatic", page: "settings_updates", focus: "upd-auto", where: "Settings, General, Updates" },
  { l: "Version and version history", w: "version build history changelog release what's new", page: "settings_about", focus: "about-version", where: "About Looscid" },
  { l: "System info", w: "system info device browser storage", page: "settings_about", focus: "about-sys", where: "About Looscid" },
  { l: "Credits and open source", w: "credits open source licenses license thanks third party react nostr-tools noble nexos looscid os insomnia feditext v86 fonts repos", page: "credits", where: "Menu, About" },
  { l: "Blocked Dreamors", w: "block dreamor block user blocked list unblock", page: "settings_privacy", priv: "blocked", privTab: "dreamers", focus: "priv-bl-dreamers-in", where: "Settings, Privacy & Security, Blocked and muted" },
  { l: "Blocked Circles", w: "block circle blocked circles", page: "settings_privacy", priv: "blocked", privTab: "circles", focus: "priv-bl-tab-circles", where: "Settings, Privacy & Security, Blocked and muted" },
  { l: "Clear Not interested", w: "not interested hidden dreams show less see less reset feed", page: "settings_privacy", priv: "notint", focus: "ni-clear", where: "Settings, Privacy & Security, Not interested" },
  { l: "Blocked words", w: "block word blocked words hide words everywhere", page: "settings_privacy", priv: "blocked", privTab: "words", focus: "priv-bl-words-in", where: "Settings, Privacy & Security, Blocked and muted" },
  { l: "Forget what Noctis knows about my media", w: "cherry forget media", page: "settings_privacy", priv: "pcherry", focus: "priv-cherry-forget", where: "Settings, Privacy & Security, What Noctis can see" },
  { l: "Forget what Noctis knows about my media", w: "cherry forget media", page: "settings_ai_cherry", focus: "priv-cherry-forget", where: "Settings, Customization, Noctis, Noctis" },
  { l: "Customization", w: "customizability themes feeds dreaming posting media tabs", page: "settings_customizability", where: "Settings" },
  // Round 7.16 (#216): what moved here from above the feeds
  { l: "Show following, Networks and Feed tabs", w: "show following for you networks federated nostr pin a tab feed tabs pinned tabs", page: "settings_cz_feeds", focus: "fy-show-following", where: "Settings, Customization, Feeds" },
  // Nov 8 2026: For You topics
  { l: "Topics for For You", w: "topics for you topic picker interests what i like only my topics music art gaming technology accessibility", page: "settings_cz_feeds", focus: "fy-topic-accessibility", where: "Settings, Customization, Feeds" },
  { l: "Earcons", w: "audio earcons earcon sounds sound pack soundpack soundpacks looscid os classic nexos volume haptics beeps keyboard clicks keyboard earcons command earcons", page: "settings_audio", where: "Settings" },
  { l: "Inbox earcons", w: "inbox earcons inbox earcon inbox sounds inbox sound alert earcons message reply mention like redream quote new dreamor preview", page: "settings_audio_alerts", focus: "lca-inbox-h", where: "Settings, Earcons, Alerts" },
  // Nov 9 2026 (Carter, 9:36 PM): the alert sounds are in Alerts AND in Earcons, the same switches, so Search lists both.
  { l: "Alert sounds", w: "alert sounds alert sound sound for new dreams mentions replies likes redreams quotes new dreamors from looscid deleted", page: "settings_notifications", focus: "al-sounds-h", where: "Settings, Alerts" },
  { l: "Alert sounds", w: "alert sounds alert sound sound for new dreams mentions replies likes redreams quotes new dreamors earcons", page: "settings_audio_alerts", focus: "lca-al-h", where: "Settings, Earcons, Alerts" },
  { l: "Alert sound", w: "alert sound alerts sound all alert sounds", page: "settings_notifications", focus: "set-ev_alert", where: "Settings, Alerts, Alert sounds" },
  { l: "Inbox filters order", w: "customize alerts filters inbox filters order filter tabs categories order hide show alerts tabs", page: "settings_alert_filters", where: "Settings, Alerts" },
  { l: "Visual cue instead of sounds", w: "glow visual earcons", page: "settings_audio", focus: "lca-visualCue", where: "Settings, Earcons" },
  { l: "Event earcons", w: "event earcons event earcon event sounds event sound send like new dream error alert feed switch previews", page: "settings_audio_events", where: "Settings, Earcons" },
  { l: "Keyboard", w: "keyboard shortcuts keys shortcuts", page: "settings_keyboard", where: "Settings, General" },
  { l: "Tabs", w: "tabs tab bar profile tabs order reorder", page: "settings_tabs", where: "Settings, Customization" },
  { l: "Tab bar", w: "tab bar tabbar bottom tabs order reorder hide show custom tab pinned tab move up move down", page: "settings_tabs", focus: "tabs-bar-h", where: "Settings, Customization, Tabs" },
  { l: "Profile tabs", w: "profile tabs order reorder dreams replies circles redreams media liked lists followed threads about move up move down", page: "settings_tabs", focus: "tabs-profile-h", where: "Settings, Customization, Tabs" },
  // Round 7.33
  { l: "Show followed threads on my profile", w: "followed threads follow thread profile show hide privacy", page: "settings_privacy", priv: "pprofile", focus: "set-showThreads", where: "Settings, Privacy & Security, What's on my profile" },
  { l: "Your data", w: "your data download and back up backup back up my settings export import download data stored delete", page: "settings_backup", where: "Settings, LooscidID" },
  { l: "What's stored on this device", w: "data stored local storage this device what kinds", page: "settings_backup", focus: "bk-store-h", where: "Settings, LooscidID, Your data" },
  { l: "Delete local data", w: "delete erase wipe local data start fresh", page: "settings_backup", focus: "bk-del-h", where: "Settings, LooscidID, Your data" },
  { l: "Noctis", w: "intelligence ai cherry assistant artificial intelligence", page: "settings_intelligence", where: "Settings, Customization" },
  { l: "Noctis on or off", w: "ai cherry turn on off enable disable assistant opt in", page: "settings_ai_cherry", focus: "ai-on", where: "Settings, Noctis, Noctis" },
  { l: "Learn from my habits", w: "ai cherry habits habit learning tips clear", page: "settings_ai_cherry", focus: "ai-habits", where: "Settings, Noctis, Noctis" },
  { l: "Noctis model", w: "ai model on-device download qwen gemma phi webllm llm", page: "settings_ai_model", focus: "cherry-model", where: "Settings, Noctis, Noctis model" },
  { l: "Noctis answers in Commandbar", w: "ai Commandbar terminal answers cherry", page: "settings_ai_cmd", focus: "ai-cmd", where: "Settings, Noctis, Commandbar" },
  { l: "Save chats in Your History", w: "ai cherry memory history chats save keep delete all chats forget", page: "settings_ai_memory", focus: "ai-keep", where: "Settings, Noctis, Memory" },
  { l: "Noctis tools", w: "ai cherry tools allowed permissions can do actions", page: "settings_ai_tools", focus: "ai-tool-settings", where: "Settings, Noctis, Tools" },
  { l: "What Noctis did", w: "ai cherry what cherry did audit log actions undo history", page: "settings_ai_audit", where: "Settings, Noctis, What Noctis did" },
  { l: "Light mode", w: "theme colors colours dark light appearance", page: "settings_cz_theme", focus: "cz-theme", where: "Settings, Customization, Appearance" },
  { l: "Menu button position", w: "menu top bottom one handed position", page: "settings_cz_menu", focus: "cz-menupos", where: "Settings, Customization, Menu" },
  { l: "Menu Close buttons", w: "menu close button top bottom", page: "settings_cz_menu", focus: "cz-topclose", where: "Settings, Customization, Menu" },
  { l: "Character limit", w: "character limit length dream posting", page: "settings_cz_posting", focus: "cz-charlimit", where: "Settings, Customization, Dreaming" },
  { l: "Custom character limits", w: "custom character limits no limit length max maximum long name bio links lists text fields", page: "settings_cz_posting", focus: "cz-charlimits", where: "Settings, Customization, Dreaming" },
  { l: "Keys and IDs", w: "nostr npub key fediverse mastodon bluesky handle link id keys login", page: "settings_account", data: { tab: "keys", from: "privsec" }, where: "Settings, Privacy & Security" },
  { l: "Nostr key", w: "nostr key nsec npub passcode signer relays create key secret key dream on nostr", page: "settings_account", data: { tab: "keys", from: "privsec" }, focus: "nostr-key-h", where: "Settings, Privacy & Security, Keys and IDs" },
  { l: "Labs", w: "looscid labs and coming soon planned roadmap", page: "settings_labs", where: "Settings, General" },
  { l: "Apps", w: "apps nexos insomnia memeprojects meme projects easyconvert desktop kernel app store", page: "nexos_apps", where: "Menu, Apps" },
  { l: "Looscid App Store", w: "app store nexos app store store apps install", page: "nexos_apps", focus: "lc-nx-shell-store", where: "Apps, Desktop" },
  { l: "Insomnia Soundpack", w: "insomnia sounds sound pack soundpack chimes", page: "settings_audio_pack", focus: "set-soundPack", where: "Settings, Earcons, Soundpacks", pri: true },
  { l: "Hyper Synth Soundpack", w: "synth hyper synth sounds sound pack soundpack", page: "settings_audio_pack", focus: "set-soundPack", where: "Settings, Earcons, Soundpacks", pri: true },
  { l: "Soft Blips Soundpack", w: "soft blips blips fastsm fast sm fastsmrw fastsm inspired earcons sounds sound pack soundpack mastodon bluesky client", page: "settings_audio_pack", focus: "set-soundPack", where: "Settings, Earcons, Soundpacks", pri: true },
  // Nov 8 2026: the Chats screen's one setting is in Privacy & Security. Nov 9 2026: right on that screen, under Chats.
  { l: "Who can message me", w: "chats chat settings message settings messages who can message me who can dm me dms", page: "settings_privacy", focus: "set-whoMessage", where: "Settings, Privacy & Security, Chats" },
  // Round 7.37 (#176): the new pages.
  { l: "General", w: "general about updates keyboard backup labs reset commandbar", page: "settings_general", where: "Settings" },
  { l: "Updates", w: "software update updates check automatic version", page: "settings_updates", where: "Settings, General" },
  { l: "About", w: "about looscid version", page: "settings_about", where: "Settings, General" },
  { l: "Commandbar", w: "commandbar command bar output headings terminal", page: "settings_a11y_terminal", where: "Settings, General" },
  { l: "Settings Order", w: "settings order reorder sort alphabetical custom default move up move down", page: "settings_cz_order", where: "Settings, Customization" },
  { l: "Order of Settings", w: "settings order alphabetical a to z custom default", page: "settings_cz_order", focus: "cz-order-mode", where: "Settings, Customization, Settings Order" },
  { l: "Help Center", w: "help center guides getting started", page: "helpcenter", where: "Settings" },
  // Round 7.38: Logout, the last row of Settings. Choosing it asks first, like the row does.
  { l: "Logout", w: "logout log out logoff log off sign out signout leave remove login methods", run: "logout", where: "Settings" },
];
Looscid.LC_FIND_STATIC = LC_FIND_STATIC;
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
    if (d.s === "pcherry") out.push({ l: d.l, w: (d.al || []).join(" ") + " cherry privacy", where: "Settings, Customization, Noctis, Noctis", page: "settings_ai_cherry", focus: id });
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
    ["Settings, Noctis", Looscid.LC_AI_CATS || []], ["Settings, Earcons", LC_AUDIO_CATS]];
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
    .replace(/^Settings, Customizability/, "Settings, Customization").replace(/^Settings, Intelligence/, "Settings, Noctis")
    .replace(/^Settings, Customization, Theme and colors/, "Settings, Customization, Appearance").replace(/^Settings, Customization, Feeds and home/, "Settings, Customization, Feeds")
    // Nov 9 2026 (Carter approved item 10): Media is "Media and translation" again, so it doesn't read like Privacy & Security's Media and content.
    .replace(/^Settings, Customization, Media(?! and translation)/, "Settings, Customization, Media and translation")
    .replace(/^Settings, Accessibility, Motion and seizure/, "Settings, Accessibility, Motion").replace(/^Settings, Accessibility, Motor and switch/, "Settings, Accessibility, Motor")
    .replace(/^Settings, Accessibility, Commandbar/, "Settings, General, Commandbar").replace(/^Settings, Keyboard shortcuts/, "Settings, General, Keyboard")
    .replace(/^Settings, Settings backup/, "Settings, LooscidID, Your data").replace(/^Settings, Looscid Labs/, "Settings, General, Labs")
    .replace(/^Settings, Tab Bar/, "Settings, Customization, Tab Bar").replace(/^Settings, Profile Tabs/, "Settings, Customization, Profile Tabs")
    .replace(/^About Looscid/, "Settings, General, About").replace(/^Alerts tab, Messages/, "Settings, Chats").replace(/^Alerts tab, Alerts settings/, "Settings, Alerts").replace(/^Alerts tab$/, "Settings")
    // Nov 8 2026 (Carter): Cherry's settings moved into Customization, and Chats' one setting lives in Privacy & Security.
    .replace(/^Settings, (Cherry|Noctis)/, "Settings, Customization, Noctis").replace(/^Settings, Chats/, "Settings, Privacy & Security, Chats");
  return s;
}
Looscid.lcIosWhere = lcIosWhere;
function lcFindSettings(q) {
  const words = lcNorm(q).split(" ").filter(Boolean); if (!words.length) return [];
  const scored = [];
  const has = function (hay, w) { if (hay.indexOf(w) >= 0) return true; const s = LC_SET_SYN[w]; return !!(s && hay.indexOf(s) >= 0); };
  lcSettingIndex().forEach(function (e) {
    const lab = lcNorm(e.l), kw = lcNorm(e.w || ""), wh = lcNorm(lcWhereShort(e.where));
    const hay = lab + " " + kw + " " + wh;
    if (!words.every(function (w) { return has(hay, w); })) return;
    // Ranking, like iOS: the name starts with the word, then the name has it, then a keyword, then only the path.
    const w0 = words[0], s0 = LC_SET_SYN[w0];
    const rk = (lab.indexOf(w0) === 0 || (s0 && lab.indexOf(s0) === 0)) ? 0 : (has(lab, w0) ? 1 : has(kw, w0) ? 2 : 3);
    const s = (e.pri ? -2 : 0) + rk + (e.isPage ? 0 : 0.5);
    scored.push([s, e]);
  });
  scored.sort(function (a, b) { return a[0] - b[0]; });
  // The same setting listed twice with the same path is shown once.
  const seen = {};
  return scored.map(function (x) { return x[1]; }).filter(function (e) { const k = e.l + "|" + e.where + "|" + (e.focus || ""); if (seen[k]) return false; seen[k] = true; return true; });
}
function lcGoSetting(e, navigate) {
  if (e.run === "logout") { setTimeout(function () { lcOpenLogout(); }, 120); return; } // Round 7.38: asks first
  if (e.reset) { setTimeout(function () { lcOpenReset(e.reset); }, 120); return; }
  if (e.tab) { try { sessionStorage.setItem("looscid_sr_tab", e.tab); } catch (x) {} try { window.dispatchEvent(new CustomEvent("looscid:srtab", { detail: e.tab })); } catch (x) {} }
  // Round 7.37 (#176): Privacy and Sense open on their own list of rows unless a result points inside one of their pages.
  else if (e.page === "settings_a11y_sr") { try { sessionStorage.removeItem("looscid_sr_tab"); } catch (x) {} }
  if (e.page === "settings_privacy" && !e.priv) { try { sessionStorage.setItem("looscid_priv_open", "none"); } catch (x) {} try { window.dispatchEvent(new CustomEvent("looscid:privopen", { detail: "" })); } catch (x) {} }
  if (e.privTab) { try { sessionStorage.setItem("looscid_priv_tab", e.privTab); } catch (x) {} try { window.dispatchEvent(new CustomEvent("looscid:privtab", { detail: e.privTab })); } catch (x) {} }
  if (e.priv) { try { sessionStorage.setItem("looscid_priv_open", e.priv); } catch (x) {} try { window.dispatchEvent(new CustomEvent("looscid:privopen", { detail: e.priv })); } catch (x) {} }
  navigate(e.page, e.data || null);
  if (!e.focus) return;
  let tries = 0;
  const t = setInterval(function () {
    tries++;
    let el = document.getElementById(e.focus);
    if (el && el.tagName === "FIELDSET") el = el.querySelector("input:checked") || el.querySelector("input,button");
    if (el && el.offsetParent !== null) {
      clearInterval(t);
      if (el.tagName === "H2" || el.tagName === "H3" || el.tagName === "H4") el.setAttribute("tabindex", "-1");
      try { el.scrollIntoView({ block: "center" }); } catch (x) {}
      el.focus();
    } else if (tries > 30) clearInterval(t);
  }, 60);
}
/* Round 7.37 (#175, like iOS Settings search): the field is "Search". Each result shows its short name with its path under it
   (the path skips "Settings", like iOS), and the two are read apart: "Text size, Accessibility, Vision" (they ran together,
   "...on my profileSettings, Privacy..."). Up to 25 results, then "Show all (N)". What you typed is still there when you
   come Back. Typing announces the count through #looscid-live only. Escape clears the field. */
function lcWhereShort(w) { return String(w || "").replace(/^Settings(, |$)/, ""); }
Looscid.lcWhereShort = lcWhereShort;
function LcSettingFind({ navigate, onClose, q: qIn, setQ: setQIn }) {
  const [q0, setQ0] = useState("");
  const q = qIn != null ? qIn : q0, setQ = setQIn || setQ0;
  const [all, setAll] = useState(false);
  const res = q.trim() ? lcFindSettings(q) : [];
  const shown = all ? res : res.slice(0, 25);
  return lh('div', { className: "lc-setfind", role: "search", "aria-label": "Settings" },
    // Oct 31 2026 (Carter, 11:33 PM): the Search field sits at the top, iOS 27 style: a rounded field with a magnifier.
    // Its name is "Search settings"; typing filters live and says the count politely (lcAnnounceCount).
    lh('label', { htmlFor: "lc-setfind-q", className: "lmenu-label lc-ios-searchl sr-only" }, "Search settings"),
    lh('div', { className: "lc-i27-sbox" }, lh(LcI27Glyph, { g: "search", size: 17, cls: "lc-i27-sgl" }),
    lh('input', { id: "lc-setfind-q", type: "search", className: "lc-input lc-ios-search", value: q, placeholder: "Search", enterKeyHint: "search", autoComplete: "off", autoCorrect: "off", autoCapitalize: "off", spellCheck: false,
      onChange: function (e) { const v = e.target.value; setQ(v); setAll(false); lcAnnounceCount(v, lcFindSettings(v).length, "setting found", "settings found"); },
      onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); if (res.length) { if (onClose) onClose(); lcGoSetting(res[0], navigate); } } else if (e.key === "ArrowDown" && res.length) { e.preventDefault(); const b = document.querySelector(".lc-setfind-res button"); if (b) b.focus(); } else if (e.key === "Escape" && q) { e.preventDefault(); e.stopPropagation(); setQ(""); } } })),
    q.trim() && !res.length ? lh('p', { className: "lc-desc" }, "No settings match \u201c" + q.trim() + "\u201d.") : null,
    res.length ? lh('ul', { className: "lc-setfind-res lc-ios-list", role: "list", "aria-label": "Results (" + res.length + ")" }, shown.map(function (e, i) {
      const path = lcWhereShort(e.where);
      // The name is the setting then its path, joined with commas, so VoiceOver reads "Text size, Accessibility, Vision".
      return lh('li', { key: e.l + "|" + (e.where || "") + "|" + i }, lh('button', { type: "button", className: "lc-ios-res", "aria-label": lcNameJoin(e.l, path), onClick: function () { if (onClose) onClose(); lcGoSetting(e, navigate); } },
        lh('span', { className: "lc-ios-res-t", "aria-hidden": "true" }, lh('span', { className: "lc-ios-res-n" }, e.l), path ? lh('small', null, path) : null)));
    })) : null,
    res.length > shown.length ? lh('button', { type: "button", id: "lc-setfind-all", className: "btn bgb lc-btn", onClick: function () { setAll(true); setTimeout(function () { const b = document.querySelectorAll(".lc-setfind-res button")[25]; if (b) b.focus(); }, 0); } }, "Show all (" + res.length + ")") : null);
}
const TERMS_CONTENT = `<p><strong>Last updated: October 26, 2026</strong></p>
<p>The deal for using Looscid, in plain English. I'm not a lawyer, so this isn't legal advice.</p>
<h2>Who I am</h2>
<p>Looscid is my side project, not a company. I'm 2three1y, a blind developer. No investors, no ads, no paid plans.</p>
<h2>Using Looscid</h2>
<ul>
<li>You don't need a phone number or an email address. Your LooscidID is made right on your own device.</li>
<li>You're responsible for the Dreams you share. Follow the <a href="#" data-policy-link="guidelines">Community rules</a>.</li>
<li>Don't use Looscid to break the law, to harass people, or to attack or overload the app or the networks it connects to.</li>
</ul>
<h2>Your stuff</h2>
<ul>
<li>What you write is yours. When you Dream through a network you linked, like Mastodon, Bluesky or Nostr, that network's own rules apply there too.</li>
<li>Your profile, settings and drafts are saved on your device. You can export or delete them any time in Settings.</li>
</ul>
<h2>My accessibility promises</h2>
<ul>
<li>Every feature is built to work with screen readers, like VoiceOver, TalkBack and NVDA, and with braille displays.</li>
<li>Flash safety is on by default, and nothing in Looscid flashes more than three times a second.</li>
<li>If something doesn't work with your screen reader or braille display, that's a bug. Tell me in Send Feedback.</li>
</ul>
<h2>Open source</h2>
<p>All of Looscid's code is public on <a href="https://github.com/Looscid/Looscid" target="_blank" rel="noopener noreferrer">GitHub</a> under the <a href="https://looscid.github.io/Looscid/help/dev/license/">GNU AGPL-3.0</a> license. Anyone can use it, companies too, as long as their version stays open source.</p>
<h2>No guarantees</h2>
<p>Looscid is a preview built by one person, and it's offered as it is. Features can change, break or go away, and I can't promise it will always be available.</p>
<h2>Changes</h2>
<p>If these terms change, the date at the top changes too, and I'll mention it in About Looscid.</p>
<h2>Questions?</h2>
<p>Use Send Feedback in the menu, or find me on <a href="https://x.com/Looscid" target="_blank" rel="noopener noreferrer">X as @Looscid</a>.</p>`;
Looscid.TERMS_CONTENT = TERMS_CONTENT;
const PRIVACY_CONTENT = `<p><strong>Last updated: November 9, 2026</strong></p>
<p>The short version: your cooked Dreams are stored on Rem, Looscid's own server, and they're public. Your drafts stay on your device. I don't sell your data, I don't track you, and there are no ads.</p>
<h2>What Looscid saves, and where</h2>
<ul>
<li>Cooked Dreams and replies set to Everyone are stored on Rem, Looscid's own server. They're public: anyone can read them, and they show up in the feed. Each one is signed with your LooscidID key, so nobody can fake yours.</li>
<li>Dreams you made before Rem existed, or back when Looscid had a Local mode, go on Rem too, the next time you open Looscid. Only the ones set to Everyone. Looscid tells you when that happens.</li>
<li>Dreams set to Followers only, My Circles or Only this device stay on this device. Sharing is up to each Dream, and changing it on one never changes the others.</li>
<li>Uncooked Dreams (drafts) stay on this device only. They never go to Rem or anywhere else.</li>
<li>Your likes, ReDreams, pins, mutes, Not interested and the threads you follow sync through Rem with your key, so they're the same on all your devices. Only like and ReDream counts are public. Not interested is private: only you ever see it.</li>
<li>Rem also keeps your public key and when it first saw it. It never gets your secret key, an email or a phone number.</li>
<li>Your profile, settings and Soundpacks are saved on this device, in your browser's storage (the keys start with <code>looscid_</code>). This device keeps its own copy of your Dreams and replies too. They're not in Settings backup; the Backup file has them.</li>
<li>Your chats with Cherry (Your History, and which ones you pinned) stay on this device only. They are in Settings backup, so a backup file can bring them to another device.</li>
<li>There's no sign-up server. Your LooscidID is made on your device.</li>
<li>You never need a phone number or an email address, and Looscid never uses them to find you or suggest you to other people.</li>
</ul>
<h2>When Looscid talks to the internet</h2>
<ul>
<li>Rem: when you Dream to Everyone, your device sends the signed Dream to Rem (rem.thebntlovver.workers.dev, which runs on Cloudflare). Looscid also asks Rem for the feed and for your own Dreams, and keeps your lists in sync there.</li>
<li>Older Dreams that went to Nostr before Rem existed are read back from your Nostr relays once, so they can be copied to Rem exactly as they were signed.</li>
<li>Deleting a Dream deletes it on Rem too. Delete my Rem data, on the Rem screen, deletes everything Rem has for your key, and Looscid won't put those Dreams back.</li>
<li>Linking a login method (Nostr, Mastodon and the fediverse, Bluesky, Funkwhale or Hubzilla): Looscid talks straight to that network from your device. Your server might have your email; Looscid never asks for it.</li>
<li>Dreams on Nostr: only if you turn on Also share my Dreams to Nostr in Bridges, a Dream set to Everyone goes to the Nostr relays in your list too, and it's public there. Copies on Nostr can't be fully deleted.</li>
<li>Your secret key never leaves this device, and it's never in Settings backup.</li>
<li>With Audience "Only this device", nothing is sent. Without a LooscidID key, your Dreams wait on this device and go on Rem once you make one.</li>
<li>A reply set to Everyone goes on Rem, threaded under the Dream it answers. Followers only, My Circles and Only this device never leave your device.</li>
<li>Link previews in Dreams are made on your device from the link alone. Looscid never fetches the linked page. A YouTube, Vimeo or Spotify player loads from that site only when you press Play.</li>
<li>A website on a profile shows a preview card: Rem reads that page's title and description for it, so your device doesn't visit the site.</li>
<li>Music and the apps load only when you open them.</li>
<li>Cherry is off until you turn it on. Its on-device model downloads only after you say yes, and after that it runs on your device, offline.</li>
<li>When you link a Bluesky or fediverse handle in Keys and IDs, Looscid looks it up once on that network to check it exists. A Nostr public key is checked on your device.</li>
<li>All the code Looscid runs comes from this site, never from a code CDN. Only the fonts load from Google Fonts.</li>
</ul>
<h2>Cherry and AI</h2>
<p>Cherry works on your device. Nothing you write goes to an outside AI service. Translation uses your browser's own on-device translator, when it has one.</p>
<h2>No ads, no tracking, no selling</h2>
<p>No ads, no ad trackers, and I never sell or share your data. Looscid sends no crash reports or usage data, so it doesn't ask you about them either.</p>
<h2>Your choices</h2>
<ul>
<li>Export or import all your settings in Settings, LooscidID, Your data.</li>
<li>Delete everything Looscid saved on this device in Settings, LooscidID, Data.</li>
<li>Remove a linked login method, key or handle any time in Settings, LooscidID, Keys and IDs.</li>
<li>Download or delete everything Rem has for you on the Rem screen, in LooscidID.</li>
</ul>
<h2>Accessibility</h2>
<p>Looscid is built for screen readers and braille displays, with captions for sounds, Flash safety on by default, and a hard limit of three flashes a second.</p>`;
Looscid.PRIVACY_CONTENT = PRIVACY_CONTENT;
const GUIDELINES_CONTENT = `<p><strong>Last updated: October 10, 2026</strong></p>
<p>Looscid is for everyone. These rules keep it that way.</p>
<h2>Be respectful</h2>
<ul>
<li>Treat people the way you want to be treated. Disagree with ideas, not with people.</li>
<li>No harassment, threats, hate speech or bullying, and no sharing someone's private information.</li>
</ul>
<h2>Keep it accessible</h2>
<ul>
<li>Add alt text to images and describe videos, so people using a screen reader know what's in them.</li>
<li>Never share flashing or strobing content without a clear warning first. Use a content warning.</li>
<li>Write hashtags in camel case, like #LooscidRocks, so screen readers read them clearly.</li>
</ul>
<h2>Be honest</h2>
<ul>
<li>Don't pretend to be someone else, and don't spam.</li>
<li>Label content made with AI. Cherry adds its own label when it helps you write.</li>
</ul>
<h2>Stay legal</h2>
<p>Don't share anything illegal, including content that exploits children.</p>
<h2>Humor is welcome</h2>
<p>Looscid likes a good joke. Keep it kind.</p>`;
Looscid.GUIDELINES_CONTENT = GUIDELINES_CONTENT;
const CHILD_SAFETY_CONTENT = `<p><strong>Last updated: November 8, 2026</strong></p>
<p>Looscid has zero tolerance for child sexual abuse material (CSAM) and for anything that sexualizes, grooms or endangers a child.</p>
<h2>Where reports go</h2>
<ul>
<li>Child Safety reports go straight to Looscid moderators. A report made inside a Circle goes to Looscid too, never only to that Circle's mods.</li>
<li>Child sexual abuse material is removed and reported to NCMEC's CyberTipline, the US national reporting center.</li>
<li>Any LooscidID that shares it is banned.</li>
</ul>
<h2>How to report</h2>
<ul>
<li>Report it in Reports: press Report on the Dream or profile, or open Profile, More, Reports, and pick Child safety. It goes straight to Looscid moderators.</li>
<li>You can also report child sexual abuse material directly to <a href="https://report.cybertip.org/" target="_blank" rel="noopener noreferrer">NCMEC's CyberTipline</a>.</li>
<li>If a child is in immediate danger, contact your local emergency services first.</li>
</ul>
<p>Read the <a href="#" data-policy-link="guidelines">Community rules</a> too.</p>`;
Looscid.CHILD_SAFETY_CONTENT = CHILD_SAFETY_CONTENT;

/* Part 33 (#68, launch-critical; 2three1y Oct 12: "the footer is gone"): the site footer. A real footer landmark
   (contentinfo) with a "Footer" heading and one h3 per group: Social, Legal, About (was Values), Download. It is never fixed or
   floating: LcFooterHost moves it to the end of the page's own scrolling area, so it only shows once you reach the
   end and never covers content. Pages without a scrolling .pg (full-screen tools) have no footer.
   The old app never had a site footer on preview. Nov 8 2026 (Carter: "local first is a good idea for data backups, but a
   bad idea for syncing and finding things ... that should be erased"): the tagline line under the logo is gone. */
/* Round 11 fixes (QA round 10): forget which footer page was opened, and from where (its link, its Replies, a second hop),
   once you leave that page some other way than its own Back or another footer link (the tab bar, More, Commandbar...). */
function lcFooterForget() { Looscid.lcFooterFrom = null; Looscid.lcFooterLink = null; Looscid.lcFooterCv = null; Looscid.lcFooterHop = null; }
Looscid.lcFooterForget = lcFooterForget;
function LcSiteFooter({ navigate, cur }) {
  /* Nov 8 2026 (Carter: "the footer on the Help Center and component library pages becomes the one footer on every page"):
     the groups and links come from js/sitefooter.js, the one source the website pages are built from too (Get help, Project,
     Looscid, Legal, Say hi, then the bottom line with the license and the build). Links to Looscid pages open them right here
     (same as before: Back comes back to the link); links to other sites open a new tab and say where in a title hint, with
     plain link text (no aria-label). The heading is still "Footer" with one h3 per group. If the list is missing, no footer. */
  const F = Looscid.LC_FOOTER; if (!F || !F.groups) return null;
  const go = function (page, text, href, key) { return lh('li', { key: key }, lh('a', { href: (Looscid.lcPathFor ? Looscid.lcPathFor(page) : href) || href, className: "lc-link",
    onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault();
      // Round 10 fixes: a footer page opened from another footer page keeps where the first one came from (its Replies too).
      const hop = !Looscid.LC_CV_NOW && !!cur && Looscid.lcFooterFrom === cur;
      Looscid.lcFooterCv = Looscid.LC_CV_NOW || (hop ? Looscid.lcFooterCv : null); Looscid.lcFooterHop = hop ? cur : null;
      Looscid.lcFooterFrom = page; Looscid.lcFooterLink = text; navigate(page); } }, text)); };
  const item = function (x, i) { const l = F.link(x), t = String(l.t).replace(/&amp;/g, "&"), key = l.href + i;
    if (l.ext) return lh('li', { key: key }, lh('a', { href: l.href, target: "_blank", rel: "noopener noreferrer", className: "lc-link", title: "Go to " + l.ext }, t));
    if (l.page) return go(l.page, t, l.href, key);
    return lh('li', { key: key }, lh('a', { href: l.href, className: "lc-link" }, t)); };
  const [footerOpen, setFooterOpen] = useState({});
  const grp = function (g) {
    const id = "lc-foot-" + g.id, panel = id + "-panel", expanded = !!footerOpen[g.id];
    return lh("section", { key: g.id, className: "lc-foot-grp", "aria-labelledby": id },
      lh("button", { type: "button", "aria-expanded": expanded, "aria-controls": panel, onClick: function (e) { const next = e.currentTarget.getAttribute("aria-expanded") !== "true"; e.currentTarget.setAttribute("aria-expanded", String(next)); setFooterOpen(function (prev) { return Object.assign({}, prev, { [g.id]: next }); }); } }, g.t),
      lh("div", { id: panel, role: "region", "aria-labelledby": id, hidden: !expanded },
        lh("h3", { id: id, className: "lc-foot-h" }, g.t), lh("p", null, g.d), lh("ul", { className: "lc-foot-list", role: "list" }, g.links.map(item))));
  };
  const build = "Looscid " + LOOSCID_VERSION + (Looscid.LOOSCID_BUILD ? " (" + Looscid.LOOSCID_BUILD + ")" : "");
  return lh('footer', { className: "lc-footer", role: "contentinfo", "aria-labelledby": "lc-foot-title" },
    lh('h2', { id: "lc-foot-title", className: "lc-foot-title" }, "Footer"),
    lh('p', null, "I'm Carter. I build Looscid, an open, local-first home for Dreams."),
    lh('p', { className: "lc-foot-brand" }, lh(LcLogo, { size: 28, alt: LC_LOGO_ALT }), lh('span', { className: "lc-foot-name", "aria-hidden": "true" }, "Looscid")),
    lh('div', { className: "lc-foot-grps" }, F.groups.map(grp)),
    // Round 7.41 (Carter: "not corpo shit"): one kid and Tab make this, and the footer says so.
    lh('p', { className: "lc-foot-credit" }, F.copyLine(String(LOOSCID_VERSION).split(".")[0]), lh('span', { "aria-hidden": "true" }, " \u00b7 "), "Open source under the ",
      lh('a', { href: F.LICENSE.href, className: "lc-link" }, F.LICENSE.t), lh('span', { "aria-hidden": "true" }, " \u00b7 "), build, lh('span', { "aria-hidden": "true" }, "")),
    lh('p', { className: "lc-foot-credit" }, F.MADE_BY, " ", lh('a', { href: "https://2three1y.github.io/", className: "lc-link" }, "2three1y")));
}
/* 2three1y (Oct 12, 5:33 PM): "The footer is on every page at the bottom like GitHub", but in reading and swipe order the
   tab bar (ending with More) comes BEFORE the footer, and the footer is the very last thing. So the end of every scrolling
   page is one box: the page's own content, then the tab bar (and the Undo bar while it shows), then the footer. The tab bar
   still sits at the bottom of the screen (absolute to .app, which .pg is not, so it never scrolls), and the footer still
   only shows once you reach the end. Pages without a scrolling .pg (full-screen tools) get the box at the end of the app,
   with the tab bar and no footer. A watcher keeps the box last if a page adds something at its end later. */
/* Round 9 fixes (QA round 8): a footer link opened from inside a Dream's Replies came Back to the page behind them, and
   the thread was gone. An open Replies view remembers itself (LC_CV_NOW); the footer link keeps that, and its Back asks
   the page to open the same Replies again (LC_CV_REOPEN, taken once, within 2 s), focus on the footer link. */
function lcCvTake() {
  const r = Looscid.LC_CV_REOPEN; Looscid.LC_CV_REOPEN = null;
  if (!r || !r.dream || Date.now() - r.at > 2000) return null;
  Looscid.LC_CV_OPENER_NEXT = r.opener || null; return r.dream;
}
// Round 12: tells the browser history that a Replies view opened or closed (it has its own entry, so Back closes it).
function lcCvSignal() { try { window.dispatchEvent(new Event("looscid-cv")); } catch (e) {} }
function lcCvReopenLater(cv) { Looscid.LC_CV_REOPEN = cv && cv.dream ? { dream: cv.dream, opener: cv.opener, back: cv.back || null, at: Date.now() } : null; }
Looscid.lcCvTake = lcCvTake;
// Back to a page opened from the footer: focus the footer link that opened it (by its words), else the page's heading.
function lcFocusFooterLink(fl) {
  let tries = 0; const toLink = () => { const a = fl ? Array.from(document.querySelectorAll("footer.lc-footer a")).find(x => String(x.textContent || "").trim() === fl) : null;
    if (a) { a.focus(); setTimeout(() => { const ae = document.activeElement; if ((!ae || ae === document.body) && a.isConnected) a.focus(); }, 200); return; } if (fl && ++tries < 6) { setTimeout(toLink, 60); return; }
    const h = document.querySelector("#main-content h1"); if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus(); } };
  setTimeout(toLink, 60);
}
function LcFooterHost({ page, navigate, children }) {
  const boxRef = useRef(null);
  if (!boxRef.current && typeof document !== "undefined") { boxRef.current = document.createElement("div"); boxRef.current.className = "lc-footer-box"; boxRef.current.__lcKeep = true; }
  const [host, setHost] = useState(null);
  const [inPg, setInPg] = useState(false);
  const moRef = useRef(null);
  const placeRef = useRef(null);
  placeRef.current = function () {
    const box = boxRef.current, main = document.getElementById("main-content");
    const pg = document.querySelector("#main-content > .pg");
    const target = pg || (main && main.parentNode);
    if (!target) return;
    // Keep the box last. While focus is inside it (on a tab), whatever landed after it moves up instead, so focus never drops.
    const keepLast = function () {
      if (box.parentNode !== target || target.lastChild === box) return;
      const a = document.activeElement;
      if (a && box.contains(a)) { while (box.nextSibling) target.insertBefore(box.nextSibling, box); } else target.appendChild(box);
    };
    if (box.parentNode !== target) target.appendChild(box); else keepLast();
    if (!moRef.current || moRef.current.t !== target) {
      if (moRef.current) moRef.current.o.disconnect();
      const o = new MutationObserver(keepLast);
      o.observe(target, { childList: true }); moRef.current = { o: o, t: target };
    }
    if (!host) setHost(box);
    if (inPg !== !!pg) setInPg(!!pg);
  };
  React.useLayoutEffect(function () { placeRef.current(); });
  /* Round 8 fixes (QA round 7): a Dream's Replies (opened from Home or a profile) replaces the page's scrolling area
     without the page itself changing, so the box went away with the old area, and Back left the page with no tab bar and
     no footer until another page opened. Whenever the page's own area is swapped, the box moves to the new one at once. */
  React.useEffect(function () {
    const main = document.getElementById("main-content");
    const o = main ? new MutationObserver(function () { if (placeRef.current) placeRef.current(); }) : null;
    if (o) o.observe(main, { childList: true });
    return function () { if (o) o.disconnect(); if (moRef.current) moRef.current.o.disconnect(); };
  }, []);
  return host ? ReactDOM.createPortal(lh(React.Fragment, null,
    lh('div', { className: "lc-end-chrome" }, children),
    inPg ? lh(LcSiteFooter, { navigate: navigate, cur: page }) : null), host) : null;
}
Object.assign(Looscid, { LcSiteFooter, LcFooterHost });
/* --- APP --------------------------------- */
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
   replace this local profile with a key-based identity.
   ------------------------------------------------------------------------- */
const LOCAL_PROFILE_KEY = "looscid_local_profile";
Looscid.LOCAL_PROFILE_KEY = LOCAL_PROFILE_KEY;
// Sanitize input — strip dangerous characters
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
// Is this field using your own limit? (Custom character limits on, and this field's switch on.)
function lcLimitCustom(id) { const c = lcCharLimits(); return !!(c.on && c.fields[id] && c.fields[id].on); }
// The limit for a field: a number, or null for no limit.
function lcLimit(id) {
  const f = LC_CHAR_FIELDS.find(function (x) { return x.id === id; }); if (!f) return null;
  let n = f.def;
  if (lcLimitCustom(id)) { const m = lcCharLimits().fields[id].max; n = m == null || m === "" ? null : Math.max(1, Math.floor(+m) || 1); }
  if (f.hard && (n == null || n > f.hard)) n = f.hard;
  return n;
}
function lcMax(id) { const n = lcLimit(id); return n == null ? undefined : n; }
function lcCap(s, id) { s = String(s == null ? "" : s); const n = lcLimit(id); return n == null ? s : s.slice(0, n); }
Object.assign(Looscid, { LC_CHAR_LIMITS_KEY, LC_CHAR_FIELDS, lcCharLimits, lcCharLimitsSave, lcLimitCustom, lcLimit, lcMax, lcCap });
function sanitizeInput(str) {
  if (typeof str !== "string") return str;
  return str.replace(/[<>]/g, "").trim();
}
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
  const had = !!getLocalProfile(), p = ensureLocalProfile();
  if (Looscid.LC_SET_AUTH_USER) Looscid.LC_SET_AUTH_USER(p);
  try { window.dispatchEvent(new Event("looscid:identity")); } catch (e) {}
  if (!had && !quiet) announce("Your LooscidID is ready: " + p.displayName + ", " + p.handle + ". You can change your name in Settings, LooscidID.");
  return p;
}
Looscid.lcCreateLooscidID = lcCreateLooscidID;
/* --- ANALYTICS (anonymous, optional crash reporting) --------------------- */
const ANALYTICS_KEY = "looscid_analytics_consent";
Looscid.ANALYTICS_KEY = ANALYTICS_KEY;
function getAnalyticsConsent() { try { return localStorage.getItem(ANALYTICS_KEY); } catch (e2) { return null; } }
function setAnalyticsConsent(v) { try { localStorage.setItem(ANALYTICS_KEY, v); } catch (e3) {} }
function AnalyticsBanner({ onDone }) {
  return (
    React.createElement('div', { className: "analytics-banner", role: "dialog", "aria-modal": "true", 'aria-label': "Analytics consent" ,}
      , React.createElement('div', null
        , React.createElement('div', { style: {fontWeight:700,fontSize:15,marginBottom:6},}, "Help improve Looscid" )
        , React.createElement('div', { style: {fontSize:13,color:"var(--tx2)",marginBottom:16,lineHeight:1.6},}, "Can we collect "
             , React.createElement('strong', null, "anonymous crash reports"), "? No Dreams, no messages — only error types and which screen crashed."
        )
        , React.createElement('div', { style: {display:"flex",gap:10,marginBottom:10},}
          , React.createElement('button', { className:"btn bgb", style:{flex:1,padding:12,fontSize:14},
            onClick: ()=>{setAnalyticsConsent("no");onDone();},}, "No thanks" )
          , React.createElement('button', { className:"btn bp", style:{flex:1,padding:12,fontSize:14},
            onClick: ()=>{setAnalyticsConsent("yes");onDone();},}, "Yes, help improve" )
        )
        , React.createElement('div', { style: {fontSize:11,color:"var(--tx3)",textAlign:"center"},}, "Completely anonymous. No ads. Change anytime in Settings." )
      )
    )
  );
}
/* --- WELCOME SCREEN (first login) ---------------------------------------- */
const WELCOME_KEY = "looscid_welcome_seen";
Looscid.WELCOME_KEY = WELCOME_KEY;
function getWelcomeSeen() { try { return localStorage.getItem(WELCOME_KEY)==="true"; } catch (e) { return false; } }
function setWelcomeSeen() { try { localStorage.setItem(WELCOME_KEY,"true"); } catch (e) {} }
/* ==========================================================================
   Looscid - FEATURE PACK 2
   Features: Multi-AI, @Cherry tagging, grammar/spelling, symbol picker,
   inline calculations, auto-linking, AI attribution, habit prediction,
   learning system, source citations, accessibility enhancements
   ========================================================================== */

/* --- MULTI-AI CONFIG ------------------------------------------------------ */
const AI_PROVIDERS = [
  {id:"cherry",   name:"Noctis",   icon:"Cherry", desc:"Looscid's own AI — best for Dreams", default:true},
  {id:"claude",   name:"Claude",   icon:"🟠", desc:"Deep reasoning and writing"},
  {id:"chatgpt",  name:"ChatGPT",  icon:"🟢", desc:"Creative and conversational"},
  {id:"gemini",   name:"Gemini",   icon:"🔵", desc:"Search and real-time info"},
];
Looscid.AI_PROVIDERS = AI_PROVIDERS;
const AI_PREFS_KEY = "looscid_ai_prefs";
Looscid.AI_PREFS_KEY = AI_PREFS_KEY;
function getAIPrefs() { try { return JSON.parse(localStorage.getItem(AI_PREFS_KEY)||"{}"); } catch (e16) { return {}; } }
function setAIPrefs(p) { try { localStorage.setItem(AI_PREFS_KEY, JSON.stringify(p)); } catch (e17) {} }
function getActiveAI() { const p=getAIPrefs(); return p.active||"cherry"; }
/* --- HABIT & LEARNING ENGINE ---------------------------------------------- */
const HABITS_KEY = "looscid_habits";
Looscid.HABITS_KEY = HABITS_KEY;
function getHabits() { try { return JSON.parse(localStorage.getItem(HABITS_KEY)||"{}"); } catch (e18) { return {}; } }
function recordHabit(action, meta) {
  try {
    const h = getHabits();
    const key = action;
    if (!h[key]) h[key] = {count:0, times:[], meta:[]};
    h[key].count++;
    h[key].times.push(Date.now());
    if (meta) h[key].meta.push(meta);
    if (h[key].times.length > 50) h[key].times = h[key].times.slice(-50);
    if (h[key].meta.length > 20) h[key].meta = h[key].meta.slice(-20);
    localStorage.setItem(HABITS_KEY, JSON.stringify(h));
  } catch (e19) {}
}
function getPredictions() {
  const h = getHabits();
  const now = new Date();
  const hour = now.getHours();
  const preds = [];
  if (h.postDream && h.postDream.count >= 3) {
    const recentTimes = h.postDream.times.slice(-10).map(t => new Date(t).getHours());
    const avgHour = Math.round(recentTimes.reduce((a,b)=>a+b,0)/recentTimes.length);
    if (Math.abs(hour - avgHour) <= 2) preds.push("It looks like this is your usual Dream time Ready to share something?");
  }
  if (h.openCherry && h.openCherry.count >= 5) preds.push("Noctis is here whenever you need a thought partner");
  if (h.likeDream && h.likeDream.count >= 10) preds.push("You've been active today! Noctis noticed you love Dreams about " + (h.likeDream.meta.slice(-3).join(", ")||"consciousness") + ".");
  return preds;
}
/* --- SMART SPELLING & GRAMMAR -------------------------------------------- */
const COMMON_TYPOS = {
  "teh":"the","adn":"and","recieve":"receive","occured":"occurred",
  "seperately":"separately","definately":"definitely","existance":"existence",
  "relevent":"relevant","occurance":"occurrence","wierd":"weird",
  "freind":"friend","beleive":"believe","acheive":"achieve","accross":"across",
  "begining":"beginning","calender":"calendar","comming":"coming",
  "daed":"dead","dreamm":"dream","dreamms":"dreams",
};
Looscid.COMMON_TYPOS = COMMON_TYPOS;
function spellCheck(text) {
  const words = text.split(/(\s+|[.,!?])/);
  const fixes = [];
  words.forEach((word, i) => {
    const clean = word.toLowerCase().replace(/[^a-z]/g,"");
    if (COMMON_TYPOS[clean]) {
      fixes.push({word, suggestion: COMMON_TYPOS[clean], index: i});
    }
  });
  return fixes;
}
function applySpellFix(text, original, replacement) {
  const re = new RegExp('\\b' + original + '\\b', 'gi');
  return text.replace(re, replacement);
}
/* --- AUTO-LINK DETECTOR --------------------------------------------------- */
function detectAutoLinks(text) {
  const links = [];
  // "Listen to: Song, Artist"
  const listenMatch = text.match(/listen to:\s*([^,\n]+?)(?:,\s*([^\n]+))?(?:\s+on\s+(\w+))?/i);
  if (listenMatch) links.push({type:"music", title:listenMatch[1].trim(), artist:listenMatch[2]?listenMatch[2].trim():undefined, platform:listenMatch[3]||"Spotify"});
  // "Watch: video description"
  const watchMatch = text.match(/watch:\s*([^\n]+)/i);
  if (watchMatch) links.push({type:"video", title:watchMatch[1].trim(), platform:"YouTube"});
  // "Download: app name"
  const dlMatch = text.match(/download:\s*([^\n]+)/i);
  if (dlMatch) links.push({type:"app", title:dlMatch[1].trim()});
  // "@Cherry mention"
  const cherryMatch = text.match(/@cherry\s+(.+)/i);
  if (cherryMatch) links.push({type:"cherry", query:cherryMatch[1].trim()});
  return links;
}
/* --- AI ATTRIBUTION ------------------------------------------------------- */
const ATTRIB_KEY = "looscid_cherry_attrib";
Looscid.ATTRIB_KEY = ATTRIB_KEY;
function getAttribPref() { try { return localStorage.getItem(ATTRIB_KEY)||"visible"; } catch (e25) { return "visible"; } }
/* --- HABIT INSIGHT CARD --------------------------------------------------- */
function HabitInsightCard({ onDismiss }) {
  const preds = getPredictions();
  if (!preds.length) return null;
  return React.createElement('div', {className:"insight-card"},
    React.createElement('div', {style:{display:"flex",alignItems:"flex-start",gap:10}},
      React.createElement('div', {style:{fontSize:22,flexShrink:0}}, "Noctis"),
      React.createElement('div', {style:{flex:1}},
        React.createElement('div', {style:{fontWeight:700,fontSize:13,marginBottom:4}}, "Noctis noticed"),
        React.createElement('div', {style:{fontSize:12,color:"var(--tx2)",lineHeight:1.55}}, preds[0])
      ),
      React.createElement('button', {style:{background:"none",border:"none",color:"var(--tx3)",cursor:"pointer",fontSize:16,padding:2}, onClick:onDismiss, 'aria-label':"Dismiss"}, "×")
    )
  );
}
/* --- ERROR BOUNDARY ------------------------------------------------------- */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  componentDidCatch(err, info) {
    this.setState({ error: err });
    console.error("Looscid Error:", err, info);
  }
  static getDerivedStateFromError(err) {
    return { error: err };
  }
  render() {
    if (this.state.error) {
      return React.createElement('div', {
        style: {padding:30,fontFamily:"monospace",background:"#1a0000",color:"#ff6b6b",
                minHeight:"100vh",wordBreak:"break-word",whiteSpace:"pre-wrap"}
      },
        React.createElement('div', {style:{fontSize:18,marginBottom:12}}, "Something went wrong"),
        React.createElement('div', {style:{background:"#2a0000",padding:16,borderRadius:8,
                                           marginBottom:12,fontSize:13}},
          this.state.error.message
        ),
        React.createElement('div', {style:{fontSize:11,color:"#ff9999"}},
          this.state.error.stack
        ),
        React.createElement('button', {
          style:{marginTop:16,padding:"10px 20px",background:"#ef4444",border:"none",
                 color:"#fff",borderRadius:8,cursor:"pointer",fontSize:14},
          onClick: () => window.location.reload()
        }, "Reload app")
      );
    }
    return this.props.children;
  }
}
Looscid.ErrorBoundary = ErrorBoundary;
/* Nov 8 2026 (Carter, 8:45 PM: Chats goes into Privacy & Security): opening Chats' settings opens Privacy & Security with
   focus on Who can message me (the same saved choice). Nov 9 2026: it sits right on Privacy & Security now, under Chats. */
function lcWhoMessagePrep() {
  Looscid.LC_SETTINGS_BACK = null; // Back goes up through Privacy & Security, like any of its pages
  try { sessionStorage.setItem("looscid_priv_open", "none"); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid:privopen", { detail: "" })); } catch (e) {}
  // The page puts focus on its heading when it opens, so this waits a moment and then moves it to the setting (twice, in
  // case the heading focus lands late).
  const find = function () { let el = document.getElementById("set-whoMessage"); if (el && el.tagName === "FIELDSET") el = el.querySelector("input:checked") || el.querySelector("input,button"); return el && el.offsetParent !== null ? el : null; };
  let tries = 0;
  setTimeout(function () {
    const t = setInterval(function () { tries++; const el = find();
      if (el) { clearInterval(t); try { el.scrollIntoView({ block: "center" }); } catch (x) {} el.focus();
        setTimeout(function () { const e2 = find(); if (e2 && document.activeElement !== e2) e2.focus(); }, 400); }
      else if (tries > 40) clearInterval(t); }, 60);
  }, 450);
}
Looscid.lcWhoMessagePrep = lcWhoMessagePrep;
/* --- MAIN MENU ------------------------------------------------------------ */
/* Part 40 (#69, 2three1y Oct 11 4:02 PM): real page addresses, like looscid.github.io/Looscid/Settings/Sense. Every page has
   one; matching ignores case (/settings/sense works too), and so do usernames (/@AvaTest). GitHub Pages has no server
   routing, so app/404.html sends any unknown address under /Looscid/ back to the app as ?p=<path>, and the app opens
   that page and puts the real address back. The site folder itself (/Looscid/) is case-sensitive on GitHub's side. */
const LC_ROUTES = [
  ["feed", ""], ["discover", "Discover"], ["alerts", "Inbox"], ["alerts", "Alerts"], ["groups", "Circles"], ["liked", "Liked"], ["lists", "Lists"], ["profile", "Profile"], ["drafts", "Drafts"],
  ["cherry", "Cherry"], ["more", "More"], ["settings", "Settings"],
  ["settings_account", "Settings/LooscidID"], ["settings_notifications", "Settings/Alerts"], ["settings_messages", "Settings/Chats"], ["settings_messages", "Settings/Messages"], ["settings_privacy", "Settings/Privacy-and-Security"], ["settings_privacy", "Settings/Privacy"],
  // Nov 8 2026 (Carter: "We have a security in 2 place and Privacy is in security like iOS"): Privacy and Security are one
  // screen now, Privacy & Security. /Settings/Privacy and /Settings/Security still open it. Its Security pages each have
  // their own address too (LC_SUB_ROUTES below says which LooscidID page each one opens), so help can link right to them.
  ["settings_privacy", "Settings/Security"], ["settings_privacy", "Settings/Privacy-Security"],
  // Nov 9 2026: Privacy & Security's own pages (LC_PRIV_ROUTES below says which page each opens).
  ["settings_privacy", "Settings/Privacy-and-Security/Permissions"], ["settings_privacy", "Settings/Privacy-and-Security/My-Profile"], ["settings_privacy", "Settings/Privacy-and-Security/Whats-On-My-Profile"],
  ["settings_privacy", "Settings/Privacy-and-Security/Circles-on-My-Profile"], ["settings_privacy", "Settings/Privacy-and-Security/Followed-Threads"], ["settings_privacy", "Settings/Privacy-and-Security/Chats"],
  ["settings_privacy", "Settings/Privacy-and-Security/Blocked-and-Muted"], ["settings_privacy", "Settings/Privacy-and-Security/What-Cherry-Can-See"], ["settings_privacy", "Settings/Privacy-and-Security/Cherry"],
  ["settings_privacy", "Settings/Privacy-and-Security/Media-and-Content"], ["settings_privacy", "Settings/Privacy-and-Security/Not-Interested"],
  // Nov 8 2026 (Carter: "Rem should get it's own settings section", then 8:47 PM: inside LooscidID): Rem's own screen, at
  // /More/Settings/LooscidID/Rem. The other addresses are where it was for a bit (/Settings/Rem) and names it went by (the
  // Looscid server, sync), so old links and guesses open it too.
  ["settings_rem", "Settings/LooscidID/Rem"], ["settings_rem", "Settings/Rem"], ["settings_rem", "Settings/Server"], ["settings_rem", "Settings/Looscid-Server"], ["settings_rem", "Settings/Sync"],
  ["settings_rem", "Settings/LooscidID/Server"], ["settings_rem", "Settings/Privacy-and-Security/Rem"],
  ["settings_account", "Settings/Privacy-and-Security/Keys"], ["settings_account", "Settings/Privacy-and-Security/Passcode"],
  ["settings_account", "Settings/Privacy-and-Security/Login-Methods"], ["settings_account", "Settings/Privacy-and-Security/Security-Checkup"],
  ["settings_account", "Settings/LooscidID/Data"], ["settings_account", "Settings/LooscidID/Bridges"], ["settings_account", "Settings/LooscidID/Connectionbase"],
  // Nov 8 2026 (Carter, 8:55 PM, the LooscidID cleanup): Connected apps joined Login methods (its old addresses open Login
  // methods), and Devices is hidden until it's real (its address opens Privacy & Security).
  ["settings_account", "Settings/LooscidID/Connected-Apps"], ["settings_privacy", "Settings/Privacy-and-Security/Devices"], ["settings_privacy", "Settings/LooscidID/Devices"],
  // Your data (Nov 9 2026, item 13: it was Download and back up, and the Data page joined it): one screen for what's stored,
  // every way to save it, and Delete local data. Download and back up, /Settings/Backup and the Backup file address open it.
  ["settings_backup", "Settings/LooscidID/Your-Data"], ["settings_backup", "Settings/LooscidID/Download-and-Back-Up"], ["settings_backup", "Settings/Privacy-and-Security/Backup-File"], ["settings_backup", "Settings/LooscidID/Backup-File"],
  ["settings_customizability", "Settings/Customization"], ["settings_customizability", "Settings/Customizability"],
  // Nov 8 2026 (Carter): Mode (Local or Rem) was a row in Customization. Nov 9 2026: Local mode is gone, so the old Mode
  // addresses open the Rem screen.
  ["settings_rem", "Settings/Mode"], ["settings_rem", "Settings/Customization/Mode"], ["settings_cz_order", "Settings/Customization/Settings-Order"], ["settings_tabs", "Settings/Customizability/Tabs"], ["settings_cz_theme", "Settings/Customizability/Theme"], ["settings_cz_feeds", "Settings/Customizability/Feeds"],
  ["settings_cz_menu", "Settings/Customizability/Menu"], ["settings_cz_posting", "Settings/Customizability/Dreaming"], ["settings_cz_media", "Settings/Customizability/Media"],
  ["settings_accessibility", "Settings/Accessibility"], ["settings_a11y_sr", "Settings/Sense"], ["settings_a11y_vision", "Settings/Accessibility/Vision"],
  ["settings_a11y_hearing", "Settings/Accessibility/Hearing"], ["settings_a11y_motion", "Settings/Accessibility/Motion"],
  // Nov 8 2026 (Carter: "One mode for motion"): Calm mode, Reduce Motion and Flash safety live on Motion, as Calm motion and
  // Block flashing and strobes. Addresses named after any of them open Motion.
  ["settings_a11y_motion", "Settings/Accessibility/Calm-Motion"], ["settings_a11y_motion", "Settings/Accessibility/Calm-Mode"], ["settings_a11y_motion", "Settings/Accessibility/Reduce-Motion"],
  ["settings_a11y_motion", "Settings/Accessibility/Flash-Safety"], ["settings_a11y_motion", "Settings/Accessibility/Motion-and-Seizure"], ["settings_a11y_motion", "Settings/Calm-Mode"], ["settings_a11y_motion", "Settings/Flash-Safety"], ["settings_a11y_motor", "Settings/Accessibility/Motor"],
  ["settings_a11y_terminal", "Settings/Accessibility/Commandbar"], ["settings_audio", "Settings/Earcons"], ["settings_audio_volume", "Settings/Earcons/Volume"],
  ["settings_audio_pack", "Settings/Earcons/Soundpacks"], ["settings_audio_events", "Settings/Earcons/Events"], ["settings_audio_haptics", "Settings/Earcons/Haptics"],
  // Nov 9 2026: Earcons, Alerts (the alert sounds), and Alerts' Inbox filters order on its own page.
  ["settings_audio_alerts", "Settings/Earcons/Alerts"], ["settings_alert_filters", "Settings/Alerts/Inbox-Filters"], ["settings_alert_filters", "Settings/Alerts/Customize-Alerts-Filters"],
  ["settings_apps", "Settings/Apps"], ["settings_keyboard", "Settings/Keyboard"], ["settings_tabbar", "Settings/Tab-Bar"], ["settings_profiletabs", "Settings/Profile-Tabs"], ["settings_backup", "Settings/Backup"], ["settings_intelligence", "Settings/Cherry"], ["settings_intelligence", "Settings/Intelligence"],
  ["settings_ai_cherry", "Settings/Intelligence/Cherry"], ["settings_ai_model", "Settings/Intelligence/Model"], ["settings_ai_cmd", "Settings/Intelligence/Commandbar"],
  ["settings_ai_memory", "Settings/Intelligence/Memory"], ["settings_ai_tools", "Settings/Intelligence/Tools"], ["settings_ai_audit", "Settings/Intelligence/What-Cherry-did"],
  ["settings_general", "Settings/General"], ["settings_updates", "Settings/General/Updates"], ["settings_labs", "Settings/Labs"], ["settings_about", "About"], ["terms", "Terms"], ["privacy", "Privacy"], ["guidelines", "Rules"], ["child_safety", "Child-Safety"],
  ["credits", "Credits"], ["legal", "Legal"], ["feedback", "Feedback"], ["settings_dev", "About/Dev"], ["helpcenter", "Help"], ["commands", "Commands"], ["music", "Music"], ["terminal", "Commandbar"],
  ["nexos_apps", "Apps"], ["hour_story", "Our-Story"],
  // Nov 8 2026 (Carter): the Report Center, every kind of report in one place (js/reportcenter.js). /Report/?dream=<id> and ?profile=<key> fill it in.
  ["report_center", "Report"],
  ["more_discover", "More/Discover"], ["more_apps", "More/Apps"], ["more_create", "More/Create"], ["more_alerts", "More/Alerts"], ["more_projects", "Projects"],
];
/* Nov 8 2026 (Carter approved in Dreamor Council: "/more/settings links"): Settings lives in the More tab, so every
   settings screen's real address is under More now, like /Looscid/More/Settings/General or /more/settings/general (case
   doesn't matter). These go first, so they're the address the app shows and shares. The old /Settings/... addresses stay
   in the list above, so old links and bookmarks still open the same screen, and the app then shows the new address. */
LC_ROUTES.unshift.apply(LC_ROUTES, LC_ROUTES.filter(function (x) { return /^Settings(\/|$)/.test(x[1]); }).map(function (x) { return [x[0], "More/" + x[1]]; }));
// Nov 9 2026 (Carter: /More/Settings/Help-Center was a 404): Help Center is a Settings row, so its Settings address opens it too.
// Pushed after the More/ list, so Help Center's own address (/Help) stays the one the app shows.
LC_ROUTES.push(["helpcenter", "More/Settings/Help-Center"], ["helpcenter", "Settings/Help-Center"]);
// Nov 8 2026: which LooscidID page each sub address opens (data for settings_account). The first match for a page's data
// is its address. "privsec" means Back goes to Privacy & Security.
const LC_SUB_ROUTES = [
  ["Settings/Privacy-and-Security/Passcode", { tab: "keys", focus: "nostr-lock-h", from: "privsec" }],
  ["Settings/Privacy-and-Security/Keys", { tab: "keys", from: "privsec" }],
  ["Settings/Privacy-and-Security/Login-Methods", { tab: "methods", from: "privsec" }],
  ["Settings/Privacy-and-Security/Security-Checkup", { tab: "security", from: "privsec" }],
  ["Settings/LooscidID/Data", { tab: "data" }],
  ["Settings/LooscidID/Bridges", { tab: "connectionbase" }], // Nov 8 2026: Bridges (it was Connectionbase), linked from the Rem screen
  ["Settings/LooscidID/Connectionbase", { tab: "connectionbase" }],
  ["Settings/LooscidID/Connected-Apps", { tab: "methods" }],
];
/* Nov 9 2026 (Carter, 9:36 PM): Privacy & Security's own pages. "" is the main screen (Chats sits right on it). The old
   Circles on my profile and Followed Threads pages open What's on my profile. */
const LC_PRIV_ROUTES = [
  ["Settings/Privacy-and-Security/Permissions", "perm"], ["Settings/Privacy-and-Security/My-Profile", "pprofile"], ["Settings/Privacy-and-Security/Whats-On-My-Profile", "pprofile"],
  ["Settings/Privacy-and-Security/Circles-on-My-Profile", "pprofile"], ["Settings/Privacy-and-Security/Followed-Threads", "pprofile"],
  ["Settings/Privacy-and-Security/Chats", ""], ["Settings/Privacy-and-Security/Blocked-and-Muted", "blocked"],
  ["Settings/Privacy-and-Security/What-Cherry-Can-See", "pcherry"], ["Settings/Privacy-and-Security/Cherry", "pcherry"], ["Settings/Privacy-and-Security/Media-and-Content", "pmedia"],
  ["Settings/Privacy-and-Security/Not-Interested", "notint"], // Nov 9 2026
];
Looscid.LC_PRIV_ROUTES = LC_PRIV_ROUTES;
function lcSubRouteFor(data) {
  if (!data || !data.tab) return null;
  const m = LC_SUB_ROUTES.filter(function (x) { return x[1].tab === data.tab && (x[1].focus ? data.focus === x[1].focus : true); })[0];
  return m ? m[0] : null;
}
const LOOSCID_BASE = (function () { try { if (window.LOOSCID_BASE) return window.LOOSCID_BASE; const p = location.pathname; return /^\/looscid(\/|$)/i.test(p) ? "/Looscid/" : ("/" + p.replace(/[^\/]*$/, "")).replace(/\\/g, "/").replace(/\/{2,}/g, "/"); } catch (e) { return "/"; } })();
function lcSlug(t) { return String(t || "").trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
// The address of a page (with its data, for profiles and projects), always under the app's own folder.
function lcPathFor(page, data) {
  let rel = null;
  if (page === "dp" && data && data.handle) rel = "@" + lcHandle(data.handle).replace(/^@/, "");
  else if (page === "project" && data && (data.id || data.name)) rel = "Projects/" + lcSlug(data.id || data.name);
  else if (page === "settings_account" && lcSubRouteFor(data)) rel = "More/" + lcSubRouteFor(data);
  else { const r = LC_ROUTES.filter(function (x) { return x[0] === page; })[0]; rel = r ? r[1] : null; }
  return rel === null ? null : LOOSCID_BASE + rel.split("/").map(function (s) { return encodeURIComponent(s).replace(/%40/g, "@"); }).join("/");
}
// The page for an address (the part after the app's folder). Case never matters. Unknown: null.
/* Nov 9 2026 (About Looscid rebuild): a link inside words made for the website (About Looscid, How Looscid handles
   accessibility) opens right here in the app when it can: a Help Center article opens in the Help Center, and a Looscid
   screen (like More/Settings/Accessibility/Vision/) opens that screen. Anything else works like a normal link. */
function lcSiteLinkOpen(e, navigate, openArticle) {
  const a = e && e.target && e.target.closest ? e.target.closest("a[href]") : null; if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return false;
  const m = /^(?:https:\/\/looscid\.github\.io)?\/Looscid\/(.*)$/i.exec(a.getAttribute("href") || ""); if (!m) return false;
  const rel = m[1].split("#")[0].split("?")[0].replace(/\/+$/, "");
  const hm = /^help\/([a-z0-9-]+)$/i.exec(rel);
  if (hm) {
    const D = Looscid.LC_HELP, id = hm[1].toLowerCase();
    if (!D || !(D.articles.some(function (x) { return x.id === id; }) || (D.moved && D.moved[id]))) return false;
    e.preventDefault();
    if (openArticle) openArticle(id); else { Looscid.LC_HELP_NEXT = { kind: "art", id: id }; (Looscid.LC_NAV || navigate)("helpcenter"); }
    return true;
  }
  const r = rel && lcRouteFor(rel); if (!r || !r.page) return false;
  e.preventDefault(); (Looscid.LC_NAV || navigate)(r.page, r.data || null); return true;
}
Looscid.lcSiteLinkOpen = lcSiteLinkOpen;
function lcRouteFor(rel) {
  let p = String(rel || "").replace(/^\/+|\/+$/g, ""); try { p = decodeURIComponent(p); } catch (e) {}
  if (/^index\.html$/i.test(p)) p = "";
  const lo = p.toLowerCase();
  const at = /^@([A-Za-z0-9_.\-]{1,64})$/.exec(p);
  if (at) { const h = lcHandle(at[1]); if (lcHandle(ME.handle) === h) return { page: "profile", data: null };
    const u = USERS.find(function (x) { return lcHandle(x.handle) === h; }); return u ? { page: "dp", data: u } : { page: "feed", data: null, missing: "@" + at[1] + " isn't on this device yet." }; }
  const pj = /^projects\/(.+)$/.exec(lo);
  if (pj) { const pr = (Looscid.LC_PROJECTS || []).filter(function (x) { return lcSlug(x.id || x.name).toLowerCase() === pj[1] || lcSlug(x.name).toLowerCase() === pj[1]; })[0];
    if (pr) return { page: "project", data: pr, project: pr }; }
  // Nov 9 2026: each page of Privacy & Security has an address too, so help can link right to it (it opens that page).
  const pv = LC_PRIV_ROUTES.filter(function (x) { return x[0].toLowerCase() === lo || "more/" + x[0].toLowerCase() === lo; })[0];
  if (pv) { try { sessionStorage.setItem("looscid_priv_open", pv[1] || "none"); window.dispatchEvent(new CustomEvent("looscid:privopen", { detail: pv[1] })); } catch (e) {}
    if (pv[1] === "" && Looscid.lcWhoMessagePrep && /chats$/.test(lo)) Looscid.lcWhoMessagePrep();
    return { page: "settings_privacy", data: null }; }
  const sub = LC_SUB_ROUTES.filter(function (x) { return x[0].toLowerCase() === lo || "more/" + x[0].toLowerCase() === lo; })[0];
  if (sub) return { page: "settings_account", data: Object.assign({}, sub[1]) };
  const r = LC_ROUTES.filter(function (x) { return x[1].toLowerCase() === lo; })[0];
  // Round 7.14: the Liked address (/Liked) opens your profile on its Liked tab.
  if (r && r[0] === "liked") { Looscid.LC_PROF_RESTORE = { uid: ME.id, tab: "liked", at: Date.now() }; return { page: "profile", data: null }; }
  return r ? { page: r[0], data: null } : null;
}
Object.assign(Looscid, { LC_ROUTES, LC_SUB_ROUTES, LOOSCID_BASE, lcSlug, lcPathFor, lcRouteFor });
/* Nov 7 2026 (Carter): the addresses that open the welcome screen again: /welcome (the official one) and /help/tour.
   Any letter case, with or without a slash or index.html at the end. */
function lcWelcomeFor(rel) {
  let p = String(rel || ""); try { p = decodeURIComponent(p); } catch (e) {}
  p = p.replace(/[?#].*$/, "").replace(/\/index\.html?$/i, "").replace(/^\/+|\/+$/g, "").toLowerCase();
  return p === "welcome" || p === "help/tour" || p === "help-center/tour";
}
Looscid.lcWelcomeFor = lcWelcomeFor;
/* Part 40 (#67, #69; 2three1y Oct 12: "add the link ideas"): every More item is a link to its own page, titled
   "<Name> - <SLOGAN>" like "Noctis - DO IT YOUR WAY". Settings is "Settings - Adjust your life". Items without a decided
   slogan use the name alone. Help stays the pop-up menu 2three1y asked for on Oct 11 (#71). The sections are built
   here once, so the More menu and each More page list exactly the same items. */
const LC_MORE_SLOGANS = { cherry: "DO IT YOUR WAY", settings: "Adjust your life" };
// Round 7.14 (Carter, Oct 24 2026): Loostore is not part of Looscid, so there is no Loostore link anywhere in Looscid.
// More's old sections (Apps, Projects) have no link of their own; Back from their pages goes to your profile's More button.
const LC_MORE_MOVED = {};
const LC_MORE_PAGE = { cherry: "cherry", circles: "groups", discover: "more_discover", apps: "more_apps", create: "more_create", alerts: "more_alerts", settings: "settings", projects: "more_projects" };
function lcMoreTitle(id, label) { return LC_MORE_SLOGANS[id] ? label + " - " + LC_MORE_SLOGANS[id] : label; }
function lcMoreSections(o) {
  const onClose = o.onClose || function () {}, navigate = o.navigate, goRoot = o.goRoot;
  const unreadNotifs = o.unreadNotifs || 0, unreadMsgs = o.unreadMsgs || 0, totalAlerts = unreadNotifs + unreadMsgs;
  return [
    { id:"cherry", emoji:"Cherry", label:"Noctis", items:[
      lcAiOn()
        ? { icon:"Cherry", label:"Open Noctis",     sub:"Noctis - DO IT YOUR WAY", special:"cherry", action(){onClose();goRoot("cherry");} }
        : { icon:"Cherry", label:"Turn on Noctis",  sub:"Noctis is off. Opens Noctis settings, in Customization", action(){onClose();navigate("settings_ai_cherry");} },
    ]},
    // Round 7.16 (#216, Carter said yes Oct 25 2026): the Discover page (Discover, Circles, Lists) is gone. Discover is its tab,
    // Lists is in your profile's More, and Circles is its own item, opening Circles directly.
    { id:"circles", emoji:"Circles", label:"Circles", direct(){onClose();goRoot("circles");}, items:[
      { icon:"Circles", label:"Circles",  sub:"Your communities",                              action(){onClose();goRoot("circles");} },
    ]},
    // Looscid split step 1 (Carter, Oct 24 2026): the Apps and Projects pages and their addresses stay for now (hideInMenu),
    // so nothing that opens them breaks. Round 7.14: the Loostore link is gone too; Loostore is not part of Looscid.
    { id:"apps", emoji:"Apps", label:"Apps", hideInMenu: true, items: lcAppItems().map(function (it) { return { icon: it.l, label: it.l, sub: it.sub, action(){ onClose(); it.go(navigate); } }; }) },
    // Build 148 (2three1y): Create is the same list as the Create tab, one shared implementation (js/create.js, CreateOptions).
    { id:"create", emoji:"Create", label:"Create", items:[], render: function () { return Looscid.CreateOptions ? lh(Looscid.CreateOptions, { idp: "more-create", navigate: navigate, close: onClose, open: function (scr) { onClose(); if (Looscid.LC_OPEN_CREATE) Looscid.LC_OPEN_CREATE(scr); } }) : null; } },
    // Round 7.17 (#149): Inbox holds Alerts and Chats (Notifications is Alerts, Messages is Chats).
    { id:"alerts", emoji:"Alerts", label:"Inbox", badge:totalAlerts, items:[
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
      { id:"accessibility", grp:"you", icon:"Accessibility", label:"Accessibility", sub:"Sense, text size, motion and more", action(){onClose();navigate("settings_accessibility");} },
      { id:"earcons", grp:"talk", icon:"Audio", label:"Earcons", sub:"Sounds and their volume", action(){onClose();navigate("settings_audio");} },
      { id:"alerts", grp:"talk", icon:"Alerts", label:"Alerts", sub:"What notifies you and how", action(){onClose();navigate("settings_notifications");} },
      // Nov 8 2026 (Carter, 8:44 and 8:45 PM): the Chats row is gone. Its one setting, Who can message me, was already in
      // Privacy & Security, Permissions (the same saved choice), and Chats' old ways in open it there (MessageSettings).
      // Nov 8 2026 (Carter: "Privacy is in security like iOS"): one Privacy & Security row, like iOS. Its id stays "privacy",
      // so a custom Settings Order keeps its place.
      { id:"privacy", grp:"you", icon:"Privacy", label:"Privacy & Security", sub:"Your key, login, passcode and devices", action(){onClose();try { sessionStorage.removeItem("looscid_priv_open"); } catch (e) {} navigate("settings_privacy");} },
      // Nov 8 2026 (Carter, 8:47 PM: "Yes for both"): Rem's own screen is a row inside LooscidID (js/more.js), not here.
      { id:"customization", grp:"you", icon:"Customizability", label:"Customization", sub:"Settings order, tabs and themes", action(){onClose();navigate("settings_customizability");} },
      // Nov 8 2026 (Carter, 8:44 PM: "Customization. ... Cherry also live there"): Cherry's settings are a row in Customization
      // now (LC_CZ_CATS), not a top-level row; the same screen, and Back from it goes to Customization.
      { id:"looscidid", grp:"id", icon:"LooscidID", label:"LooscidID", sub:"Your keys, relays, bridges and local data", action(){onClose();navigate("settings_account");} },
      // Oct 31 2026 (Carter, 11:28 PM) Security had its own row under the LooscidID card, and LooscidID had a Security row
      // too. Nov 8 2026 (Carter: "We have a security in 2 place"): both are gone; your key, passcode, login methods, backup
      // file, Rem, devices and Security checkup are in Privacy & Security now (the row above).
      { id:"general", grp:"gen", icon:"Settings", label:"General", sub:"Language, time and region", action(){onClose();navigate("settings_general");} },
      { id:"helpcenter", grp:"help", icon:"Help", label:"Help Center", sub:"Guides and answers", action(){onClose();navigate("helpcenter");} },
      { id:"help-cherry", grp:"help", icon:"Cherry", label:"Noctis", sub:"Looscid's own AI, in Customization", action(){onClose();navigate("cherry");} },
      { id:"help-circles", grp:"help", icon:"Help", label:"Circles", sub:"The Circles you own and are in", action(){onClose();navigate("groups");} },
      { id:"help-reports", grp:"help", icon:"Help", label:"Reports", sub:"Report a Dream, a person, a Circle or child safety, and see ur reports", action(){onClose();navigate("report_center");} },
      { id:"help-commandbar", grp:"help", icon:"Commands", label:"Commandbar", sub:"Run commands and see their output", action(){onClose();setTimeout(function(){if(Looscid.LC_OPEN_CMD)Looscid.LC_OPEN_CMD();},60);} },
      // Round 7.38 (Carter, Oct 26 2026 5:21 PM: "Logout should also be in the Settings menu", one word, like Login): the
      // last row, in its own group, like iOS's Sign Out. It runs the same Logout as your profile's More button and asks first.
      { id:"logout", grp:"logout", icon:"Logout", label:"Logout", danger:true, action(){onClose();lcOpenLogout();} },
    ]},
    // Part 34a (2three1y, Oct 12 4:38 PM: "the More tab holds ONLY Looscid features"): About Looscid and Social moved to
    // the site footer (Values and Social). Their pages are unchanged; only where they are linked from moved.
    // Round 6.6: Projects, 2three1y's own projects, built in (js/projects.js). Added near the end; Commands stays last.
    { id:"projects", emoji:"Projects", label:"Projects", hideInMenu: true, intro:"My own projects, built into Looscid. Each one opens here, with Back and Close. Nothing loads until you open one.",
      // Build 147 (2three1y: one link per place): GitHub is already in Social, so the Projects section no longer repeats it.
      items: (Looscid.LC_PROJECTS || []).map(function (p) { return { icon:"Projects", label:p.name, sub:p.sub, action(){ onClose(); Looscid.lcOpenProject(p, navigate); } }; }) },
    // Build 150 (#71, 2three1y 4:36 PM Oct 11): Help is a real pop-up menu button (aria-haspopup="menu"), last in More.
    // It holds Help Center and Commands; Commands is no longer its own section. Actions, so a menu, not a value picker.
    { id:"help", emoji:"Help", label:"Help", menu:true, items:[
      { icon:"Help", label:"Help Center", sub:"Getting started, commands, Noctis, earcons, accessibility, backup, and how to get help", action(){onClose();navigate("helpcenter");} },
      // Nov 8 2026: Looscid's own issue tracker lives in the Help Center (js/issues.js); this opens its article.
      { icon:"Help", label:"Report a problem", sub:"Report a bug or an idea, and agree or disagree with other reports", action(){onClose();Looscid.LC_HELP_NEXT = { kind: "art", id: "report-a-problem" };navigate("helpcenter");} },
      // Nov 8 2026: the Report Center, every report u made and its status.
      { icon:"Help", label:"Reports", sub:"Report a Dream, a person, a Circle or child safety, and see ur reports", action(){onClose();navigate("report_center");} },
      { icon:"Commands", label:"Commands", sub:"Every Commandbar command and keyboard shortcut, each one a button that runs it", action(){onClose();navigate("commands");} },
    ]},
  ];
}
// One row of a More list (menu or page): a plain button or link in a list item; its sub line is never part of it.
function lcMoreItemLi(s, item) {
              var subId = "msub-" + s.id + "-" + item.label.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
              var hasBadge = item.badge>0;
              var hasCount = item.count!=null;
              var badge = hasBadge ? React.createElement('span',{key:"b",style:{fontWeight:700,color:"var(--rd)"}}," ("+item.badge+")") : null; // Round 7.20 (#150): counts in parens
              var count = hasCount ? React.createElement('span',{key:"c",className:"mitem-count"}, item.count) : null;
              // Build 151 (#75): a Settings row says its current value after its name, like Spring ("Tab Bar, Home, Discover...").
              var val = typeof item.value === "function" ? item.value() : item.value;
              var valEl = val ? React.createElement('span',{key:"val",className:"mitem-val","aria-hidden":"true"}, val) : null;
              var ariaLabel = item.label+(hasBadge?" ("+item.badge+")":"")+(hasCount?" ("+item.count+")":"")+(val?", "+val:""); // Round 7.20 (#150): "Chats (3)", never "Chats, 3 unread"
              var itemStyle = item.special==="cherry"
                ? {background:"linear-gradient(135deg,rgba(109,40,217,.1),rgba(147,51,234,.05))",borderBottom:"1px solid rgba(168,85,247,.2)"}
                : item.discoverLink
                  ? {borderLeft:"2px solid var(--ac2)",background:"rgba(109,40,217,.04)"}
                  : {};
              var iconEl = React.createElement('span',{key:"ic",className:"mitem-ic","aria-hidden":"true"}, item.icon);
              var lblEl  = React.createElement('span',{key:"lbl",className:"mitem-lbl"},
                item.label, badge
              );
              // Round 6: the sub line is its own paragraph after the control (see lcSubLine), never part of it.
              var subP = null, subCls = "";
              if (item.href) {
                return React.createElement('li', {key:item.label, className:"mli"}, React.createElement('a',{
                  className:"mitem" + subCls, href:item.href,
                  target:"_blank", rel:"noopener noreferrer",
                  style:Object.assign({},itemStyle,{textDecoration:"none",color:"inherit"}),
                  "aria-label":ariaLabel,
                }, iconEl, lblEl, React.createElement('span',{key:"ext",style:{fontSize:11,color:"var(--ac3)"},"aria-hidden":"true"}, "\u2197")), subP);
              }
              return React.createElement('li', {key:item.label, className:"mli"}, React.createElement('button',{
                className:"mitem" + subCls, disabled: !!item.soon, "aria-disabled": item.soon ? "true" : undefined,
                style:itemStyle, onClick:item.soon ? undefined : item.action, "aria-label":ariaLabel,
              }, iconEl, lblEl, valEl, count,
                React.createElement(Ic.Chv,{key:"chv",style:{width:13,height:13,color:"var(--tx3)",flexShrink:0},"aria-hidden":"true"})
              ), subP, item.like && Looscid.LcLikeBtn ? lh(Looscid.LcLikeBtn, { k: item.like.k, id: item.like.id, name: item.label, className: "btn bgb lc-btn lc-like-btn lc-mli-like" }) : null);
}
Object.assign(Looscid, { LC_MORE_SLOGANS, LC_MORE_PAGE, LC_MORE_MOVED, lcMoreTitle, lcMoreSections, lcMoreItemLi });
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
      React.createElement('button', {type:"button", id:"more-open-cmd", className:"lc-more-profile", hidden: !Looscid.lcCmdOn(), onClick:function(){ onClose(); setTimeout(function () { if (Looscid.LC_OPEN_CMD) Looscid.LC_OPEN_CMD(); }, 60); }}, React.createElement('span', null, "Open Commandbar")),

      React.createElement('ul', {className:"mlist msec-list", role:"list"}, SECTIONS.filter(function (s) { return !s.hideInMenu; }).map(function(s) {
        // Part 32: list items holding plain controls, never headings. Part 40 (#67): each section is a link to its own
        // page (Help stays a pop-up menu, #71). The link has a real address (#69), and Enter or a tap opens the page here.
        if (s.menu) return React.createElement('li', {key:s.id, className:"msec-hdr msec-li", style:{padding:0}},
          lh(LcMenu, { id: "msec-btn-" + s.id, menuId: "msec-menu-" + s.id, kind: "action", title: s.label, btnClass: "msec-toggle msec-menu", noCaret: true, inline: true,
            btnBraille: Looscid.A11Y_NOW.brailleOutput ? s.label : undefined,
            btnText: [lh('span', { key: "l" }, s.label), lh('span', { key: "i", className: "msec-toggle-ic", "aria-hidden": "true" }, "\u203a")],
            items: s.items.map(function (it) { return { id: it.label, name: it.label, a: it.action }; }),
            onSelect: function (k, it) { if (it && it.a) it.a(); } }));
        // A section with an outside address is a plain link to it, opened in a new tab (none today).
        if (s.href) return React.createElement('li', {key:s.id, className:"msec-hdr msec-li", style:{padding:0}},
          React.createElement('a', {id:"msec-btn-"+s.id, className:"msec-direct", "data-sec":s.id, href: s.href, target:"_blank", rel:"noopener noreferrer",
            "aria-braillelabel": Looscid.A11Y_NOW.brailleOutput ? s.label : undefined},
            React.createElement('span', {style:{display:"flex",alignItems:"center",gap:7}}, React.createElement('span', null, s.label)),
            React.createElement('span', {className:"msec-toggle-ic","aria-hidden":"true"}, "\u2197")));
        var pg = LC_MORE_PAGE[s.id];
        var go = function (e) { if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) return; if (e) e.preventDefault(); if (s.direct) { s.direct(); return; } onClose(); if (s.id === "cherry") goRoot("cherry"); else navigate(pg === "settings" ? "settings_open" : pg); };
        return React.createElement('li', {key:s.id, className:"msec-hdr msec-li", style:{padding:0}},
          React.createElement('a', {id:"msec-btn-"+s.id, className:"msec-direct", "data-sec":s.id, href: lcPathFor(pg), onClick: go,
            "aria-braillelabel": Looscid.A11Y_NOW.brailleOutput ? s.label : undefined,
            "aria-label": s.badge>0 ? s.label + " (" + s.badge + ")" : undefined}, // Round 7.20 (#150): "Inbox (3)"
            React.createElement('span', {style:{display:"flex",alignItems:"center",gap:7}},
              React.createElement('span', null, s.label),
              s.badge>0 ? React.createElement('span', {className:"mitem-badge",style:{marginLeft:4},"aria-hidden":"true"}, s.badge) : null),
            React.createElement('span', {className:"msec-toggle-ic","aria-hidden":"true"}, "\u203a")));
      })),

      React.createElement('button', Object.assign({type:"button",className:"mclose-btn mclose-bot",onClick:onClose}, lcCloseProps("menu")), "Close")
    )
  );
}

/* Part 40 (#67): a More item's own page: the same list as its section in More, under "<Name> - <SLOGAN>". Back
   reopens More on that item. Settings keeps Find a setting at the top. */
function LcMorePage({ id, navigate, goRoot, unreadNotifs, unreadMsgs, onBack }) {
  useA11yNow(); useTabBarTick(); // build 151 (#75): the values on Settings rows stay current
  const s = lcMoreSections({ onClose: function () {}, navigate: navigate, goRoot: goRoot, unreadNotifs: unreadNotifs, unreadMsgs: unreadMsgs }).filter(function (x) { return x.id === id; })[0];
  if (!s) return null;
  if (id === "settings") return lh(LcSettingsHome, { s: s, navigate: navigate, onBack: onBack });
  return lh('div', { className: "pg lc-more-page", id: "more-page-" + id },
    lh(BackHeader, { title: lcMoreTitle(id, s.label), onBack: onBack }),
    s.intro ? lh('p', { className: "lc-desc", style: { padding: "8px 16px", margin: 0 } }, s.intro) : null,
    s.top ? lh(LcSettingFind, { navigate: navigate, onClose: function () {} }) : null,
    s.render ? s.render() : lh('ul', { className: "mlist", role: "list" }, s.items.map(function (item) { return lcMoreItemLi(s, item); })),
    s.outro ? lh('p', { style: { padding: "8px 16px", margin: 0, fontSize: 13 } }, lh('a', { href: s.outro[1], target: "_blank", rel: "noopener noreferrer", className: "lc-help-link" }, s.outro[0])) : null);
}
Looscid.LcMorePage = LcMorePage;

/* Round 7.37 (#176, Carter Oct 26 2026: "full Apple Mode"): the Settings page, like iOS Settings. One h1 (Settings, a large
   title), the Search field, the LooscidID card, then short grouped lists of rows. Each row is a button that opens its own
   page (Back comes back to that row), and each group ends with a short plain footer. While you search, the results take
   the place of the lists, like iOS. The order of the rows is Default (grouped), Alphabetical or Custom: Customization,
   Settings Order. LooscidID always stays first, and Help Center and Logout always stay last (Round 7.38). */
const LC_SET_GRP_FOOT = {
  talk: "How Looscid tells you about new Dreams, replies and chats, and the earcons it plays.",
  you: "How Looscid works with your screen reader, how it looks, who can reach you, and Noctis, your assistant on this device.",
  gen: "About, Updates, Keyboard, Your data, Labs, Commandbar and Reset.",
  help: "Guides for getting started, commands, Noctis, earcons and accessibility, and how to get help.",
};
// Our own line icons (the Ic set) on small colored tiles, iOS-style. Decoration only (aria-hidden).
const LC_SET_ICON = {"alerts": "Bell", "chats": "Cmt", "earcons": "Vol", "accessibility": "Eye", "customization": "Font", "privacy": "Lock", "cherry": "HrtF", "general": "Dots", "helpcenter": "Srch"};
const LC_SET_ORDER_KEY = "looscid_settings_order", LC_SET_ORDER_MODE_KEY = "looscid_settings_order_mode";
function lcSetOrderMode() { try { const v = localStorage.getItem(LC_SET_ORDER_MODE_KEY); return v === "alpha" || v === "custom" ? v : "default"; } catch (e) { return "default"; } }
function lcSetOrderSaved() { try { const o = JSON.parse(localStorage.getItem(LC_SET_ORDER_KEY) || "[]"); return Array.isArray(o) ? o.map(String) : []; } catch (e) { return []; } }
// The rows that can move: everything except LooscidID (first), Help Center and Logout (last), in their default order.
function lcSetMovable(items) { return items.filter(function (it) { return it.grp !== "id" && it.grp !== "help" && it.grp !== "logout" && it.grp !== "sec"; }); }
function lcSetOrdered(items, mode) {
  const mv = lcSetMovable(items);
  if (mode === "alpha") return mv.slice().sort(function (a, b) { return a.label.localeCompare(b.label); });
  if (mode === "custom") { const o = lcSetOrderSaved(), out = [];
    o.forEach(function (id) { const it = mv.find(function (x) { return x.id === id; }); if (it && out.indexOf(it) < 0) out.push(it); });
    mv.forEach(function (it) { if (out.indexOf(it) < 0) out.push(it); }); return out; }
  return mv;
}
function lcSetOrderTick() { try { window.dispatchEvent(new CustomEvent("looscid:setorder")); } catch (e) {} }
function useSetOrderTick() { const [, t] = useState(0); useEffect(function () { const f = function () { t(function (x) { return x + 1; }); }; window.addEventListener("looscid:setorder", f); return function () { window.removeEventListener("looscid:setorder", f); }; }, []); }
function lcSetRowId(label) { return "set-row-" + String(label).replace(/[^a-z0-9]+/gi, "-").toLowerCase(); }
/* === iOS 27 SETTINGS LOOK (Carter, Oct 31 2026 11:28 PM: "settings need to look like iOS 27 Settings", from his own
   screenshot) ======================================================================================================
   A big left "Settings" title, the Search field under it, your LooscidID card on top (avatar, name, @handle and your npub
   with Copy), then rounded cards of rows: a small colored tile with a white glyph, the name, a gray value, and an arrow.
   Visual only, for the screen reader nothing about the order changes: the rows are still ONE list (Touch-style, Oct 30),
   so swipes and arrow keys go straight down and "Bottom" is said at the end; the cards are drawn with CSS on the list
   items (lc-g-first / lc-g-last). Every row is a real button whose name carries its value ("Mode, Server, ..."). The
   tiles and arrows are decoration (aria-hidden): no meaning is carried by color. Glyphs are our own inline SVG. */
const LC_I27_GLYPH = {
  person: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0",
  shield: "M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6z",
  check: "M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6zM9 12l2 2 4-4",
  key: "M8 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11 11l9 9M17 17l2-2M14.5 14.5l2-2",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  cloud: "M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z",
  doc: "M7 3h7l4 4v14H7zM14 3v4h4M12.5 11v6M9.5 14l3 3 3-3",
  phone: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
  data: "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  link: "M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",
  mode: "M4 8h14l-3.5-3.5M20 16H6l3.5 3.5",
  a11y: "M12 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM5 8.5l7 1.5 7-1.5M12 10v4.5L9 20M12 14.5l3 5.5",
  speaker: "M4 9h4l5-4v14l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0",
  bubble: "M4 5h16v11H10l-5 4v-4H4z",
  hand: "M8 13V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-2.2 0-4-1-5.2-3L3.6 14.5a1.5 1.5 0 0 1 2.5-1.6L8 15",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  sparkle: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  gear: "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM10.3 3h3.4l.5 2.5 1.8 1 2.4-.9 1.7 2.9-1.9 1.7v2.1l1.9 1.6-1.7 3-2.4-.9-1.8 1-.5 2.5h-3.4l-.5-2.5-1.8-1-2.4.9-1.7-3 1.9-1.6V10.2L3.9 8.5l1.7-2.9 2.4.9 1.8-1z",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 3.8M12 17h.01",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  copy: "M9 9h11v11H9zM15 9V4H4v11h5",
  chev: "M9 5l7 7-7 7",
  back: "M15 5l-7 7 7 7",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20",
  x: "M6 6l12 12M18 6L6 18",
  out: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  share: "M12 3v12M7.5 7.5L12 3l4.5 4.5M6 11H5v9h14v-9h-1",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2",
};
function LcI27Glyph({ g, size, cls }) {
  return lh('svg', { className: cls || "lc-i27-gl", width: size || 18, height: size || 18, viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" },
    lh('path', { d: LC_I27_GLYPH[g] || LC_I27_GLYPH.gear, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }));
}
// The tile color and glyph for each Settings row (decoration only).
const LC_I27_ROW = {
  looscidid: ["person", "#8e8e93"], mode: ["mode", "#34c759"], security: ["shield", "#007aff"],
  accessibility: ["a11y", "#0a84ff"], earcons: ["speaker", "#ff2d55"], alerts: ["bell", "#ff3b30"], chats: ["bubble", "#34c759"],
  privacy: ["hand", "#5856d6"], rem: ["cloud", "#30b0c7"], customization: ["sliders", "#af52de"], cherry: ["sparkle", "#ff375f"],
  general: ["gear", "#8e8e93"], helpcenter: ["help", "#30b0c7"],
};
/* One row. o: { id, k (LC_I27_ROW key) or g + c (glyph, color), label, value, sub, onClick, first, last, extra (name
   parts said after the label but not shown), name (the whole accessible name, when given) }. The value and sub are shown;
   the accessible name is "label, value, sub", like "Mode, Server, Synced to ... as @carter". */
function LcI27Row(o) {
  const t = LC_I27_ROW[o.k] || [o.g || "gear", o.c || "#8e8e93"];
  const cls = "mli lc-i27-li" + (o.first ? " lc-g-first" : "") + (o.last ? " lc-g-last" : "") + (o.danger ? " lc-i27-dli" : "");
  if (o.danger) return lh('li', { key: o.id, className: cls }, lh('button', { type: "button", id: o.id, className: "mitem lc-i27-row lc-i27-danger", onClick: o.onClick }, lh('span', { className: "mitem-lbl" }, o.label)));
  // The name comes from the row's own words, in reading order: label, value, then the line under it. The value is said
  // right after the label (hidden text) and drawn on the right (hidden from the screen reader), so the two never differ.
  return lh('li', { key: o.id, className: cls },
    lh('button', { type: "button", id: o.id, className: "mitem lc-i27-row", onClick: o.onClick, "aria-label": o.name || undefined },
      lh('span', { className: "lc-i27-ic", style: { background: t[1] }, "aria-hidden": "true" }, lh(LcI27Glyph, { g: t[0] })),
      lh('span', { className: "lc-i27-txt" },
        lh('span', { className: "lc-i27-lbl" }, o.label),
        o.sub ? lh('span', { className: "lc-i27-sub" }, o.sub) : null),
      o.value ? lh('span', { className: "lc-i27-val", "aria-hidden": "true" }, o.value) : null,
      o.noChev ? null : lh(LcI27Glyph, { g: "chev", size: 14, cls: "lc-i27-chev" })));
}
// Mark the first and last row of each card. groups: arrays of row option objects; returns the flat list of rows.
function lcI27Cards(groups) {
  const out = [];
  groups.filter(function (g) { return g && g.length; }).forEach(function (g) { g.forEach(function (o, i) { out.push(lh(LcI27Row, Object.assign({ key: o.id }, o, { first: i === 0, last: i === g.length - 1 }))); }); });
  return out;
}
/* A screen header. Settings (large: true): the round Back button on its own line, then the big left title. Every other
   screen: the round Back button and the title centered beside it, like iOS 27. The h1 is focusable (focus lands on it when
   the screen opens). The Back button's name says where it goes ("Back to Settings"). */
function LcI27Header({ title, onBack, backLabel, large, sub }) {
  return lh('div', { className: "hdr lc-i27-hdr" + (large ? " lc-i27-hdr-lg" : "") },
    lh('div', { className: "hdr-row lc-i27-hrow" },
      lh('button', { type: "button", className: "bi lc-i27-back", onClick: onBack, "aria-label": backLabel || "Back" }, lh(LcI27Glyph, { g: "back", size: 20 })),
      large ? null : lh('h1', { className: "hdr-title lc-i27-title", tabIndex: -1 }, title),
      large ? null : lh('span', { className: "lc-i27-hspace", "aria-hidden": "true" })),
    large ? lh('h1', { className: "hdr-title lc-i27-ltitle", tabIndex: -1 }, title) : null,
    sub || null);
}
// Your npub, from your Nostr key, your linked key or your Looscid server sign-in. Encoded here (bech32), so it shows even
// before the Nostr tools have loaded.
function lcI27Bech32(hrp, hex) {
  const C = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", G = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
  const bytes = []; for (let i = 0; i < hex.length; i += 2) bytes.push(parseInt(hex.substr(i, 2), 16));
  const data = []; let acc = 0, bits = 0; bytes.forEach(function (v) { acc = (acc << 8) | v; bits += 8; while (bits >= 5) { bits -= 5; data.push((acc >> bits) & 31); } }); if (bits) data.push((acc << (5 - bits)) & 31);
  const poly = function (vals) { let chk = 1; vals.forEach(function (v) { const b = chk >> 25; chk = ((chk & 0x1ffffff) << 5) ^ v; for (let i = 0; i < 5; i++) if ((b >> i) & 1) chk ^= G[i]; }); return chk; };
  const hx = []; for (let i = 0; i < hrp.length; i++) hx.push(hrp.charCodeAt(i) >> 5); hx.push(0); for (let i = 0; i < hrp.length; i++) hx.push(hrp.charCodeAt(i) & 31);
  const pm = poly(hx.concat(data).concat([0, 0, 0, 0, 0, 0])) ^ 1, ck = []; for (let i = 0; i < 6; i++) ck.push((pm >> (5 * (5 - i))) & 31);
  return hrp + "1" + data.concat(ck).map(function (d) { return C.charAt(d); }).join("");
}
function lcMyNpub() {
  try {
    const st = Looscid.lcNostr && Looscid.lcNostr.state ? Looscid.lcNostr.state() : null;
    if (st && st.npub) return st.npub;
    const idn = typeof getIdentity === "function" ? getIdentity() : null;
    if (idn && idn.npub) return idn.npub;
    let pk = (st && st.pubkey) || (idn && idn.pubkey) || "";
    if (!pk && Looscid.lcServer && Looscid.lcServer.cfg) { const c = Looscid.lcServer.cfg(); pk = (c && c.pubkey) || ""; }
    if (/^[0-9a-f]{64}$/i.test(pk)) return lcI27Bech32("npub", pk.toLowerCase());
  } catch (e) {}
  return "";
}
function lcNpubShort(np) { return np && np.length > 24 ? np.slice(0, 12) + "\u2026" + np.slice(-6) : (np || ""); }
function lcCopyNpub(np) {
  if (!np) return;
  if (typeof lcCopy === "function") { lcCopy(np, "npub"); return; }
  try { navigator.clipboard.writeText(np).then(function () { announce("npub copied."); }, function () { announce("Couldn't copy your npub."); }); } catch (e) { announce("Couldn't copy your npub."); }
}
// The npub line with its Copy button: shown on the Settings LooscidID card and the LooscidID page.
function LcNpubLine({ np, id }) {
  // Nov 8 2026 (Carter: "give links"): a real link to Keys and IDs, not where to find it.
  if (!np) return lh('p', { className: "lc-i27-np lc-i27-np-none", id: id }, "No Nostr key yet. ",
    lh('a', { className: "lc-link lc-i27-np-add", href: lcPathFor("settings_account", { tab: "keys" }) || "#", style: { display: "inline-flex", alignItems: "center", minHeight: 44 },
      onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); if (Looscid.LC_NAV) Looscid.LC_NAV("settings_account", { tab: "keys", from: "privsec" }); } }, "Add a Nostr key"));
  return lh('div', { className: "lc-i27-np", id: id },
    lh('p', { className: "lc-i27-np-t" }, lh('span', { className: "sr-only" }, "Your npub: "),
      lh('span', { className: "lc-i27-np-v", "aria-hidden": "true" }, lcNpubShort(np)), lh('span', { className: "sr-only" }, np)),
    lh('button', { type: "button", className: "lc-i27-copy", onClick: function () { lcCopyNpub(np); }, "aria-label": "Copy npub" }, lh(LcI27Glyph, { g: "copy", size: 16 }), lh('span', { "aria-hidden": "true" }, "Copy")));
}
function useServerTick() { const [, t] = useState(0); useEffect(function () { const f = function () { t(function (x) { return x + 1; }); }; window.addEventListener("looscid-server", f); window.addEventListener("looscid-methods", f); const iv = setInterval(f, 60000); return function () { window.removeEventListener("looscid-server", f); window.removeEventListener("looscid-methods", f); clearInterval(iv); }; }, []); }
// Nov 9 2026: the Mode row (lcModeRow, value Local or Server) is gone with Local mode.
// Nov 9 2026 (Carter: "Local" showed twice on the Rem row): the row's value already says Local or Syncing, so the line under it
// skips the mode word ("Local." / "Rem.") and keeps the rest.
function lcModeSub(m) {
  const w = Looscid.lcModeText ? String(Looscid.lcModeText(m)).replace(/^Mode:\s*/, "") : "";
  return w.replace(/^(Local|Rem|Server|Syncing)\.\s*/, "");
}
Object.assign(Looscid, { LcI27Row, LcI27Glyph, LcI27Header, lcI27Cards, lcMyNpub, lcNpubShort, lcCopyNpub, LcNpubLine, useServerTick, lcModeSub, LC_I27_ROW });
function lcSetRowO(it) { return { id: lcSetRowId(it.label), k: it.id, label: it.label, onClick: it.action, value: typeof it.value === "function" ? it.value() : it.value }; }
/* Round 7.38 / Oct 31 2026: the LooscidID card reads like iOS's Apple Account card: your name, your @handle, your npub
   (with its own Copy button), then "Profile, Bridges, Rem and your data" (Security moved into Privacy & Security, Nov 8 2026). */
// Nov 8 2026 (Carter, 8:55 PM: the LooscidID cleanup): one description for LooscidID everywhere (this card, the Settings
// row's line, the More menu and LooscidID's own footer).
const LC_LID_DESC = "Profile, Bridges, Rem and your data";
Looscid.LC_LID_DESC = LC_LID_DESC;
const LC_SET_ID_SUB = LC_LID_DESC;
function LcSettingsHome({ s, navigate, onBack }) {
  useSetOrderTick(); useServerTick();
  const [q, setQ0] = useState(function () { return Looscid.LC_SETFIND_Q || ""; });
  const setQ = function (v) { Looscid.LC_SETFIND_Q = v; setQ0(v); };
  const items = s.items, mode = lcSetOrderMode();
  const me = (typeof ME !== "undefined" && ME) || {};
  const idItem = items.find(function (it) { return it.grp === "id"; }), help = items.filter(function (it) { return it.grp === "help"; });
  const logout = items.filter(function (it) { return it.grp === "logout"; });
  const sec = items.filter(function (it) { return it.grp === "sec"; });
  const guest = !!(Looscid.lcIsGuest && Looscid.lcIsGuest());
  const handle = !guest && me.handle ? "@" + String(me.handle).replace(/^@/, "") : "";
  const name = guest ? "Guest" : (me.name || me.displayName || "Dreamor");
  const np = guest ? "" : lcMyNpub();
  const idLi = idItem ? lh('li', { key: "looscidid", className: "mli lc-i27-li lc-g-first lc-g-last lc-i27-idli" },
    // Its name, from its own words: "Carter, @2three1y, npub1…, Profile, Bridges, Rem and your data". A Guest has no
    // LooscidID (Carter, Nov 8 2026: "Guest get no ID"), so a Guest's card has no handle and no npub: "Guest, Profile, ...".
    lh('button', { type: "button", id: lcSetRowId(idItem.label), className: "mitem lc-i27-row lc-i27-id", onClick: idItem.action, "aria-label": lcJoinName(name, handle, np ? lcNpubShort(np) : "", LC_SET_ID_SUB) || undefined },
      lh('span', { className: "lc-i27-av", "aria-hidden": "true" }, String(me.initials || name.charAt(0) || "D").slice(0, 2)),
      lh('span', { className: "lc-i27-txt" },
        lh('span', { className: "lc-i27-idname" }, name),
        handle ? lh('span', { className: "lc-i27-sub" }, handle) : null,
        lh('span', { className: "lc-i27-sub" }, LC_SET_ID_SUB)),
      lh(LcI27Glyph, { g: "chev", size: 14, cls: "lc-i27-chev" })),
    guest ? null : lh(LcNpubLine, { np: np, id: "set-npub" })) : null;
  const go = function (it) { return lcSetRowO(it); };
  // Nov 8 2026 (Carter, 8:10 PM: "the thing by LooscidID should get removed"): the Mode row (Local or Server) that sat under
  // the LooscidID card is gone; Rem has its own screen in LooscidID now, and its row there says Local or Syncing.
  const top = sec.map(go);
  let groups;
  if (mode === "default") {
    const by = function (ids) { return ids.map(function (k) { return items.find(function (it) { return it.id === k; }); }).filter(Boolean).map(go); };
    const placed = ["accessibility", "earcons", "alerts", "privacy", "customization", "general", "helpcenter"];
    const rest = items.filter(function (it) { return placed.indexOf(it.id) < 0 && ["id", "logout", "sec"].indexOf(it.grp) < 0; }).map(go);
    groups = [top, by(["accessibility", "earcons", "alerts"]), by(["privacy", "customization"]), by(["general", "helpcenter"]).concat(rest)];
  } else {
    groups = [top, lcSetOrdered(items, mode).map(go), help.map(go)];
  }
  const rows = lcI27Cards(groups);
  const out = logout.map(function (it) { return lh(LcI27Row, { key: it.id, id: lcSetRowId(it.label), label: it.label, onClick: it.action, danger: true, first: true, last: true }); });
  return lh('div', { className: "pg lc-more-page lc-ios lc-i27", id: "more-page-settings" },
    // The large title is just "Settings", like iOS; the slogan is the small line under it.
    lh(LcI27Header, { large: true, title: s.label, onBack: onBack, backLabel: "Back to More", sub: LC_MORE_SLOGANS.settings ? lh('p', { className: "lc-i27-slogan" }, LC_MORE_SLOGANS.settings) : null }),
    lh(LcSettingFind, { navigate: navigate, onClose: function () {}, q: q, setQ: setQ }),
    q.trim() ? null : lh('ul', { className: "mlist lc-i27-list lc-touch-list", role: "list", id: "set-grp-main" }, [idLi].concat(rows).concat(out)),
    q.trim() || mode === "default" ? null : lh('p', { className: "lc-i27-foot" }, mode === "alpha" ? "Sorted A to Z. Change the order in Customization, Settings Order." : "Your own order. Change it in Customization, Settings Order."));
}
// Round 7.38: Logout, the last row in its own card, like iOS's Sign Out: red text, no icon and no arrow (it doesn't open a
// page; it asks first). It is a plain button named "Logout".
function lcSetDangerRow(it) {
  return lh(LcI27Row, { key: it.id, id: lcSetRowId(it.label), label: it.label, onClick: it.action, danger: true, first: true, last: true });
}
Looscid.LcSettingsHome = LcSettingsHome;
Object.assign(Looscid, { lcSetOrderMode, lcSetOrderSaved, lcSetMovable, lcSetOrdered, lcSetOrderTick, useSetOrderTick, LC_SET_ORDER_KEY, LC_SET_ORDER_MODE_KEY, lcSetRowId });
/* === LooscidID, "CHANGE YOUR INFO" AND FIRST-RUN ONBOARDING ===============
   Built from 2three1y's design docs (Looscid Business, Halfview,
   ID Manager, Overview). Accessibility first: every control
   is a real link/button/field with its value in its name, each change screen
   focuses its heading, Escape/Close return focus, saves are announced in a
   polite live region, and braille-display Enter works in every edit box.
   ======================================================================== */
const lh = React.createElement;
Looscid.lh = lh;
// One polite live region for short confirmations ("Profile saved").
// Verbosity (Settings, Accessibility, Sense, Verbosity): stored as short / normal / detailed.
function lcVerb() { const v = (typeof Looscid.A11Y_NOW !== "undefined" && Looscid.A11Y_NOW && Looscid.A11Y_NOW.verbosity) || "normal"; return v === "short" ? "low" : v === "detailed" ? "high" : "medium"; }
// Hints ("Press Control K for commands", "double tap to open"): High always, Medium with Screen reader hints on, Low never.
function lcHints() { const v = lcVerb(); return v === "high" || (v === "medium" && !!(Looscid.A11Y_NOW && Looscid.A11Y_NOW.screenReader)); }
const LC_ERR_RE = /\b(couldn't|can't|cannot|failed|error|isn't allowed|not allowed|went wrong)\b/i;
Looscid.LC_ERR_RE = LC_ERR_RE;
// Round 5 fixes: "Dream published." replaces "Dream dreamed." (the publish wording); it keeps the same success cue.
const LC_OK_RE = /(^saved\b|\b(saved|posted|dreamed|copied|sent|deleted|added|removed|imported|exported)\.?$|\b(dreams?|quote|reply|replies) published\.$)/i;
Looscid.LC_OK_RE = LC_OK_RE;
Looscid.LC_ANN_AT = 0;
// kind: "confirm" (Medium and High), "nav" or "hint" (High only); anything else is essential and always said.
// A message that reads like a confirmation ("Profile saved.") counts as one.
// Build 146: one accessible name from parts. Empty parts are dropped, each part is trimmed of spaces and dangling
// commas, and the rest is joined with ", " so nothing ever reads "Block ," or has double spaces.
function lcNameJoin() {
  return Array.prototype.slice.call(arguments).map(function (x) { return x == null || x === false ? "" : String(x).replace(/\s+/g, " ").trim().replace(/^[,;:]\s*|\s*[,;:]$/g, "").trim(); }).filter(Boolean).join(", ");
}
Looscid.lcNameJoin = lcNameJoin;
/* Nov 1 2026 (Carter, 4:08 PM: "their still is a 'Linkname ,' Comma pattern"): hidden ", " pieces inside a button, link or
   heading are their own boxes, so screen readers put a space before them and read "Mode , Local" and "GitHub , github.com".
   Those names are written whole now with lcJoinName: an aria-label made of the same words the row shows, joined with ", ".
   It gives nothing (and the caller keeps its plain text) when there are fewer than two parts or a part isn't plain text. */
function lcJoinName() {
  const a = Array.prototype.slice.call(arguments).filter(function (x) { return x != null && x !== false && x !== ""; });
  if (a.length < 2 || a.some(function (x) { return typeof x !== "string" && typeof x !== "number"; })) return undefined;
  return lcNameJoin.apply(null, a) || undefined;
}
Looscid.lcJoinName = lcJoinName;
/* BANNED: VoiceOver "Description" labels (Carter, Nov 1 2026, 9:45 AM: "Can you remove the Description text pls? That's now
   banned ... Like 'Description, dimmed' ... is gone and banned").
   VoiceOver on iPhone says "description" for anything that has an accessible description, so Looscid uses NONE:
   - no aria-describedby and no aria-description, anywhere (controls, fields, dialogs, menus, the Help Center);
   - no "Description" label on screen (the Circle field is "About this Circle"), no dd/dt (WebKit calls a dd "description");
   - a help or hint sentence is plain text right under its control, read in order. It is never dimmed or disabled.
   - a button that can't do anything yet may be dimmed (aria-disabled: Carter, Nov 1 10:39 AM, "Dimmed is OK. Reporting a
     button's status is OK"), but never with a hint; it says why when you press it.
   The Validate workflow (.github/workflows/deploy.yml, "No Description labels") fails a push that brings one back.
   One kind of hint is allowed (Carter, Nov 1 2026, 2:43 and 2:45 PM, the Ableton style): a title on a button, tab or link
   to another site that says something different from its name ("Go to GitHub", "Saves your changes"). VoiceOver reads it
   as a hint after a pause. lcTipStamp (next to the braille stamp) puts them on; see "Hints on buttons, tabs and outside links".
   lcHint used to put a hidden hint on a control through aria-describedby (Build 150, part 18). It now returns nothing,
   so an old call can't bring a description back. */
function lcHint() { return undefined; }
// A disabled item's reason as a hint sentence: "unavailable: Looscid has nowhere to send reports yet" becomes
// "Not available yet: Looscid has nowhere to send reports yet."
function lcHintReason(note) {
  let s = String(note || "").trim().replace(/^unavailable\s*(:\s*)?/i, function (m, colon) { return colon ? "Not available yet: " : "Not available yet"; });
  if (!s) s = "Not available yet";
  s = s.charAt(0).toUpperCase() + s.slice(1); return /[.!?]$/.test(s) ? s : s + ".";
}
Looscid.lcHint = lcHint; Looscid.lcHintReason = lcHintReason;
function announce(msg, kind, key) {
  const vb = lcVerb(), s = String(msg || "");
  const isErr = kind === "error" || (kind !== "success" && LC_ERR_RE.test(s));
  // kind "state" (Round 5 fixes): a button saying its new state ("Liked", "Like removed"), never a success cue.
  const isOk = !isErr && kind !== "state" && (kind === "success" || kind === "confirm" || LC_OK_RE.test(s.trim()));
  if (!isErr && (kind === "confirm" || (!kind && isOk)) && vb === "low") return;
  if ((kind === "nav" || kind === "hint") && vb !== "high") return;
  /* Touch-style settings (Oct 30 2026): a checkbox that just changed already says its new state ("checked"), so a short
     "Group similar alerts on." for that same focused checkbox isn't said a second time. Errors are always said. */
  const fsay = Looscid.LC_FOCUS_SAYS, ae = document.activeElement;
  if (!isErr && fsay && Date.now() - fsay.at < 800 && ae && ae.id === fsay.id && s.length < 100 && /\b(on|off|checked|unchecked)\.?$/i.test(s.trim())) return;
  if (isErr) lcPitchCue("error"); else if (isOk && LC_OK_RE.test(s.trim())) lcPitchCue("success");
  const el = document.getElementById("looscid-live");
  if (!el) return;
  const now = Date.now();
  Looscid.LC_ANN_AT = now;
  /* Round 5 fixes (QA "as 2three1y", Oct 13): a second announcement within a few milliseconds replaced the first before it
     was spoken ("Mastodon and Bluesky were signed out." lost to "Login method added", "Quote dreamed." lost to "Dreamor just
     published"). Messages that arrive within 150 ms of each other are now joined and said as one, in order; the same message
     twice in that window is said once. Still the one announcer, and it still empties itself afterwards. */
  /* Round 6 fixes (QA round 5, Oct 13): two messages 80 to 150 ms apart had the first one said twice ("Liked", then
     "Liked. Like removed."), and three in a row could lose the middle one. Now every message is said exactly once, in
     order: messages wait together until none has arrived for 80 ms (at most 250 ms after the first) and are said as one;
     whatever arrives after that is said next, on its own, once the previous words have had a moment to be heard. */
  const one = String(msg == null ? "" : msg).trim();
  if (!one) return;
  // The same message twice within 150 ms (two parts of the app saying one thing) is said once.
  if (one === Looscid.LC_ANN_LAST && now - Looscid.LC_ANN_LAST_AT <= 150) return;
  Looscid.LC_ANN_LAST = one; Looscid.LC_ANN_LAST_AT = now;
  let q = Looscid.LC_ANN_Q;
  if (!q) q = Looscid.LC_ANN_Q = { first: now, msgs: [] };
  /* Round 7 fixes (QA round 6): a word already waiting was dropped when it came again, so Like tapped 4 times quickly ended
     on "Liked" while the Dream was not liked. Only the same words back to back are one message; a repeat after something
     else (Liked, Like removed, Liked, Like removed) is said again, so the last thing said is always the final state. Each
     waiting message remembers the page it was said on (see lcAnnRoute). */
  const prevQ = q.msgs[q.msgs.length - 1];
  // Round 8: a control's state word ("Liked", "Like removed") carries the control it belongs to (key; else its own words).
  // Round 9 fixes (QA round 8): an error remembers that it is one, so a page change never drops it (see lcAnnRoute). "Could
  // not" counts here too; which tone plays is unchanged.
  if (!prevQ || prevQ.t !== one) q.msgs.push({ t: one, at: now, route: Looscid.LC_ANN_ROUTE || 0, key: kind === "state" ? String(key || one) : "", err: isErr || /\bcould not\b/i.test(one) });
  clearTimeout(Looscid.LC_ANN_WRITE);
  Looscid.LC_ANN_WRITE = setTimeout(lcAnnFlush, Math.max(0, Math.min(80, q.first + 250 - now)));
}
function lcAnnFlush() {
  const q = Looscid.LC_ANN_Q; if (!q || !q.msgs.length) { Looscid.LC_ANN_Q = null; return; }
  // The previous words are still being said: this batch waits its turn (and keeps collecting, in order).
  const wait = (Looscid.LC_ANN_FREE || 0) - Date.now();
  if (wait > 0) { clearTimeout(Looscid.LC_ANN_WRITE); Looscid.LC_ANN_WRITE = setTimeout(lcAnnFlush, wait); return; }
  /* Round 9 fixes (QA round 8): words kept from the page you left ("Like removed") were joined to the new page's own words
     ("Like removed. Commandbar. Type help and press Enter."). They are said as their own message, then the rest. */
  let n = 1; while (n < q.msgs.length && !!q.msgs[n].kept === !!q.msgs[0].kept) n++;
  const batch = q.msgs.slice(0, n), rest = q.msgs.slice(n);
  Looscid.LC_ANN_Q = rest.length ? { first: Date.now(), msgs: rest } : null;
  const el = document.getElementById("looscid-live"); if (!el) return;
  const heard = Looscid.LC_ANN_SAID || (Looscid.LC_ANN_SAID = {});
  batch.forEach(function (m) { if (m.key) heard[m.key] = m.t; });
  const msgs = batch.map(function (m) { return m.t; });
  const text = msgs.length > 1 ? msgs.map(function (m) { return /[.!?\u2026:]$/.test(m) ? m : m + "."; }).join(" ") : msgs[0];
  Looscid.LC_ANN_FREE = Date.now() + Math.min(1500, 400 + text.length * 25);
  clearTimeout(Looscid.LC_ANN_CLEAR);
  /* 2three1y (Oct 12, 5:33 PM): "Looscid, Page is at the bottom like the last element". What was said stayed behind as text
     in #looscid-live, so swiping to the very end read the last announcement (often the page name, "Looscid, page") as a
     stray element. Once it has had time to be spoken, the region is emptied again; it stays the only announcer. */
  const write = function () { el.textContent = text; const said = el.textContent;
    Looscid.LC_ANN_CLEAR = setTimeout(function () { if (el.textContent === said) el.textContent = ""; }, Math.min(12000, 4000 + said.length * 60)); };
  // The same words again (pressing an unavailable button twice) are emptied first, so they are said again.
  if (el.textContent === text) { el.textContent = ""; setTimeout(write, 60); } else write();
  if (rest.length) { clearTimeout(Looscid.LC_ANN_WRITE); Looscid.LC_ANN_WRITE = setTimeout(lcAnnFlush, Math.max(0, Looscid.LC_ANN_FREE - Date.now())); }
}
/* Round 7 fixes (QA round 6): words still waiting their turn were said after you had moved to another page ("Like removed"
   0.35 s after landing on Discover). When the page changes, waiting words from the page you left are dropped, unless they
   were said in the same moment as the move (within 100 ms: a confirmation that comes with the move itself, like "Login
   method added" just before the page changes). Words already written to #looscid-live are never cut, and the new page's own words stay. */
const LC_ANN_KEEP_RE = /\b(dreams?|quote|reply) published\.$/i;
function lcAnnRoute() {
  const now = Date.now();
  const q = Looscid.LC_ANN_Q, old = Looscid.LC_ANN_ROUTE || 0;
  Looscid.LC_ANN_ROUTE = old + 1;
  if (!q || !q.msgs.length) return;
  /* Round 8 fixes (QA round 7): Like then Unlike quickly, then Back, said only "Liked": the waiting "Like removed" was
     dropped with the page, so the last word heard was wrong. A control's state word now survives the move, and only the
     last one for each control is kept (Liked, Like removed, Liked: just "Liked"). "Dream published." (and Quote, Reply)
     is never dropped either. Other waiting words from the page you left still are. */
  /* Round 9 fixes (QA round 8): an error waiting its turn ("Could not save your Dream.") is never dropped either. A kept
     state word that is the same as the last word already said for that control (Like tapped 3 times: "Liked" said, then
     back to Liked) is not said again on the new page. Kept words are said as their own message (see lcAnnFlush). */
  const heard = Looscid.LC_ANN_SAID || {};
  q.msgs = q.msgs.filter(function (m) { return m.route !== old || now - m.at < 100 || m.key || m.err || LC_ANN_KEEP_RE.test(m.t); });
  q.msgs = q.msgs.filter(function (m, i) { return !m.key || !q.msgs.slice(i + 1).some(function (n) { return n.key === m.key; }); });
  q.msgs = q.msgs.filter(function (m) { return !(m.route === old && m.key && heard[m.key] === m.t); });
  q.msgs.forEach(function (m) { if (m.route === old && (m.key || m.err || LC_ANN_KEEP_RE.test(m.t))) m.kept = true; m.route = Looscid.LC_ANN_ROUTE; });
  if (!q.msgs.length) { clearTimeout(Looscid.LC_ANN_WRITE); Looscid.LC_ANN_Q = null; }
}
Looscid.lcAnnRoute = lcAnnRoute;
// Enter from a keyboard or a braille display (which can arrive as
// beforeinput insertParagraph/insertLineBreak instead of keydown Enter).
function useEnterSubmit(onEnter) {
  const cb = useRef(onEnter); cb.current = onEnter;
  const cleanup = useRef(null);
  // Callback ref: attaches when the edit box mounts (even if it appears later).
  return useCallback(function (el) {
    if (cleanup.current) { cleanup.current(); cleanup.current = null; }
    if (!el) return;
    let last = 0;
    const fire = function (e) {
      e.preventDefault();
      const now = Date.now(); if (now - last < 250) return; last = now;
      if (cb.current) cb.current();
    };
    const onKey = function (e) { if (e.key === "Enter" && !e.isComposing && !e.shiftKey) fire(e); };
    const onBefore = function (e) { if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") fire(e); };
    el.addEventListener("keydown", onKey);
    el.addEventListener("beforeinput", onBefore);
    cleanup.current = function () { el.removeEventListener("keydown", onKey); el.removeEventListener("beforeinput", onBefore); };
  }, []);
}
/* --- Profile fields ------------------------------------------------------ */
function updateLocalProfile(current, patch) {
  const base = current || getLocalProfile() || makeLocalProfile();
  const next = Object.assign({}, base, patch, { isLocal: true, isGuest: false });
  if (patch.displayName !== undefined) {
    next.name = next.displayName;
    next.initials = next.displayName.split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase() || "D";
  }
  return applyLocalProfileToMe(saveLocalProfile(next));
}
/* --- Menu pop-up button (borrowed from 2three1y's iOS popover pattern) ------ */
// One pop-up menu for the whole app (round 5): the mini pop-up the Language menu uses.
// A real button (aria-haspopup="menu", aria-expanded) opens a small list right under it:
// menuitemradio with a check for choices, menuitem for actions. Up/Down, Home/End and
// type-ahead move, Enter, Space or braille Enter picks, Escape or Tab closes and focus goes back
// to the button. The last item is always Close (speech "Close <menu>", braille "Close").
// Optional: a search field on top (search: "Search models") and group headings (item.group).
function LcMenu(props) {
  const id = props.id, items = props.items || [], value = props.value, action = props.kind === "action";
  const menuId = props.menuId || id + "-menu", menuName = props.title || props.label || "menu";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [inList, setInList] = useState(true);
  const [q, setQ] = useState("");
  const [place, setPlace] = useState(null);
  const btnRefI = useRef(null), btnRef = props.btnRef || btnRefI, listRef = useRef(null), wrapRef = useRef(null), qRef = useRef(null), ta = useRef({ s: "", at: 0 });
  const ql = q.trim().toLowerCase();
  const shown = items.filter(function (it) { return !ql || (it.name + " " + (it.group || "") + " " + (it.note || "") + " " + (it.words || "")).toLowerCase().indexOf(ql) >= 0; });
  const all = shown.concat([{ id: "__close", name: "Close", close: true }]);
  const current = action ? null : items.find(function (it) { return it.id === value; });
  // #76: opened by a tap, a click, Enter or Space, focus goes to the menu itself, so VoiceOver says only the menu's name.
  // Down or Up (or a swipe) then moves to the items. Opened with Down or Up on the button, it lands on an item as before.
  const [atName, setAtName] = useState(false);
  const openMenu = function (at, byName) {
    const i = typeof at === "number" ? at : Math.max(0, items.findIndex(function (it) { return it.id === value; }));
    setQ(""); setActive(Math.min(i, items.length)); setInList(!props.search); setAtName(!!byName && !props.search); setPlace(null); setOpen(true);
  };
  // Keep the whole menu on screen and above the tab bar. A menu that ran under the bar
  // sent VoiceOver's double-tap to the bar's button instead of the option.
  React.useLayoutEffect(function () {
    if (!open || place) return;
    const w = wrapRef.current, b = btnRef.current, L = w && w.querySelector(".lmenu-list");
    if (!L || !b) return;
    const lim = lcViewLimits(), br = b.getBoundingClientRect(), h = L.scrollHeight;
    const below = lim.bottom - br.bottom - 8, above = br.top - lim.top - 8;
    const up = props.up ? !(above < h && below > above) : (h > below && above > below);
    const room = Math.max(Math.floor(up ? above : below), 132);
    setPlace({ up: up, max: h > room ? room : null });
  }, [open, place]);
  useEffect(function () {
    if (!open || !place) return;
    const w = wrapRef.current, L = w && w.querySelector(".lmenu-list"); if (!L) return;
    const lim = lcViewLimits(), r = L.getBoundingClientRect();
    const d = r.bottom > lim.bottom ? r.bottom - lim.bottom + 8 : (r.top < lim.top ? r.top - lim.top - 8 : 0);
    if (!d) return;
    let sp = w.parentElement;
    while (sp && sp !== document.documentElement) { const s = getComputedStyle(sp); if (/(auto|scroll)/.test(s.overflowY) && sp.scrollHeight > sp.clientHeight) { sp.scrollTop += d; return; } sp = sp.parentElement; }
    window.scrollBy(0, d);
  }, [open, place]);
  useEffect(function () {
    if (!open) return;
    if (props.search && !inList) { if (qRef.current) qRef.current.focus(); return; }
    if (atName) { if (listRef.current) listRef.current.focus(); return; }
    const el = listRef.current && listRef.current.querySelectorAll("[data-mi]")[active];
    if (el) el.focus();
  }, [open, active, inList, atName]);
  useEffect(function () {
    if (!open) return;
    const onDoc = function (e) { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", onDoc, true);
    return function () { document.removeEventListener("pointerdown", onDoc, true); };
  }, [open]);
  // Round 6.6: closing a menu with Escape and choosing with the keyboard play the Soundpack's sounds too (Looscid: unchanged).
  const close = function () { if (btnRef.current) btnRef.current.focus(); setOpen(false); lcPackChime("close"); };
  const choose = function (it) {
    if (!it) return;
    if (it.close) { close(); return; }
    // Build 152 fix: an unavailable item stays put, and says its reason once (its hint, else its note).
    if (it.disabled) { const why = it.hint || (it.note ? lcHintReason(it.note) : ""); if (why) announce(why); return; }
    if (btnRef.current) btnRef.current.focus();
    setOpen(false); lcPackChime("run");
    if (props.onSelect) props.onSelect(it.id, it);
  };
  const typeAhead = function (key) {
    const now = Date.now(); ta.current.s = (now - ta.current.at > 700 ? "" : ta.current.s) + key.toLowerCase(); ta.current.at = now;
    const s = ta.current.s, n = all.length, start = s.length === 1 ? active + 1 : active;
    for (let k = 0; k < n; k++) { const j = (start + k) % n; if (all[j].name.toLowerCase().indexOf(s) === 0) { setActive(j); return; } }
  };
  const onMenuKey = function (e) {
    const n = all.length, k = e.key;
    if (atName && (k === "ArrowDown" || k === "ArrowUp")) { e.preventDefault(); e.stopPropagation(); setAtName(false); return; }
    if (atName && (k === "Enter" || k === " ")) { e.preventDefault(); e.stopPropagation(); return; }
    if (atName && (k === "Home" || k === "End" || k.length === 1)) setAtName(false);
    if (k === "ArrowDown") { e.preventDefault(); e.stopPropagation(); setActive((active + 1) % n); }
    else if (k === "ArrowUp") { e.preventDefault(); e.stopPropagation(); if (props.search && active === 0) setInList(false); else setActive((active - 1 + n) % n); }
    else if (k === "Home") { e.preventDefault(); e.stopPropagation(); setActive(0); }
    else if (k === "End") { e.preventDefault(); e.stopPropagation(); setActive(n - 1); }
    else if (k === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (k === "Tab") { e.preventDefault(); e.stopPropagation(); if (btnRef.current) btnRef.current.focus(); setOpen(false); } // build 150 (#62): Tab closes and focus goes back to the button
    else if (k === "Enter" || k === " ") { e.preventDefault(); e.stopPropagation(); choose(all[active]); }
    else if (k.length === 1 && /\S/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); typeAhead(k); }
  };
  const onSearchKey = function (e) {
    e.stopPropagation();
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(0); setInList(true); }
    else if (e.key === "Enter") { e.preventDefault(); if (shown.length) choose(shown[0]); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") { e.preventDefault(); if (btnRef.current) btnRef.current.focus(); setOpen(false); }
  };
  const labelled = !props.hideLabel && props.label;
  const btnText = props.btnText != null ? props.btnText : (current ? (props.prefix || "") + current.name : (props.placeholder || "Choose"));
  const itemEl = function (it, i) {
    const radio = !action && !it.close;
    // Build 146 (2three1y: names read "Redream ," on VoiceOver): the note and the High-verbosity position, like "2 of 5"
    // (Close is not counted), are joined into one name here, never as separate pieces that leave a dangling comma.
    const counted = all.filter(function (x) { return !x.close; });
    const pos = !it.close && lcVerb() === "high" ? (counted.indexOf(it) + 1) + " of " + counted.length : "";
    // Part 18: a disabled item with a reason is its short name, and the reason is its hint.
    const reasonHint = it.disabled && it.note && !it.close ? lcHintReason(it.note) : null;
    const hint = it.close ? null : (it.hint || reasonHint);
    // Nov 7 2026 (Carter said yes, the May 9 More menu): an item can carry a one-line description (it.desc). It shows under
    // the name and is read as part of the item's name, right after it (never aria-describedby).
    const dsc = it.close || it.exactAria ? "" : (it.desc || "");
    const nm = it.exactAria ? it.aria : it.close ? "Close " + menuName : (reasonHint ? lcNameJoin(it.aria || it.name, dsc, pos) || undefined : (it.note || pos || it.aria || dsc ? lcNameJoin(it.aria || it.name, it.note, dsc, pos) : undefined));
    return lh('li', { key: it.id, "data-mi": "1", role: radio ? "menuitemradio" : "menuitem", "aria-checked": radio ? (it.id === value ? "true" : "false") : undefined,
        "aria-disabled": it.disabled ? "true" : undefined, tabIndex: i === active ? 0 : -1,
        "aria-label": nm, "aria-braillelabel": it.close ? "Close" : undefined,
        className: "lmenu-item" + (i === active ? " act" : "") + (it.close ? " lmenu-close" : "") + (it.danger ? " lmenu-danger" : "") + (props.itemClass && !it.close ? " " + props.itemClass : ""),
        onClick: function () { choose(it); }, onMouseMove: function () { if (active !== i) setActive(i); } },
      radio ? lh('span', { className: "lmenu-check", "aria-hidden": "true" }, it.id === value ? "\u2713" : "") : null,
      lh('span', null, it.name, it.note ? lh('span', { className: "lmenu-note" }, " " + it.note) : null,
        dsc ? lh('span', { className: "lmenu-desc", "aria-hidden": "true" }, dsc) : null));
  };
  // Group headings: each group is role=group, named by its heading.
  const body = [];
  let gi = 0;
  if (shown.some(function (it) { return it.group; })) {
    const order = []; const byG = {};
    shown.forEach(function (it) { const g = it.group || "Other"; if (!byG[g]) { byG[g] = []; order.push(g); } byG[g].push(it); });
    let idx = 0;
    order.forEach(function (g) {
      const gid = menuId + "-g" + (gi++);
      // Round 7.14: the group is a div inside a role=none list item (a list item can't be a group), same names and order.
      body.push(lh('li', { key: gid, role: "none", className: "lmenu-grp" }, lh('div', { role: "group", "aria-labelledby": gid + "-h" },
        lh('div', { id: gid + "-h", className: "lmenu-grp-h", role: "presentation" }, g),
        lh('ul', { role: "none", className: "lmenu-ul" }, byG[g].map(function (it) { return itemEl(it, idx++); })))));
    });
    // flat order must match `all`: rebuild it group by group
    all.splice(0, all.length - 1);
    order.forEach(function (g) { byG[g].forEach(function (it) { all.splice(all.length - 1, 0, it); }); });
    body.push(itemEl(all[all.length - 1], all.length - 1));
  } else all.forEach(function (it, i) { body.push(itemEl(it, i)); });
  return lh('div', { className: "lmenu" + (props.inline ? " lmenu-inline" : "") + (props.align === "right" ? " lmenu-right" : "") + (props.className ? " " + props.className : ""), ref: wrapRef, style: props.style },
    labelled ? lh('span', { id: id + "-label", className: "lmenu-label" }, props.label) : null,
    lh('button', { id: id, ref: btnRef, type: "button", className: props.btnClass || "lmenu-btn", "aria-haspopup": "menu", "aria-expanded": open ? "true" : "false",
        "aria-controls": open ? menuId : undefined, "aria-labelledby": labelled ? id + "-label " + id : undefined, "aria-label": labelled ? undefined : props.btnLabel,
        "aria-braillelabel": props.btnBraille, "aria-disabled": props.disabled ? "true" : undefined,
        // Build 152 fix: an unavailable menu button stays findable (aria-disabled, not native disabled), opens nothing and says why once.
        onClick: function () { if (props.disabled) { const why = props.disabledWhy || props.btnHint; if (why) announce(why); return; } open ? setOpen(false) : openMenu(undefined, true); },
        onKeyDown: function (e) { if (props.disabled && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); return; } if (e.key === "ArrowDown") { e.preventDefault(); openMenu(props.search ? undefined : 0); } else if (e.key === "ArrowUp") { e.preventDefault(); openMenu(items.length - 1); } } },
      typeof btnText === "string" ? lh('span', null, btnText) : btnText,
      props.noCaret ? null : lh('span', { className: "lmenu-caret", "aria-hidden": "true" }, open ? "\u25B4" : "\u25BE")),
    open && lh('div', { className: "lmenu-list" + ((place ? place.up : props.up) ? " lmenu-up" : ""), style: place && place.max ? { maxHeight: place.max + "px" } : undefined },
      props.search ? lh('input', { ref: qRef, type: "search", className: "lmenu-search", "aria-label": props.search, placeholder: props.search, value: q, enterKeyHint: "go",
        "aria-controls": menuId, onChange: function (e) { const v = e.target.value; setQ(v); setActive(0); lcAnnounceCount(v, items.filter(function (it) { return (it.name + " " + (it.group || "") + " " + (it.note || "") + " " + (it.words || "")).toLowerCase().indexOf(v.trim().toLowerCase()) >= 0; }).length, "match", "matches"); }, onKeyDown: onSearchKey }) : null,
      lh('ul', { id: menuId, role: "menu", ref: listRef, className: "lmenu-ul", "aria-label": menuName, tabIndex: -1, "data-lc-name-focus": "1", onKeyDown: onMenuKey,
        onFocus: function (e) { if (!atName || e.target === listRef.current) return; const els = Array.prototype.slice.call(listRef.current.querySelectorAll("[data-mi]")), j = els.indexOf(e.target.closest("[data-mi]")); if (j >= 0) setActive(j); setAtName(false); } }, body)));
}
// Build 152 fix (2three1y, Oct 12 6:52 PM: "Why does the Network picker open the Create tab?"): the page used to scroll
// on underneath the bottom tab bar. When VoiceOver (or the keyboard) moved to a control, like a Networks checkbox,
// it was brought only just into view, which could be behind the tab bar, and VoiceOver's double tap landed on the
// tab bar's middle button, Create. Now the page's scrolling area ends at the top of the tab bar, so nothing can sit
// under it. The tab bar's height is measured (it changes with the safe area and text size) and kept in --lc-bnav-h.
function lcBnavRoom() {
  if (Looscid.LC_BNAV_ROOM) return; Looscid.LC_BNAV_ROOM = true;
  let raf = 0, last = -1;
  const measure = function () {
    raf = 0; const app = document.querySelector(".app"); if (!app) return;
    const nav = app.querySelector(".bnav"); let h = 0;
    if (nav && nav.getClientRects().length) { const r = nav.getBoundingClientRect(), a = app.getBoundingClientRect(); h = Math.max(0, Math.round(a.bottom - r.top)); if (h > a.height / 2) h = 0; }
    if (h === last && app.classList.contains("lc-bnav-room") === h > 0) return; last = h;
    app.style.setProperty("--lc-bnav-h", h + "px"); app.classList.toggle("lc-bnav-room", h > 0);
  };
  const soon = function () { if (!raf) raf = requestAnimationFrame(measure); };
  measure();
  if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(soon); const app = document.querySelector(".app"); if (app) ro.observe(app); Looscid.LC_BNAV_RO = ro; }
  if (typeof MutationObserver !== "undefined") new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("resize", soon); if (window.visualViewport) window.visualViewport.addEventListener("resize", soon);
  window.addEventListener("looscid:a11y", soon);
}
Looscid.lcBnavRoom = lcBnavRoom;
// The part of the screen a pop-up can use: below any fixed header, above the bottom tab bar.
function lcViewLimits() {
  const vv = window.visualViewport, H = vv ? vv.height : window.innerHeight;
  let bottom = H;
  const nav = document.querySelector(".bnav");
  if (nav) { const r = nav.getBoundingClientRect(); if (r.height && r.top < bottom && !nav.closest("[inert]")) bottom = r.top; }
  return { top: 0, bottom: bottom };
}
// Result counts for search fields go through the one polite live region, after typing pauses.
Looscid.LC_COUNT_T = null;
function lcAnnounceCount(q, n, one, many) { clearTimeout(Looscid.LC_COUNT_T); if (!String(q || "").trim()) return; Looscid.LC_COUNT_T = setTimeout(function () { announce(n === 0 ? "No " + many : n + " " + (n === 1 ? one : many)); }, 450); }
// Kept for the older call sites (LooscidID): the same component.
function MenuPopupButton(props) { return lh(LcMenu, props); }
/* --- LooscidID: identity store and Nostr ------------------------------------
   Everything here stays on this device. Dreams on Nostr (Round 6.4) live in js/nostr.js:
   it talks only to the relays in your list, and only when you have a key or a public key set. */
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
/* Login methods linked to this LooscidID (public identifiers only; one ID, many logins).
   Secrets never live here: a Nostr key made on this device is kept under its own key,
   and network sessions/tokens under looscid_sessions, all on this device only. */
const LID_METHODS_KEY = "looscid_signin_methods";
Looscid.LID_METHODS_KEY = LID_METHODS_KEY;
const LID_SESSIONS_KEY = "looscid_sessions";
Looscid.LID_SESSIONS_KEY = LID_SESSIONS_KEY;
function getMethods() {
  try { const m = JSON.parse(localStorage.getItem(LID_METHODS_KEY) || "null"); if (Array.isArray(m)) return m; } catch (e) {}
  const idn = getIdentity(); const list = [];
  if (idn && idn.provider === "nostr") list.push({ id: "nostr:" + (idn.npub || idn.pubkey), provider: "nostr", publicId: idn.npub || idn.pubkey, how: idn.method === "nip07" ? "signer extension" : "key on this device", nostrMethod: idn.method, at: idn.at || Date.now() });
  try { localStorage.setItem(LID_METHODS_KEY, JSON.stringify(list)); } catch (e) {}
  return list;
}
function saveMethods(list) { try { localStorage.setItem(LID_METHODS_KEY, JSON.stringify(list)); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid-methods")); return list; }
function addMethod(m) {
  const id = m.provider + ":" + m.publicId;
  const list = getMethods().filter(function (x) { return x.provider !== m.provider; }); // one login per network
  list.push(Object.assign({ id: id, at: Date.now() }, m));
  logActivity((PROVIDER_NAMES[m.provider] || m.provider) + " login added");
  return saveMethods(list);
}
// Recent security activity, kept only on this device (Account > Security).
const LID_ACTIVITY_KEY = "looscid_security_activity";
Looscid.LID_ACTIVITY_KEY = LID_ACTIVITY_KEY;
function getActivity() { try { return JSON.parse(localStorage.getItem("looscid_security_activity") || "[]"); } catch (e) { return []; } }
function logActivity(what) { try { const l = getActivity(); l.unshift({ at: Date.now(), what: what }); localStorage.setItem("looscid_security_activity", JSON.stringify(l.slice(0, 20))); } catch (e) {} }
function getSessions() { try { return JSON.parse(localStorage.getItem(LID_SESSIONS_KEY) || "{}"); } catch (e) { return {}; } }
// Security pass 4/6: with a passcode on your Nostr key, the tokens are sealed to that key before they're written
// (js/nostr.js sealSessionsNow). If the Nostr tools aren't loaded yet, they're sealed a moment later (sealSessions).
// getSessions() then has no tokens in it; Looscid.lcNostr.openSessions() gives them back while the key is unlocked.
function setSession(provider, data) {
  const s = getSessions(); if (data) s[provider] = data; else delete s[provider];
  const N = Looscid.lcNostr; let sealed = null;
  try { sealed = N && N.sealSessionsNow ? N.sealSessionsNow(s) : null; } catch (e) {}
  try { localStorage.setItem(LID_SESSIONS_KEY, JSON.stringify(sealed || s)); } catch (e) {}
  if (!sealed && data && N && N.sealSessions) N.sealSessions();
}
function removeMethod(id) {
  const m = getMethods().find(function (x) { return x.id === id; });
  // Build 152 fix: js/nostr.js dropKey removes the key and releases the Mastodon/Bluesky sign-ins sealed to it.
  if (m && m.provider === "nostr") { if (Looscid.lcNostr && Looscid.lcNostr.dropKey) Looscid.lcNostr.dropKey(); setStoredNostrSk(null); try { localStorage.removeItem(LID_IDENTITY_KEY); } catch (e) {} }
  if (m) { setSession(m.provider, null); logActivity((PROVIDER_NAMES[m.provider] || m.provider) + " login removed"); }
  return saveMethods(getMethods().filter(function (x) { return x.id !== id; }));
}
const PROVIDER_NAMES = { nostr: "Nostr", activitypub: "Mastodon & fediverse", atproto: "Bluesky", pubky: "Pubky", funkwhale: "Funkwhale", hubzilla: "Hubzilla" };
Looscid.PROVIDER_NAMES = PROVIDER_NAMES;
function setStoredNostrSk(hex) { try { if (hex) { localStorage.setItem(LID_NOSTR_SK_KEY, hex); localStorage.removeItem("looscid_nostr_ncryptsec"); } else { localStorage.removeItem(LID_NOSTR_SK_KEY); localStorage.removeItem("looscid_nostr_ncryptsec"); } } catch (e) {} try { window.dispatchEvent(new Event("looscid-nostr")); } catch (e) {} }
function signOutIdentity() { const m = getMethods().find(function (x) { return x.provider === "nostr"; }); if (m) removeMethod(m.id); else { setStoredNostrSk(null); setIdentity(null); } }
// Round 6.4: nostr-tools is vendored (js/vendor, see its README) and loaded by js/nostr.js only when
// a Nostr feature is used. No CDN.
function loadNostrTools() {
  // Oct 12 fix: always ask js/nostr.js, which checks every part is there (an older copy without nip17 no longer counts).
  return Looscid.lcNostr ? Looscid.lcNostr.load() : Promise.reject(new Error("load"));
}
function lcNostrSignedOut(gone) { const N = Looscid.lcNostr; return N && N.signedOutText ? N.signedOutText(gone) : ""; }
function lcNostrToolsMsg(e) { return Looscid.lcNostr && Looscid.lcNostr.toolsMsg ? Looscid.lcNostr.toolsMsg(e) : "Couldn't load the Nostr tools. Reload Looscid, then try again."; }
function bytesToHex(b) { return Array.from(b, function (x) { return x.toString(16).padStart(2, "0"); }).join(""); }
function hexToBytes(hex) { const out = new Uint8Array(hex.length / 2); for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16); return out; }
function shortNpub(npub) { return npub ? npub.slice(0, 12) + "\u2026" + npub.slice(-6) : ""; }
function identityLabel(idn) {
  if (!idn) return "Local profile on this device";
  if (idn.provider === "nostr") return "Nostr, " + (idn.method === "nip07" ? "signer extension" : "key on this device") + ", " + shortNpub(idn.npub || idn.pubkey);
  return idn.provider;
}
// Security pass (Oct 2026): the passcode fields for a Nostr key, used when creating, entering or locking a key.
// A passcode is the default; "Save without a passcode" is an explicit choice with a plain warning.
function LcPassFields({ id, pass, setPass, pass2, setPass2, noPass, setNoPass, label, existing }) {
  // existing: a pasted key that is already locked (ncryptsec1...): one field, its own passcode.
  if (existing) return lh(React.Fragment, null,
    lh('label', { htmlFor: id + "-pass", className: "lid-label" }, "Passcode for this key"),
    lh('input', { id: id + "-pass", className: "inp", type: "password", autoComplete: "current-password", autoCapitalize: "off", spellCheck: false, value: pass, onChange: function (e) { setPass(e.target.value); } }),
    lh('p', { className: "lid-help", id: id + "-pass-d" }, "This key is already locked. Type the passcode you locked it with. It stays locked with that passcode on this device."));
  return lh(React.Fragment, null,
    !noPass && lh(React.Fragment, null,
      lh('label', { htmlFor: id + "-pass", className: "lid-label" }, label || "Passcode"),
      lh('input', { id: id + "-pass", className: "inp", type: "password", autoComplete: "new-password", autoCapitalize: "off", spellCheck: false, value: pass, onChange: function (e) { setPass(e.target.value); } }),
      lh('p', { className: "lid-help", id: id + "-pass-d" }, "At least 8 characters. Four short words work well, like: blue lamp river jump. Your key is saved locked with it, and Looscid asks for it once each time you open it, before you Dream."),
      lh('label', { htmlFor: id + "-pass2", className: "lid-label" }, "Type the passcode again"),
      lh('input', { id: id + "-pass2", className: "inp", type: "password", autoComplete: "new-password", autoCapitalize: "off", spellCheck: false, value: pass2, onChange: function (e) { setPass2(e.target.value); } })),
    setNoPass && lh('label', { className: "lc-radio" + (noPass ? " on" : "") },
      lh('input', { type: "checkbox", id: id + "-nopass", checked: !!noPass, onChange: function () { setNoPass(!noPass); } }),
      lh('span', null, "Save my key without a passcode (not recommended)")),
    noPass && lh('p', { className: "lid-warn", id: id + "-nopass-w" }, "Without a passcode, your key sits unlocked in this browser's storage. Anything that runs on this site, or anyone with your unlocked phone, could copy it, and a Nostr key can never be changed. You can add a passcode later in Settings, LooscidID, Keys and IDs."));
}
// The check behind those fields: returns what's wrong in plain words, or null. field: which input to focus.
function lcPassCheck(pass, pass2, noPass) {
  if (noPass) return null;
  const N = Looscid.lcNostr, bad = N && N.passcodeProblem ? N.passcodeProblem(pass) : (pass ? null : "Type a passcode first.");
  if (bad) return { t: bad, field: "pass" };
  if (pass !== pass2) return { t: "The two passcodes don't match. Type them again.", field: "pass2" };
  return null;
}
Looscid.LcPassFields = LcPassFields; Looscid.lcPassCheck = lcPassCheck;
// Show-key secure field (password type, Show key toggle). Never logged.
function SecretField({ id, label, value, onChange, readOnly, describedBy, inputRef }) {
  const [shown, setShown] = useState(false);
  return lh(React.Fragment, null,
    lh('label', { htmlFor: id, className: "lid-label" }, label),
    lh('div', { className: "lid-secret" },
      lh('input', { id: id, ref: inputRef, className: "inp", type: shown ? "text" : "password", value: value, readOnly: !!readOnly, autoComplete: "off", spellCheck: false,
        autoCapitalize: "off", onChange: onChange ? function (e) { onChange(e.target.value); } : undefined }),
      lh('button', { type: "button", className: "btn bgb", 'aria-pressed': shown ? "true" : "false", 'aria-controls': id,
        onClick: function () { setShown(!shown); } }, "Show key")));
}
/* Nov 9 2026 (UI audit, top 10 #4; Carter's rule: you become a Dreamor when you make a key): making a LooscidID is ONE
   flow now. Before, "Create a LooscidID" made a profile with no key, the next screen said "No Nostr key yet", and the key
   lived on a jargon page (nsec, relays), so new people thought they were done but nothing reached Rem. Now the same
   button asks for a passcode, makes the profile AND the key together, then shows the key once to save. Focus goes to
   each step's heading, never to the top of the page. Used by Settings, LooscidID (the Guest card), the composer's Guest
   gate, the logged-out question and the "make a key to do this" prompts (Looscid.lcMakeIdNow). */
function LcMakeId({ onDone, onCancel, idPrefix, level }) {
  const pre = idPrefix || "mk", H = level === 3 ? "h3" : "h2";
  const [pass, setPass] = useState(""); const [pass2, setPass2] = useState(""); const [noPass, setNoPass] = useState(false);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [made, setMade] = useState(null);
  const focus = function (id) { setTimeout(function () { const el = document.getElementById(id); if (el) el.focus(); }, 60); };
  useEffect(function () { focus(pre + "-h"); }, []);
  useEffect(function () { if (made) focus(pre + "-save-h"); }, [made]);
  const fail = function (t, field) { setMsg(t); announce(t, "error"); setBusy(false); if (field) focus(pre + "-" + field); };
  const make = async function () {
    if (busy) return;
    const bad = lcPassCheck(pass, pass2, noPass); if (bad) return fail(bad.t, bad.field);
    const N = Looscid.lcNostr; if (!N || !N.createKey) return fail("Couldn't load the key maker. Check your connection and try again.");
    setBusy(true); setMsg("");
    try { if (N.load) await N.load(); } catch (e) { return fail("Couldn't load the key maker. Check your connection and try again."); }
    lcCreateLooscidID(true); // the profile first (quietly), then the key, so nothing is ever a LooscidID without a key
    const r = await N.createKey(noPass ? "" : pass, { noPasscode: noPass });
    if (r.err) return fail(r.err, r.field ? "pass" : null);
    setPass(""); setPass2(""); setBusy(false);
    setMade({ nsec: r.nsec, npub: r.npub, locked: !noPass });
  };
  if (made) return lh('section', { className: "lc-card lc-makeid", "aria-labelledby": pre + "-save-h", style: { padding: 14, margin: "8px 0 12px" } },
    lh(H, { id: pre + "-save-h", tabIndex: -1 }, "Save your secret key"),
    lh('p', { className: "lid-warn" }, "This key is your LooscidID. If you lose this device, the key is the only way back in, and nobody can reset it, not even me. Save it now in your Passwords app or another safe place. I show it only this once."),
    lh(SecretField, { id: pre + "-nsec", label: "Your secret key", value: made.nsec, readOnly: true }),
    lh('div', { className: "lid-actions" },
      lh('button', { type: "button", className: "btn bgb", onClick: function () {
        if (navigator.clipboard) navigator.clipboard.writeText(made.nsec).then(function () { announce("Secret key copied."); }, function () { announce("Couldn't copy. Use Show key and copy it yourself."); });
        else announce("Couldn't copy. Use Show key and copy it yourself."); } }, "Copy key"),
      lh('button', { type: "button", id: pre + "-done", className: "btn bp", onClick: function () {
        setMade(null); announce("You're a Dreamor now. Your Dreams go to Rem, and you can like, follow and reply.");
        if (onDone) onDone(); } }, "I saved my key")));
  return lh('section', { className: "lc-card lc-makeid", "aria-labelledby": pre + "-h", style: { padding: 14, margin: "8px 0 12px" } },
    lh(H, { id: pre + "-h", tabIndex: -1 }, "Make your LooscidID"),
    lh('p', null, "Your LooscidID is your account on Looscid. It's a secret key that I make right here on your device, with no email and no phone number. You need it to Dream, reply, like and follow."),
    lh('p', null, "Pick a passcode to lock the key. You type it once each time you open Looscid."),
    lh(LcPassFields, { id: pre, pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2, noPass: noPass, setNoPass: setNoPass }),
    msg && lh('p', { className: "lid-err" }, msg),
    lh('div', { className: "lid-actions" },
      lh('button', { type: "button", id: pre + "-go", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : make }, busy ? "Making your LooscidID" : "Create my LooscidID"),
      onCancel && lh('button', { type: "button", className: "btn bgb", onClick: onCancel }, "Not now")));
}
/* Opens LcMakeId on the LooscidID screen from anywhere (a "make a key to do this" prompt, the logged-out question). */
function lcMakeIdNow(navigate) { Looscid.LC_LID_MAKE = true; if (navigate) navigate("settings_account"); else if (Looscid.LC_NAV) Looscid.LC_NAV("settings_account"); }
Object.assign(Looscid, { LcMakeId, lcMakeIdNow });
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
    lh('h3', { className: "lid-sub", tabIndex: -1, ref: savedHead }, "Save your secret key now"),
    lh('p', { className: "lid-warn", id: "lid-nsec-warn" }, "This is the only key to your LooscidID. Anyone who has it can Dream as you, and if you lose it nobody can get it back. Save it in a password manager now. Looscid shows it only this once and keeps it only on this device."),
    lh(SecretField, { id: "lid-nsec-new", label: "Your secret key (nsec)", value: created.nsec, readOnly: true, describedBy: "lid-nsec-warn" }),
    lh('p', { className: "lid-help" }, "Your public key (npub), safe to share: ", lh('span', { className: "lid-mono" }, created.npub)),
    lh('div', { className: "lid-actions" },
      lh('button', { type: "button", className: "btn bgb", onClick: function () {
        if (navigator.clipboard) navigator.clipboard.writeText(created.nsec).then(function () { announce("Secret key copied"); }, function () { announce("Couldn't copy. Use Show key and copy it yourself."); });
      } }, "Copy key"),
      lh('button', { type: "button", className: "btn bp", onClick: function () { const lk = created.locked, so = created.signedOut ? " " + created.signedOut : ""; setCreated(null); announce("Your LooscidID is ready" + (so ? "." + so : "")); onDone((lk ? "Your LooscidID is ready. Your key is saved only on this device, locked with your passcode." : "Your LooscidID is ready. Your key is saved only on this device, without a passcode.") + so); } }, "I saved my key")));

  // Build 152 fix: replacing a locked key signs out the sign-ins sealed to it; say so before anything is replaced.
  const replaceWarn = Looscid.lcNostr && Looscid.lcNostr.forgetWarning ? Looscid.lcNostr.forgetWarning(true) : "";
  return lh('div', { className: "lid-panel" },
    replaceWarn && lh('p', { className: "lid-warn", id: "lid-replace-warn" }, replaceWarn),
    lh('p', { className: "lid-help" }, "Nostr is a powerful way of communication, and your key works everywhere Nostr is supported."),
    hasExt
      ? lh('button', { type: "button", className: "btn bp lid-wide", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : useExtension }, "Login with my Nostr signer extension")
      : lh('p', { className: "lid-help" }, "No Nostr signer extension was found in this browser. A signer extension, like Alby or nos2x, keeps your key safest. You can also create a key on this device."),
    step !== "create"
      ? lh('button', { type: "button", className: "btn " + (hasExt ? "bgb" : "bp") + " lid-wide", "aria-disabled": busy ? "true" : undefined, onClick: function () { if (busy) return;  setStep("create"); setShowPaste(false); setMsg(""); setTimeout(function () { const el = document.getElementById("lid-new-pass"); if (el) el.focus(); }, 30); } }, "Create a new key on this device")
      : lh('div', { className: "lid-pastebox", role: "group", "aria-label": "Create a new key" },
          lh(LcPassFields, { id: "lid-new", pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2, noPass: noPass, setNoPass: setNoPass, label: "Choose a passcode for your key" }),
          lh('div', { className: "lid-actions" },
            lh('button', { type: "button", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : createKey }, "Create key"),
            lh('button', { type: "button", className: "btn bgb", onClick: function () { setStep(null); setPass(""); setPass2(""); setNoPass(false); setMsg(""); } }, "Cancel"))),
    lh('button', { type: "button", className: "lid-disclose", 'aria-expanded': showPaste ? "true" : "false", 'aria-controls': "lid-paste",
      onClick: function () { setShowPaste(!showPaste); setStep(null); } }, "I already have a key (last resort)"),
    lh('div', { id: "lid-paste", className: "lid-pastebox", hidden: !showPaste },
      lh('p', { className: "lid-warn", id: "lid-paste-warn" }, "Warning: pasting your secret key into any website is the most common way Nostr accounts get stolen. Use a signer extension if you can. If you continue, your key stays only on this device and is never sent anywhere."),
      lh(SecretField, { id: "lid-nsec-paste", label: "Enter nsec key", value: paste, onChange: setPaste, describedBy: "lid-paste-warn", inputRef: pasteRef }),
      lh(LcPassFields, { id: "lid-paste", pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2, noPass: noPass, setNoPass: setNoPass, label: "Choose a passcode for your key" , existing: /^\s*ncryptsec1/i.test(paste) }),
      lh('button', { type: "button", className: "btn bgb lid-wide", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : usePasted }, "Continue to setup")),
    msg && lh('p', { className: "lid-err" }, msg));
}
/* --- Mastodon / fediverse: real OAuth 2 with PKCE, all in the browser ------- */
const LID_OAUTH_PENDING = "looscid_oauth_pending";
Looscid.LID_OAUTH_PENDING = LID_OAUTH_PENDING;
function b64url(bytes) { let s = ""; bytes.forEach(function (b) { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function randomToken(n) { const a = new Uint8Array(n || 32); crypto.getRandomValues(a); return b64url(a); }
async function pkceChallenge(verifier) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)); return b64url(new Uint8Array(d)); }
function appRedirectUri() { return location.origin + location.pathname; }
function normalizeHost(v) { v = (v || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^@?[^@]*@/, ""); return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(v) ? v : null; }
async function startMastodonLogin(hostInput, from) {
  const host = normalizeHost(hostInput);
  if (!host) throw new Error("Type your server, like mastodon.social.");
  const redirect = appRedirectUri();
  // Mastodon 4.3+ has a "profile" scope that only reads your public profile; older servers and
  // Friendica, GoToSocial, Akkoma and Pleroma get "read:accounts". Never any email scope.
  let scope = "read:accounts";
  try { const mr = await fetch("https://" + host + "/.well-known/oauth-authorization-server"); if (mr.ok) { const meta = await mr.json(); if (meta && Array.isArray(meta.scopes_supported) && meta.scopes_supported.indexOf("profile") >= 0) scope = "profile"; } } catch (e) {}
  const body = new URLSearchParams({ client_name: "Looscid", redirect_uris: redirect, scopes: scope, website: redirect });
  let app;
  try { const r = await fetch("https://" + host + "/api/v1/apps", { method: "POST", body: body }); if (!r.ok) throw new Error(); app = await r.json(); }
  catch (e) { throw new Error("Couldn't reach " + host + ", or it doesn't accept new apps. Check the server name."); }
  if (!app || !app.client_id) throw new Error(host + " didn't register Looscid. Try again.");
  const verifier = randomToken(48), state = randomToken(16);
  try { localStorage.setItem(LID_OAUTH_PENDING, JSON.stringify({ provider: "activitypub", host: host, client_id: app.client_id, client_secret: app.client_secret, verifier: verifier, state: state, redirect: redirect, scope: scope, from: from || "account", at: Date.now() })); } catch (e) {}
  const q = new URLSearchParams({ response_type: "code", client_id: app.client_id, redirect_uri: redirect, scope: scope, state: state, code_challenge: await pkceChallenge(verifier), code_challenge_method: "S256" });
  location.assign("https://" + host + "/oauth/authorize?" + q.toString());
}
// Funkwhale (music and podcasts): its own OAuth2 apps. Looscid asks only for "read:libraries" and
// never for the profile scope, because Funkwhale's read:profile includes your email address.
async function startFunkwhaleLogin(hostInput, from) {
  const host = normalizeHost(hostInput); if (!host) throw new Error("Type your Funkwhale server, like open.audio.");
  const redirect = appRedirectUri(), scope = "read:libraries";
  let app;
  try { const r = await fetch("https://" + host + "/api/v1/oauth/apps/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Looscid", redirect_uris: redirect, scopes: scope }) }); if (!r.ok) throw new Error(); app = await r.json(); }
  catch (e) { throw new Error("Couldn't reach " + host + ", or it doesn't accept new apps. Check the server name."); }
  if (!app || !app.client_id) throw new Error(host + " didn't register Looscid. Try again.");
  const verifier = randomToken(48), state = randomToken(16);
  try { localStorage.setItem(LID_OAUTH_PENDING, JSON.stringify({ provider: "funkwhale", host: host, client_id: app.client_id, client_secret: app.client_secret, verifier: verifier, state: state, redirect: redirect, scope: scope, from: from || "account", at: Date.now() })); } catch (e) {}
  const q = new URLSearchParams({ response_type: "code", client_id: app.client_id, redirect_uri: redirect, scope: scope, state: state, code_challenge: await pkceChallenge(verifier), code_challenge_method: "S256" });
  location.assign("https://" + host + "/authorize?" + q.toString());
}
// Hubzilla: OAuth2 with a client you add in your hub (Settings, OAuth2 apps). No email needed by Looscid.
async function startHubzillaLogin(hostInput, clientId, clientSecret, from) {
  const host = normalizeHost(hostInput); if (!host) throw new Error("Type your hub, like hub.example.org.");
  if (!String(clientId || "").trim()) throw new Error("Type the client ID from your hub's OAuth2 apps page.");
  const redirect = appRedirectUri(), state = randomToken(16), verifier = randomToken(48);
  try { localStorage.setItem(LID_OAUTH_PENDING, JSON.stringify({ provider: "hubzilla", host: host, client_id: clientId.trim(), client_secret: String(clientSecret || "").trim(), verifier: verifier, state: state, redirect: redirect, scope: "", from: from || "account", at: Date.now() })); } catch (e) {}
  const q = new URLSearchParams({ response_type: "code", client_id: clientId.trim(), redirect_uri: redirect, state: state, code_challenge: await pkceChallenge(verifier), code_challenge_method: "S256" });
  location.assign("https://" + host + "/authorize?" + q.toString());
}
const LID_OAUTH_NAMES = { activitypub: "Mastodon", funkwhale: "Funkwhale", hubzilla: "Hubzilla" };
Looscid.LID_OAUTH_NAMES = LID_OAUTH_NAMES;
async function lidOAuthIdentity(p, token) {
  const H = { Authorization: "Bearer " + token };
  if (p.provider === "activitypub") {
    const vr = await fetch("https://" + p.host + "/api/v1/accounts/verify_credentials", { headers: H });
    const acct = await vr.json(); if (!vr.ok || !acct.username) throw new Error("verify");
    return "@" + acct.username + "@" + p.host;
  }
  if (p.provider === "funkwhale") {
    // Without the profile scope there is no "who am I" call; your own libraries carry your handle when you have one.
    try { const r = await fetch("https://" + p.host + "/api/v1/libraries/?scope=me", { headers: H }); const j = await r.json(); const a = j && j.results && j.results[0] && j.results[0].actor; if (a && a.full_username) return "@" + a.full_username; } catch (e) {}
    return "Funkwhale account on " + p.host;
  }
  try { const r = await fetch("https://" + p.host + "/api/account/verify_credentials", { headers: H }); const j = await r.json(); if (r.ok && (j.screen_name || j.name)) return "@" + (j.screen_name || j.name) + "@" + p.host; } catch (e) {}
  return "Hubzilla channel on " + p.host;
}
// Runs once at startup: finishes a Mastodon login when we come back with ?code=&state=.
Looscid.oauthReturn = null;
async function finishOAuthIfReturning() {
  const params = new URLSearchParams(location.search);
  const code = params.get("code"), state = params.get("state"), err = params.get("error");
  let pending = null; try { pending = JSON.parse(localStorage.getItem(LID_OAUTH_PENDING) || "null"); } catch (e) {}
  if (!pending || (!code && !err) || state !== pending.state) return null;
  try { localStorage.removeItem(LID_OAUTH_PENDING); } catch (e) {}
  history.replaceState(null, "", location.pathname + location.hash);
  const prov = pending.provider || "activitypub", pname = LID_OAUTH_NAMES[prov] || "Fediverse";
  if (err || !code) return { ok: false, from: pending.from, msg: pname + " login was cancelled. Nothing was linked." };
  try {
    const tokenUrl = prov === "funkwhale" ? "https://" + pending.host + "/api/v1/oauth/token/" : prov === "hubzilla" ? "https://" + pending.host + "/token" : "https://" + pending.host + "/oauth/token";
    const tr = await fetch(tokenUrl, { method: "POST", body: new URLSearchParams({ grant_type: "authorization_code", code: code, client_id: pending.client_id, client_secret: pending.client_secret || "", redirect_uri: pending.redirect, code_verifier: pending.verifier, scope: pending.scope || "read:accounts" }) });
    const tok = await tr.json(); if (!tr.ok || !tok.access_token) throw new Error("token");
    const handle = await lidOAuthIdentity(Object.assign({ provider: prov }, pending), tok.access_token);
    setSession(prov, { host: pending.host, handle: handle, token: tok.access_token });
    addMethod({ provider: prov, publicId: handle, how: "linked" });
    return { ok: true, from: pending.from, msg: pname + " linked as " + handle + "." };
  } catch (e) { return { ok: false, from: pending.from, msg: "Couldn't finish logging in with " + pending.host + ". Nothing was linked. Try again." }; }
}
// Start finishing a Mastodon login the moment the app loads (the URL carries ?code=).
Looscid.oauthReturn = finishOAuthIfReturning();
function useOAuthReturn(from, cb) {
  useEffect(function () {
    let alive = true;
    if (!Looscid.oauthReturn) Looscid.oauthReturn = finishOAuthIfReturning();
    Looscid.oauthReturn.then(function (r) { if (alive && r && (!from || r.from === from) && !r.used) { r.used = true; announce(r.ok ? "Login method added" : r.msg); cb(r); } });
    return function () { alive = false; };
  }, []);
}
function MastodonPanel({ onDone, from }) {
  const [host, setHost] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const go = async function () {
    setBusy(true); setMsg("");
    try { await startMastodonLogin(host, from); } catch (e) { setMsg(e.message); announce(e.message); setBusy(false); }
  };
  const ref = useEnterSubmit(go);
  return lh('div', { className: "lid-panel" },
    lh('p', { className: "lid-help" }, "Log in with Mastodon or another server that speaks the Mastodon API: Friendica, GoToSocial, Akkoma or Pleroma. You'll go to your server to approve Looscid, then come straight back. Looscid only asks to read your public profile. Your server may have your email; Looscid never sees it."),
    lh('label', { htmlFor: "lid-masto-host", className: "lid-label" }, "Your server"),
    lh('input', { id: "lid-masto-host", ref: ref, className: "inp", type: "text", inputMode: "url", autoCapitalize: "off", spellCheck: false, placeholder: "mastodon.social", value: host, onChange: function (e) { setHost(e.target.value); } }),
    lh('button', { type: "button", className: "btn bp lid-wide", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : go }, busy ? "Opening your server\u2026" : "Continue to your server"),
    msg && lh('p', { className: "lid-err" }, msg));
}
function LidOAuthPanel({ kind, from }) {
  const [host, setHost] = useState(""), [cid, setCid] = useState(""), [sec, setSec] = useState("");
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const go = async function () {
    setBusy(true); setMsg("");
    try { if (kind === "funkwhale") await startFunkwhaleLogin(host, from); else await startHubzillaLogin(host, cid, sec, from); }
    catch (e) { setMsg(e.message); announce(e.message); setBusy(false); }
  };
  const ref = useEnterSubmit(go);
  const fw = kind === "funkwhale";
  return lh('div', { className: "lid-panel" },
    lh('p', { className: "lid-help" }, fw
      ? "Log in with your Funkwhale server for music and podcasts. Looscid asks only to read your libraries, never your profile, because Funkwhale's profile permission includes your email."
      : "Log in with your Hubzilla hub. First add an app in your hub under Settings, OAuth2 apps, with this redirect address: " + appRedirectUri() + ". Then type the hub and the client ID it gives you. Looscid needs no email."),
    lh('label', { htmlFor: "lid-" + kind + "-host", className: "lid-label" }, fw ? "Your Funkwhale server" : "Your hub"),
    lh('input', { id: "lid-" + kind + "-host", ref: fw ? ref : undefined, className: "inp", type: "text", inputMode: "url", autoCapitalize: "off", spellCheck: false, placeholder: fw ? "open.audio" : "hub.example.org", value: host, onChange: function (e) { setHost(e.target.value); } }),
    fw ? null : lh(React.Fragment, null,
      lh('label', { htmlFor: "lid-hz-cid", className: "lid-label" }, "Client ID"),
      lh('input', { id: "lid-hz-cid", className: "inp", type: "text", autoCapitalize: "off", spellCheck: false, value: cid, onChange: function (e) { setCid(e.target.value); } }),
      lh('label', { htmlFor: "lid-hz-sec", className: "lid-label" }, "Client secret, if your hub shows one"),
      lh('input', { id: "lid-hz-sec", ref: ref, className: "inp", type: "password", autoCapitalize: "off", spellCheck: false, value: sec, onChange: function (e) { setSec(e.target.value); } })),
    lh('button', { type: "button", className: "btn bp lid-wide", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : go }, busy ? "Opening your server\u2026" : "Continue to your server"),
    msg && lh('p', { className: "lid-err" }, msg));
}
function FunkwhalePanel(p) { return lh(LidOAuthPanel, Object.assign({ kind: "funkwhale" }, p)); }
function HubzillaPanel(p) { return lh(LidOAuthPanel, Object.assign({ kind: "hubzilla" }, p)); }
/* --- Bluesky / AT Protocol: handle + app password (createSession at your PDS) - */
async function resolvePds(handle) {
  const r = await fetch("https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=" + encodeURIComponent(handle));
  const j = await r.json(); if (!r.ok || !j.did) throw new Error("handle");
  const did = j.did;
  const docUrl = did.startsWith("did:plc:") ? "https://plc.directory/" + did : did.startsWith("did:web:") ? "https://" + did.slice(8) + "/.well-known/did.json" : null;
  if (!docUrl) throw new Error("did");
  const d = await (await fetch(docUrl)).json();
  const svc = (d.service || []).find(function (s) { return s.id === "#atproto_pds" || s.type === "AtprotoPersonalDataServer"; });
  if (!svc) throw new Error("pds");
  return { did: did, pds: svc.serviceEndpoint.replace(/\/$/, "") };
}
function BlueskyPanel({ onDone }) {
  const [handle, setHandle] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const go = async function () {
    const h = (handle || "").trim().replace(/^@/, "").toLowerCase();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h)) { setMsg("Type your full handle, like name.bsky.social."); announce("Type your full handle, like name.bsky.social."); return; }
    if (!pw.trim()) { setMsg("Paste an app password."); announce("Paste an app password."); return; }
    setBusy(true); setMsg("");
    let where; try { where = await resolvePds(h); } catch (e) { setBusy(false); const t = "Couldn't find " + h + " on Bluesky. Check the handle."; setMsg(t); announce(t); return; }
    try {
      const r = await fetch(where.pds + "/xrpc/com.atproto.server.createSession", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identifier: where.did, password: pw.trim() }) });
      const s = await r.json(); if (!r.ok || !s.accessJwt || s.did !== where.did) throw new Error();
      setSession("atproto", { did: s.did, handle: s.handle, pds: where.pds, accessJwt: s.accessJwt, refreshJwt: s.refreshJwt });
      setPw(""); setBusy(false);
      addMethod({ provider: "atproto", publicId: "@" + s.handle, how: "app password", did: s.did });
      onDone("Bluesky linked as @" + s.handle + ".");
    } catch (e) { setBusy(false); setPw(""); const t = "Bluesky didn't accept that app password. Nothing was linked."; setMsg(t); announce(t); }
  };
  const ref = useEnterSubmit(go);
  return lh('div', { className: "lid-panel" },
    lh('p', { className: "lid-warn", id: "lid-bsky-warn" }, "Use an app password, never your main password. Make one in Bluesky under Settings, Privacy and security, App passwords, and leave \"Allow access to your direct messages\" off. Looscid keeps your session only on this device, locked with your Nostr key's passcode when it has one, and never stores the password."),
    lh('label', { htmlFor: "lid-bsky-handle", className: "lid-label" }, "Bluesky handle"),
    lh('input', { id: "lid-bsky-handle", className: "inp", type: "text", autoCapitalize: "off", spellCheck: false, placeholder: "name.bsky.social", value: handle, onChange: function (e) { setHandle(e.target.value); } }),
    lh(SecretField, { id: "lid-bsky-pw", label: "App password", value: pw, onChange: setPw, describedBy: "lid-bsky-warn", inputRef: ref }),
    lh('button', { type: "button", className: "btn bp lid-wide", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : go }, busy ? "Logging in\u2026" : "Link Bluesky"),
    msg && lh('p', { className: "lid-err" }, msg));
}
/* --- Alert dialog (role=alertdialog, focus trap, Escape cancels) ------------ */
// Round 7 fixes: focusTitle puts focus on the dialog's heading (so its title is read first) instead of on Cancel.
function AlertDialog({ title, message, confirmLabel, onConfirm, onCancel, focusTitle }) {
  const boxRef = useRef(null); const cancelRef = useRef(null); const titleRef = useRef(null);
  useEffect(function () { const prev = document.activeElement; if (focusTitle && titleRef.current) titleRef.current.focus(); else if (cancelRef.current) cancelRef.current.focus(); return function () { if (prev && prev.focus && document.contains(prev)) prev.focus(); }; }, []);
  const onKey = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onCancel(); return; }
    if (e.key !== "Tab") return;
    const f = boxRef.current.querySelectorAll("button"); const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return lh('div', { className: "lid-alert-bg" },
    // Round 8 fixes (QA round 7): the dialog's name includes its message, so it's read when the dialog opens. (Nov 1 2026: by
    // aria-labelledby, not aria-describedby, which VoiceOver read as "description". See the ban note by lcHint.)
    lh('div', { ref: boxRef, className: "lid-alert", role: "alertdialog", 'aria-modal': "true", 'aria-labelledby': message ? "lid-alert-t lid-alert-m" : "lid-alert-t", onKeyDown: onKey },
      lh('h2', { id: "lid-alert-t", className: "lid-sub", ref: titleRef, tabIndex: focusTitle ? -1 : undefined }, title),
      lh('p', { id: "lid-alert-m", className: "lid-help" }, message),
      lh('div', { className: "lid-actions" },
        lh('button', { type: "button", ref: cancelRef, className: "btn bgb", onClick: onCancel }, "Cancel"),
        lh('button', { type: "button", className: "btn bp", onClick: onConfirm }, confirmLabel))));
}
// Every decentralized network gets one entry here. Adding a network = one entry.
const ID_PROVIDERS = [
  { id: "nostr", name: "Nostr", status: "ready", Panel: NostrPanel },
  { id: "pubky", name: "Pubky", status: "soon", note: "coming soon",
    why: "Pubky login needs the Pubky Ring app and Pubky's WebAssembly SDK talking to a Pubky relay and homeserver. That isn't wired into Looscid yet." },
  { id: "activitypub", name: "Mastodon & fediverse", status: "ready", Panel: MastodonPanel,
    why: "Logging in with Mastodon or another fediverse server means registering Looscid with your server, which needs a small Looscid login server that doesn't exist yet." },
  { id: "atproto", name: "Bluesky and AT Protocol", status: "ready", Panel: BlueskyPanel,
    why: "Bluesky login uses AT Protocol OAuth, which needs Looscid's app details published on its website and a connection to your Bluesky server." },
  { id: "funkwhale", name: "Funkwhale", status: "ready", Panel: FunkwhalePanel },
  { id: "hubzilla", name: "Hubzilla", status: "ready", Panel: HubzillaPanel },
  { id: "plume", name: "Plume", status: "soon", note: "coming soon", why: "Plume's login needs your password, so Looscid will follow Plume blogs over ActivityPub instead." },
  { id: "more", name: "And more", status: "soon", note: "coming soon",
    why: "More open, decentralized networks are on the way. Tell us which one you want in Send Feedback." },
];
Looscid.ID_PROVIDERS = ID_PROVIDERS;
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
];
Looscid.LID_TOPICS = LID_TOPICS;
const LID_TOPICS_KEY = "looscid_topics";
Looscid.LID_TOPICS_KEY = LID_TOPICS_KEY;
function getTopics() { try { return JSON.parse(localStorage.getItem(LID_TOPICS_KEY) || "[]"); } catch (e) { return []; } }
function TopicPicker({ value, onChange }) {
  const [open, setOpen] = useState({});
  const toggle = function (t) { const has = value.indexOf(t) >= 0; onChange(has ? value.filter(function (x) { return x !== t; }) : value.concat([t])); };
  return lh('ul', { className: "lid-topics", 'aria-label': "Topics" }, LID_TOPICS.map(function (tp) {
    const isOpen = !!open[tp.id];
    const n = tp.subs.filter(function (s) { return value.indexOf(s) >= 0; }).length;
    return lh('li', { key: tp.id },
      lh('button', { type: "button", className: "lid-topic", 'aria-expanded': isOpen ? "true" : "false", 'aria-controls': "lid-sub-" + tp.id,
          onClick: function () { setOpen(Object.assign({}, open, { [tp.id]: !isOpen })); } },
        tp.name + (n ? ", " + n + " selected" : "")),
      lh('div', { id: "lid-sub-" + tp.id, role: "group", 'aria-label': tp.name + " topics", className: "lid-subs", hidden: !isOpen },
        tp.subs.map(function (s) {
          const on = value.indexOf(s) >= 0;
          return lh('button', { key: s, type: "button", className: "lid-chip" + (on ? " on" : ""), 'aria-pressed': on ? "true" : "false", onClick: function () { toggle(s); } }, on ? lh('span', { 'aria-hidden': "true" }, "\u2713 ") : null, s);
        })));
  }));
}
/* Nov 7 2026 (Carter + Grok's copy, "make it FUNNY"): the first-run welcome is a Welcome screen and a short practice
   tour, not a slideshow. Welcome: Try Looscid (the one main button) or Skip intro. Tour: the Feed, a practice Dream
   (never Dreamed, never sent, never saved), Alerts and More, then Enter Looscid. Skip tour is on every step, and
   Escape skips too. New people come in as a Guest (Guest mode, no LooscidID is made until they choose to). The old
   6-step welcome (login method, terms, topics) was folded in here; terms are in Settings, About Looscid, topics in
   Settings. Positioning (Carter, Nov 7 6:38 PM): ideas and Dreams first, your data stays yours, open source and no
   ads, your own protocol Rem with optional Nostr. Accessibility is a perk line, not the headline. */
function LooscidOnboarding({ onDone }) {
  const returning = (function () { try { const p = JSON.parse(localStorage.getItem(LID_OAUTH_PENDING) || "null"); return !!(p && p.from === "onboarding" && /[?&](code|error)=/.test(location.search)); } catch (e) { return false; } })();
  const TOTAL = 5;
  const [step, setStep] = useState(returning ? TOTAL - 1 : 0);
  const [practice, setPractice] = useState(""), [tries, setTries] = useState(0), [ptext, setPtext] = useState("");
  const headRef = useRef(null), statusRef = useRef(null);
  useOAuthReturn("onboarding", function (r) { setStep(TOTAL - 1); if (r && r.msg) announce(r.msg); });
  useEffect(function () { if (headRef.current) headRef.current.focus(); const sc = document.getElementById("lid-onb"); if (sc) sc.scrollTop = 0; }, [step]);
  const guest = !getLocalProfile();
  const finish = function () { setWelcomeSeen(); onDone(); };
  const skip = function () { announce("cool. see you on the other side."); finish(); };
  const next = function () { setStep(step + 1); };
  const H = function (text) { return lh('h1', { id: "lid-onb-h", className: "lid-onb-h", tabIndex: -1, ref: headRef }, text); };
  const P = function (text) { return lh('p', { className: "lid-onb-p" }, text); };
  const primary = function (label, fn) { return lh('button', { type: "button", className: "btn bp lid-wide", onClick: fn || next }, label); };
  // The practice Dream: it only says so. No Dream is made, sent or saved, and the text box is thrown away.
  const practiceDream = function () {
    const n = tries + 1; setTries(n);
    const say = n === 1 ? "Great job. Nothing was Dreamed. You just tried the move. When you do it for real later, same button, actual Dream."
      : "Still practice. Still nothing Dreamed. You're safe. The Feed didn't get a thing.";
    setPractice(say); setPtext(""); announce(say);
    try { if (Looscid.Earcon) Looscid.Earcon.play("send"); } catch (e) {}
  };
  let body;
  if (step === 0) body = lh(React.Fragment, null,
    H("Welcome to Looscid"),
    lh('p', { className: "lid-onb-p lid-onb-slogan" }, LOOSCID_SLOGAN),
    // Carter, Nov 7 2026 8:08 PM: the June Dream Board welcome line, copied over.
    P("The space for your thoughts, Dreams, and everything in between. Ad-free, algorithm-free, just you."),
    P("A place for your ideas, your 2 AM thoughts and your Dreams. Or whatever. We don't judge."),
    P("Your data stays yours. Download it or delete it any time, no begging required."),
    P("Looscid runs on its own open protocol, Rem. Want your Dreams on Nostr too? That's one checkbox, and it's off unless you turn it on."),
    primary("Try Looscid"),
    lh('p', { className: "lid-onb-p", style: { marginTop: 18, fontWeight: 600 } }, "Open source. No ads. Your Dreams stay yours."),
    lh('p', { className: "lid-onb-p", style: { fontSize: 14, opacity: 0.85 } }, "Works great with screen readers too."));
  else if (step === 1) body = lh(React.Fragment, null,
    H("Okay. This is the Feed"),
    P("Short tour, promise. You can skip it any time, there's a Skip tour button on every step. I won't be offended. Much."),
    P("The Feed is Home. Dreams show up here. If it's empty, that's normal when you're new. It's not you, it's the newness."),
    primary("Next"));
  else if (step === 2) body = lh(React.Fragment, null,
    H("Practice Dream"),
    P("See that Dream button down there? Press it. For real. This is practice, so nothing gets Dreamed."),
    lh('label', { htmlFor: "lid-onb-practice", className: "lid-label" }, "Your practice Dream (optional, it goes nowhere)"),
    lh('textarea', { id: "lid-onb-practice", className: "inp", rows: 2, value: ptext, onChange: function (e) { setPtext(e.target.value); } }),
    lh('button', { type: "button", id: "lid-onb-practice-btn", className: "btn bp lid-wide", onClick: practiceDream }, "Dream"),
    lh('p', { className: "lid-saved", role: "status", ref: statusRef }, practice),
    tries ? primary("Next") : lh('button', { type: "button", className: "btn bgb lid-wide", onClick: next }, "Next"));
  else if (step === 3) body = lh(React.Fragment, null,
    H("Alerts and More"),
    P("Alerts is where stuff finds you: replies, mentions, ReDreams."),
    P("More has Settings, Help and everything else. You don't need to memorize it. Poke around. Nothing in here explodes."),
    primary("Next"));
  else body = lh(React.Fragment, null,
    H("You're in"),
    P("No quiz. No certificate. Just Dream when you want."),
    guest ? P("You're a Guest for now, like guest mode on YouTube: look around all you want. To Dream, make a LooscidID. It's one tap, it's made on this device, and it never asks for your email or phone number.") : null,
    primary("Enter Looscid", finish),
    lh('p', { className: "lid-onb-p", style: { fontSize: 14, marginTop: 14 } }, "Stuck? ", lh('a', { href: (typeof LOOSCID_BASE === "string" ? LOOSCID_BASE : "/") + "help/" }, "Open the Help Center"), " any time."));
  return lh('div', { id: "lid-onb", className: "lid-onb", role: "dialog", 'aria-modal': "true", 'aria-labelledby': "lid-onb-h",
      onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); skip(); } } },
    lh('div', { className: "lid-onb-in" },
      /* Build 194: the Looscid logo, bigger, on every step of the welcome screens. Named "Looscid" on every step, step 1 too
         (Carter, Nov 1 2026, 3:23 PM: "alt tex on the logo"). */
      lh(LcLogo, { size: 88, alt: LC_LOGO_ALT, className: "lid-onb-logo" }),
      step > 0 ? lh('p', { className: "lid-step" }, "Tour step " + step + " of " + (TOTAL - 1)) : null,
      body,
      lh('div', { className: "lid-onb-nav" },
        step > 1 && lh('button', { type: "button", className: "btn bgb", onClick: function () { setStep(step - 1); } }, "Back"),
        step < TOTAL - 1 && lh('button', { type: "button", className: "lid-skip", onClick: skip }, step === 0 ? "Skip intro" : "Skip tour"))));
}
/* =========================================================================
   COMMAND ENGINE, COMMAND BAR, TERMINAL, EARCONS, ACCESSIBILITY SETTINGS
   One command engine (lcRun) serves both the Ctrl/Cmd+K Commandbar and the
   Commandbar (ported from the NexOS Terminal). Results are spoken through the
   one polite live region (#looscid-live, see announce()).
   ========================================================================= */

/* --- Accessibility settings (saved on this device) ---------------------- */
const A11Y_KEY = "looscid_a11y";
Looscid.A11Y_KEY = A11Y_KEY;
const A11Y_ASKED_KEY = "looscid_a11y_asked";
Looscid.A11Y_ASKED_KEY = A11Y_ASKED_KEY;
const A11Y_DEFAULTS = {
  textSize: 0, highContrast: false, boldText: false, dyslexiaFont: false, screenReader: false,
  captions: false, visualCue: false,
  calmMode: true, reduceMotion: false,
  brailleOutput: false, enterSend: true,
  earcons: true, earconVolume: 50, pitchCues: true, closeLabels: true,
  feedSwitch: "tabs",
  largeBtns: false, switchAccess: false,
  termOutput: "collapsible", termHeadings: true,
  flashSafety: true,
};
Looscid.A11Y_DEFAULTS = A11Y_DEFAULTS;
/* Nov 8 2026 (Carter, 7:01 PM): Calm mode's default follows the device. Until you tick or untick Calm mode yourself, it's on
   when your device asks for reduced motion (prefers-reduced-motion: reduce) and off when it doesn't, and it changes when your
   device's setting changes. Once you choose, your choice is saved (looscid_calm_chosen) and wins from then on, until you
   press "Match my device again" or reset Motion. Flash safety is its own setting and doesn't change with this. */
const LC_CALM_CHOSEN_KEY = "looscid_calm_chosen";
function lcCalmDevice() { try { return !!window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
function lcCalmChosen() { try { return localStorage.getItem(LC_CALM_CHOSEN_KEY) === "1"; } catch (e) { return false; } }
function lcSetCalmChosen(on) { try { if (on) localStorage.setItem(LC_CALM_CHOSEN_KEY, "1"); else localStorage.removeItem(LC_CALM_CHOSEN_KEY); } catch (e) {} }
A11Y_DEFAULTS.calmMode = lcCalmDevice();
Object.assign(Looscid, { LC_CALM_CHOSEN_KEY, lcCalmDevice, lcCalmChosen, lcSetCalmChosen });
/* --- Round 4: one settings registry ---------------------------------------
   Every round-4 setting is one row here: its section, label, kind, options and
   the words Commandbar and Cherry accept. The Settings screens, commands,
   Cherry, the "settings" read-out, per-section reset and export/import all read
   this list. Older settings keep their key in looscid_a11y; new ones are saved
   in looscid_settings (2three1y, Oct 9 2026). */
const LC_SETTINGS_KEY = "looscid_settings";
Looscid.LC_SETTINGS_KEY = LC_SETTINGS_KEY;
const LC_AUTOSAVE_KEY = "looscid_compose_autosave";
Looscid.LC_AUTOSAVE_KEY = LC_AUTOSAVE_KEY;
const LC_SR_NAMES_DEF = { general: "General", speech: "Speech", verbosity: "Verbosity", braille: "Braille" };
Looscid.LC_SR_NAMES_DEF = LC_SR_NAMES_DEF;
const LC_WHO3 = [["everyone", "Everyone", ["everyone", "anyone", "all"]], ["following", "People I follow", ["people i follow", "following", "follow"]], ["nobody", "Nobody", ["nobody", "no one", "none"]]];
Looscid.LC_WHO3 = LC_WHO3;
const LC_WHO4 = [["everyone", "Everyone", ["everyone", "anyone", "all"]], ["following", "People I follow", ["people i follow", "following", "follow"]], ["friends", "Friends", ["friends", "mutuals"]], ["nobody", "Nobody", ["nobody", "no one", "none"]]];
Looscid.LC_WHO4 = LC_WHO4;
// Round 6: the audience choices for Privacy (native radios, fieldset and legend). "friends" from older builds means mutuals.
const LC_AUD_O = [["everyone", "Everyone", ["everyone", "anyone", "all"]], ["following", "Dreamors I follow", ["dreamors i follow", "people i follow", "following", "follow"]], ["followers", "My followers", ["my followers", "followers"]], ["mutuals", "Mutuals", ["mutuals", "friends", "followers i follow back"]], ["circles", "My circles", ["my circles", "circles"]], ["nobody", "Only me", ["only me", "nobody", "no one", "none"]], ["custom", "Custom", ["custom", "chosen dreamers"]]];
Looscid.LC_AUD_O = LC_AUD_O;
const LC_LANGS = [["en", "English"], ["es", "Spanish"], ["fr", "French"], ["de", "German"], ["it", "Italian"], ["pt", "Portuguese"], ["ar", "Arabic"], ["tr", "Turkish"], ["ur", "Urdu"], ["hi", "Hindi"], ["zh", "Chinese"], ["ja", "Japanese"], ["ko", "Korean"]];
Looscid.LC_LANGS = LC_LANGS;
const LC_SECTIONS = {
  vision: { t: "Vision", d: "Text size, contrast, bold text and spacing.", where: "Settings, Accessibility, Vision", al: ["vision"], keys: ["textSize", "highContrast", "boldText", "dyslexiaFont"] },
  sr_general: { t: "General", sr: "general", d: "How Looscid works with VoiceOver, TalkBack or NVDA.", where: "Settings, Accessibility, Sense", al: ["general", "screen reader general"] },
  sr_speech: { t: "Speech", sr: "speech", d: "What Looscid reads aloud with its own voice, and how.", where: "Settings, Accessibility, Sense", al: ["speech"] },
  sr_braille: { t: "Braille", sr: "braille", d: "How buttons and labels show on your braille display.", where: "Settings, Accessibility, Sense", al: ["braille"] },
  hearing: { t: "Hearing", d: "Captions and a visual cue in place of sounds.", where: "Settings, Accessibility, Hearing", al: ["hearing"], keys: ["captions", "visualCue"] },
  motion: { t: "Motion", d: "Calmer movement and protection from flashing.", where: "Settings, Accessibility, Motion", al: ["motion", "seizure", "motion and seizure"], keys: ["calmMode", "flashSafety", "reduceMotion"] },
  terminal: { t: "Commandbar", d: "How Commandbar shows its output.", where: "Settings, General, Commandbar", al: ["commandbar", "command bar", "terminal"], keys: ["termOutput", "termHeadings"] },
  motor: { t: "Motor", d: "Bigger buttons and switch access.", where: "Settings, Accessibility, Motor", al: ["motor", "switch", "motor and switch"], keys: ["largeBtns", "switchAccess"] },
  audio: { t: "Earcons", d: "Looscid's earcons and how loud they are.", where: "Settings, Earcons", al: ["sounds", "sound", "audio", "earcons", "earcon"] },
  verbosity: { t: "Verbosity", where: "Settings, Accessibility, Sense, Verbosity", al: ["verbosity", "verbosity settings", "pitch cue settings"] },
  quiet: { t: "Quiet hours", d: "Times when Looscid stays silent.", where: "Settings, Alerts", al: ["quiet hours", "quiet"] },
  feeds: { t: "Feeds", d: "Which feeds you see and how you switch between them.", where: "Settings, Customization, Feeds", al: ["feeds", "feed"] },
  posting: { t: "Dreaming", d: "How writing and sending a Dream works.", where: "Settings, Customization, Dreaming", al: ["dreaming", "posting", "composer", "compose"] },
  media: { t: "Media and translation", d: "Images, video and translation.", where: "Settings, Customization, Media and translation", al: ["media", "translation", "media and translation"] },
  filters: { t: "Muted words and content warnings", d: "Words you don't want to see, and content warnings.", where: "Settings, Privacy & Security", al: ["muted words", "content warnings", "filters"] },
  perm: { t: "Permissions", d: "Who can see, reply to, follow and find you.", where: "Settings, Privacy & Security", al: ["permissions", "privacy"] },
  // Nov 9 2026 (Carter, 9:36 PM: Privacy split into My profile, Chats and Cherry and my stuff): Chats is right on the
  // Privacy & Security screen, and What Cherry can see is its own page there AND a section on Cherry's screen (same switches).
  pchats: { t: "Chats", d: "Who can message you, and what they see when you're chatting.", where: "Settings, Privacy & Security", al: ["chats", "chat privacy", "messages", "dms"] },
  pcherry: { t: "What Noctis can see", d: "Noctis runs on this device and never sends anything anywhere. Everything here is off until you turn it on.", where: "Settings, Privacy & Security", al: ["what cherry can see", "cherry privacy", "cherry and my privacy", "cherry media"] },
  pmedia: { t: "Media and content", d: "Who can save and reshare your media, screenshots, blur and photo details.", where: "Settings, Privacy & Security", al: ["media and content", "media privacy", "exif", "screenshots"] },
  keyboard: { t: "Keyboard", d: "Built-in keys and your own shortcuts.", where: "Settings, General, Keyboard", al: ["keyboard", "shortcuts", "keyboard shortcuts"] },
  ai: { t: "Noctis", d: "Cherry, Looscid's on-device assistant.", where: "Settings, Noctis, Noctis", al: ["cherry", "ai", "intelligence"] },
  clock: { t: "Time format", d: "Clock times as 12-hour or 24-hour.", where: "Settings, Customization, Appearance", al: ["time format", "clock", "clock format"] },
  uschar: { t: "Heading character", d: "The character around headings, buttons, tabs and links.", where: "Settings, Customization, Appearance", al: ["heading character", "decoration", "robot", "unspeakable"] },
};
Looscid.LC_SECTIONS = LC_SECTIONS;
// [key, section, label, kind, default, options|range, aliases, description, extra]
// Where each section lives (Find a setting, commands): page, and the Screen reader tab when there is one.
// Round 7.37: section paths follow the new places and names (Commandbar answers say "It's in Settings, Customization, Feeds").
Object.keys(LC_SECTIONS).forEach(function (k) { if (LC_SECTIONS[k].where) LC_SECTIONS[k].where = lcIosWhere(LC_SECTIONS[k].where); });
const LC_SECTION_PAGE = { vision: ["settings_a11y_vision"], sr_general: ["settings_a11y_sr", "general"], sr_speech: ["settings_a11y_sr", "speech"], sr_braille: ["settings_a11y_sr", "braille"],
  hearing: ["settings_a11y_hearing"], motion: ["settings_a11y_motion"], terminal: ["settings_a11y_terminal"], motor: ["settings_a11y_motor"], audio: ["settings_audio"], verbosity: ["settings_a11y_sr", "verbosity"],
  quiet: ["settings_notifications"], feeds: ["settings_cz_feeds"], posting: ["settings_cz_posting"], media: ["settings_cz_media"],
  filters: ["settings_privacy"], perm: ["settings_privacy"], pchats: ["settings_privacy"], pcherry: ["settings_privacy"], pmedia: ["settings_privacy"], keyboard: ["settings_keyboard"], ai: ["settings_ai_cherry"], clock: ["settings_cz_theme"], uschar: ["settings_cz_theme"] };
Looscid.LC_SECTION_PAGE = LC_SECTION_PAGE;
/* Round 7.41 (Carter, Oct 26 2026 6:59 PM): pick the heading character, in Settings, Customization, Appearance: "Heading
   character". The same pattern everywhere (character, one space, label, one space, character). None is the same as turning
   Unspeakable characters off. LC_US_DEFAULT is the ONE place the default lives: change it to "star" (or any id below) and
   everyone who never picked one gets it. */
const LC_US_DEFAULT = "robot";
// Round 7.41 (Carter, Oct 26 2026): WHERE the character goes and WHICH things get it. The defaults are these two constants
// (Surround, and every kind on, which is exactly what build 190 did).
const LC_US_POS_DEFAULT = "surround";
const LC_US_ON_DEFAULT = { h1: true, hx: true, tab: true, btn: true, link: true };
// The kinds, in the order the checkboxes show them: [id, checkbox label, setting key].
const LC_US_KINDS = [["h1", "Page headings", "usOnH1"], ["hx", "Section headings", "usOnHx"], ["tab", "Tabs", "usOnTab"], ["btn", "Buttons", "usOnBtn"], ["link", "Links and menu items", "usOnLink"]];
const LC_US_CHARS = [
  ["robot", "Robot (unspeakable)", "\uF544"], ["bullet", "Bullet \u2022", "\u2022"], ["star", "Star \u2605", "\u2605"],
  ["sparkle", "Sparkle \u2726", "\u2726"], ["diamond", "Diamond \u25C6", "\u25C6"], ["none", "None", ""]
];
function lcUsCharFor(id) { const x = LC_US_CHARS.find(function (c) { return c[0] === id; }) || LC_US_CHARS.find(function (c) { return c[0] === LC_US_DEFAULT; }); return x[2]; }
Object.assign(Looscid, { LC_US_DEFAULT, LC_US_CHARS, lcUsCharFor, LC_US_POS_DEFAULT, LC_US_ON_DEFAULT, LC_US_KINDS });
const LC_SET = [
  // Round 7.41 (Carter, Oct 26 2026 6:59 PM): the heading character, a real radio group in Customization, Appearance. None is the
  // same as turning Unspeakable characters off (and picking a character turns it back on). Default: LC_US_DEFAULT.
  { k: "headingChar", s: "uschar", l: "Character", t: "choice", d: "", dflt: function () { return LC_US_DEFAULT; }, al: ["heading character", "heading characters", "decorative character", "robot", "bullet", "star", "sparkle", "diamond"], o: LC_US_CHARS.map(function (c) { return [c[0], c[1], [c[0]]]; }) },
  { k: "headingCharPos", s: "uschar", l: "Where it goes", t: "choice", d: "", dflt: function () { return LC_US_POS_DEFAULT; }, al: ["heading character position", "before", "after", "surround"],
    o: [["before", "Before the label", ["before"]], ["after", "After the label", ["after"]], ["surround", "Surround (before and after)", ["surround", "both"]]] },
  { k: "usOnH1", s: "uschar", g: "Shows on", l: "Page headings", t: "bool", cb: true, d: LC_US_ON_DEFAULT.h1, al: ["heading character on page headings"] },
  { k: "usOnHx", s: "uschar", g: "Shows on", l: "Section headings", t: "bool", cb: true, d: LC_US_ON_DEFAULT.hx, al: ["heading character on section headings"] },
  { k: "usOnTab", s: "uschar", g: "Shows on", l: "Tabs", t: "bool", cb: true, d: LC_US_ON_DEFAULT.tab, al: ["heading character on tabs"] },
  { k: "usOnBtn", s: "uschar", g: "Shows on", l: "Buttons", t: "bool", cb: true, d: LC_US_ON_DEFAULT.btn, al: ["heading character on buttons"] },
  { k: "usOnLink", s: "uschar", g: "Shows on", l: "Links and menu items", t: "bool", cb: true, d: LC_US_ON_DEFAULT.link, al: ["heading character on links and menu items"] },
  // Round 9 (2three1y, Oct 13): Time format, in Customizability, Theme and colors. 12-hour stays the default.
  { k: "timeFormat", s: "clock", l: "Time format", t: "choice", d: "12", al: ["time format", "clock", "clock format", "24-hour time", "12-hour time", "24 hour clock", "12 hour clock"], o: [["12", "12-hour, like 2:46 PM", ["12", "12-hour", "12 hour", "am pm"]], ["24", "24-hour, like 14:46", ["24", "24-hour", "24 hour", "military"]]] },
  // Sense > General
  { k: "verbosity", s: "verbosity", l: "Verbosity", t: "choice", d: "normal", al: ["verbosity", "verbose", "verbosity level"], o: [["short", "Low", ["low", "short", "less"]], ["normal", "Medium", ["medium", "normal", "default"]], ["detailed", "High", ["high", "detailed", "more", "full"]]],
    desc: "How much Looscid says. Low: short labels, no hints or counts, only essential announcements. Medium: labels with state and counts, and confirmations like Saved. High: Medium plus short hints, position like 2 of 5, and the page name when you move." },
  { k: "readOrder", s: "sr_general", l: "Dream read order", t: "choice", d: "name", al: ["read order", "reading order", "dream read order"], o: [["name", "Name first", ["name first", "name"]], ["text", "Text first", ["text first", "text"]]],
    desc: "Whether you hear who dreamed a Dream before or after what it says." },
  { k: "announceNew", s: "sr_general", l: "Announce new Dreams", t: "choice", d: "count", al: ["announce new dreams", "announce new", "new dreams announcements", "announce dreams"], o: [["off", "Off", ["off", "never"]], ["count", "Count only", ["count only", "count"]], ["read", "Read them", ["read them", "read", "full"]]],
    desc: "When new Dreams arrive in the feed. Count only says \u201c3 new Dreams\u201d. Read them reads up to three. Polite: it never interrupts what you are hearing." },
  { k: "skipLinks", s: "sr_general", l: "Skip links and landmarks", t: "bool", d: true, al: ["skip links", "skip link", "landmarks"],
    desc: "On: a Skip to content link at the very top and named landmarks for the main area and the navigation bar." },
  { k: "focusMemory", s: "sr_general", l: "Focus memory", t: "bool", d: true, al: ["focus memory", "remember focus", "remember my place"],
    desc: "Coming back to a feed puts you back on the same Dream you were on." },
  { k: "screenReader", s: "sr_general", l: "Screen reader hints", t: "bool", d: false, old: true, al: ["screen reader hints", "hints"],
    desc: "Adds short how-to hints to what Looscid reads out, like which keys work in Commandbar. Works with VoiceOver, TalkBack, NVDA and JAWS." },
  { k: "readingMode", s: "sr_general", l: "Reading mode", t: "bool", d: false, al: ["reading mode", "one dream at a time"],
    desc: "Shows one Dream at a time, read top to bottom. Next and Previous buttons, the left and right arrow keys, a swipe or braille Enter move between Dreams." },
  // Round 7.36 (#179, Carter): the robot character VoiceOver reads as "unspeakable", around headings, buttons, tabs, links and menus.
  // Nov 9 2026 (Carter approved item 8): Unspeakable characters and Heading character were the same thing (None = off). Its
  // home is Customization, Appearance, Heading character; Sense has a link there that says what it's set to. The saved setting
  // and how it works didn't change (hide only takes the switch off Sense's list).
  { k: "unspeakable", s: "sr_general", hide: true, l: "Unspeakable characters", t: "bool", d: false, al: ["unspeakable characters", "unspeakable character", "unspeakable", "robot character", "robot icon", "robot"],
    desc: "Off by default (it was on before November 9, 2026, and stays on for anyone who had it). A character before and after the text of headings, buttons, tabs, links, menu buttons and menu items. It's the robot unless you pick another in Customization, Appearance, Heading character: VoiceOver reads the robot as \u201cunspeakable\u201d, braille shows a dot pattern, and on screen it's a small robot. Turn it off to remove it everywhere." },
  // Speech
  { k: "pitchCues", s: "verbosity", l: "Pitch cues", t: "bool", d: true, old: true, al: ["pitch cues", "pitch cue", "pitch changes", "pitch"],
    desc: "On by default. A short tone at its own pitch when focus lands on a link, button, heading, text field or switch, when something opens or closes, on list position, and on success or error. Replies are read aloud a little lower. Never when you switch feeds, never while you type." },
  { k: "pcButtons", s: "verbosity", l: "Buttons", t: "bool", d: true, pc: true, al: ["button pitch", "button pitch cue", "buttons pitch"] },
  { k: "pcHeadings", s: "verbosity", l: "Headings, higher for bigger headings", t: "bool", d: true, pc: true, al: ["heading pitch", "heading pitch cue", "headings pitch"] },
  { k: "pcFields", s: "verbosity", l: "Text fields", t: "bool", d: true, pc: true, al: ["field pitch", "text field pitch", "form field pitch", "edit box pitch"] },
  { k: "pcOpenClose", s: "verbosity", l: "Open and close", t: "bool", d: true, pc: true, al: ["open close pitch", "open and close pitch", "back pitch"] },
  { k: "pcToggles", s: "verbosity", l: "Switches, on goes up and off goes down", t: "bool", d: true, pc: true, al: ["toggle pitch", "switch pitch", "checkbox pitch"] },
  { k: "pcPosition", s: "verbosity", l: "Position in lists and menus", t: "bool", d: true, pc: true, al: ["position pitch", "list position pitch", "menu position pitch"] },
  { k: "pcStatus", s: "verbosity", l: "Success and error", t: "bool", d: true, pc: true, al: ["success pitch", "error pitch", "success and error pitch"] },
  { k: "speakTime", s: "sr_speech", l: "Speak timestamps", t: "choice", d: "full", al: ["speak timestamps", "timestamps", "speak time"], o: [["off", "Off", ["off", "none"]], ["short", "Short, like 5m", ["short"]], ["full", "Full, like 5 minutes ago", ["full", "long"]]] },
  { k: "speakEmoji", s: "sr_speech", l: "Speak emoji", t: "choice", d: "name", al: ["speak emoji", "emoji speech", "emoji"], o: [["name", "Say its name", ["name", "names", "say name"]], ["skip", "Skip", ["skip", "off", "none"]], ["word", "Just say \u201cemoji\u201d", ["word", "just emoji", "say emoji"]]] },
  { k: "speakTags", s: "sr_speech", l: "Hashtags and mentions", t: "choice", d: "read", al: ["hashtags and mentions", "hashtags", "mentions", "speak hashtags"], o: [["read", "Read as is", ["read as is", "read", "as is"]], ["skip", "Skip the # and @", ["skip", "skip symbols", "no symbols"]]] },
  // Round 7.16 (#216): Read this Dream and Hear thread in each Dream's More menu only when this is on.
  { k: "readAloudMenu", s: "sr_speech", l: "Read aloud in Dream menus", t: "bool", d: false, al: ["read aloud in dream menus", "read this dream in menus", "hear thread in menus", "read aloud menu"],
    desc: "Adds Read this Dream and Hear thread to each Dream's More menu, read with Looscid's own voice. Off by default, since your screen reader already reads Dreams." },
  { k: "ttsVoice", s: "sr_speech", l: "Read-aloud voice", t: "voice", d: "", al: ["read aloud voice", "voice"] },
  { k: "ttsRate", s: "sr_speech", l: "Read-aloud rate", t: "range", d: 100, min: 50, max: 200, step: 10, unit: "percent", al: ["read aloud rate", "speech rate", "rate"] },
  { k: "ttsPitch", s: "sr_speech", l: "Read-aloud pitch", t: "range", d: 100, min: 50, max: 150, step: 10, unit: "percent", al: ["read aloud pitch", "voice pitch"] },
  { k: "cherryAloud", s: "ai", l: "Read Noctis's answers aloud", t: "bool", d: false, al: ["read cherry aloud", "cherry aloud", "cherry read aloud"],
    desc: "Cherry's answers are spoken with the read-aloud voice, as well as shown." },
  { k: "typingEcho", s: "sr_speech", l: "Typing echo in the composer", t: "choice", d: "off", al: ["typing echo", "echo"], o: [["chars", "Characters", ["characters", "chars", "letters"]], ["words", "Words", ["words"]], ["both", "Both", ["both"]], ["off", "Off", ["off", "none"]]],
    desc: "Looscid's own echo while you write a Dream, on top of your screen reader's. Off by default, so nothing is said twice." },
  // Braille
  { k: "brailleRoles", s: "sr_braille", hide: true, l: "Short roles on braille", t: "bool", d: true, al: ["short roles on braille", "short roles", "braille roles", "braille role"],
    desc: "Buttons show a short role on your braille display, like edbt, while speech still says button. With BrailleNote, radio buttons and checkboxes show their state the BrailleNote way too. Pick the style under Button style on braille." },
  { k: "brailleStyle", s: "sr_braille", hide: true, l: "Button style on braille", t: "bstyle", d: "braillenote", al: [] },
  { k: "brailleOutput", s: "sr_braille", l: "Braille display output", t: "bool", d: false, old: true, al: ["braille display output", "braille output", "braille display"],
    desc: "Sends short braille labels for Commandbar, Dreams and their results to a connected braille display, through your screen reader. Sighted people still see the normal text." },
  { k: "enterSend", s: "sr_braille", l: "Enter = Send", t: "bool", d: true, old: true, al: ["enter send", "enter to send", "enter sends"],
    desc: "On: Enter sends messages and Noctis questions, from a keyboard or a braille display. Off: Enter does not send there, so a stray Enter never sends; use the Send button. Commands always run on Enter." },
  { k: "closeLabels", s: "sr_braille", l: "Short labels on braille", t: "bool", d: true, old: true, al: ["short labels on braille", "braille short labels", "short braille labels", "short labels", "close labels"],
    desc: "On by default. Braille shows just \u201cClose\u201d while speech says what it closes, like \u201cClose menu\u201d. Off: braille shows the full name too." },
  { k: "brailleTime", s: "sr_braille", l: "Short timestamps on braille", t: "bool", d: true, al: ["short timestamps on braille", "braille timestamps", "braille time"],
    desc: "Braille shows 5m instead of 5 minutes ago." },
  { k: "brailleEmoji", s: "sr_braille", l: "Emoji on braille", t: "choice", d: "name", al: ["emoji on braille", "braille emoji"], o: [["name", "Show as :name:", ["name", "names", "colon"]], ["strip", "Strip them", ["strip", "remove", "off"]]] },
  { k: "braillePrefix", s: "sr_braille", l: "Type prefix on braille", t: "bool", d: true, al: ["type prefix", "braille prefix", "prefix"],
    desc: "Starts each Dream's braille label with D: for a Dream, R: for a reply or RD: for a Redream, so you know what you are on in a few cells." },
  // Audio
  { k: "earcons", s: "audio", l: "Earcons", t: "bool", d: true, old: true, al: ["earcons", "earcon", "sound effects"],
    desc: "Short sounds for moving around Looscid, sending, likes, new Dreams, errors and alerts." },
  { k: "earconVolume", s: "audio", l: "Master earcon volume", t: "range", d: 50, min: 0, max: 100, step: 10, unit: "percent", old: true, al: ["earcon volume", "master volume", "volume"] },
  { k: "earconFocus", s: "audio", l: "Play earcon on every swipe or focus move", t: "bool", d: false, al: ["earcon on every swipe", "earcon on swipe", "swipe earcon", "focus earcon", "earcon on focus"],
    desc: "A short beep each time focus moves. On by default when you choose \u201cWith a screen reader\u201d at setup." },
  { k: "linkPitch", s: "verbosity", l: "Links", t: "bool", d: true, pc: true, al: ["link pitch cue", "link pitch", "link cue", "link sound", "link earcon", "links pitch"] },
  { k: "keyClicks", s: "audio", l: "Keyboard earcons", t: "bool", d: true, al: ["keyboard clicks", "key clicks", "keyboard click", "typing sounds", "typing clicks", "key sounds", "keyboard sounds"],
    desc: "On by default. A short click for each key you type in a text field. Follows the Earcons switch and the master volume, still plays in Calm motion, and never changes pitch." },
  // Round 6.6 (2three1y): every Commandbar command has its own short sound. Additive: no earcon or pitch cue changed.
  { k: "cmdSounds", s: "audio", l: "Command earcons", t: "bool", d: true, al: ["command sounds", "command sound", "commandbar sounds", "sounds for commands", "command earcons"],
    desc: "On by default. Each Commandbar command plays its own short sound when it runs; commands in the same area sound related. A command that fails plays the error sound. Follows the Earcons switch and the master volume, and still plays in Calm motion. Off: commands play the one run sound, as before." },
  // Build 146: iPhone mutes web sounds on silent; this asks iOS to play Earcons anyway (off by default: it can stop music in other apps).
  { k: "earconsOnSilent", s: "audio", l: "Earcons when your phone is on silent", t: "bool", d: false, al: ["earcons on silent", "silent mode earcons", "play on silent", "ignore silent switch", "sounds on silent"],
    desc: "Off by default. Your phone may mute sounds from web pages when it's on silent, so Earcons go quiet too. On: Earcons play even on silent, like VoiceOver does. Music playing in another app may stop when an earcon plays." },
  { k: "nexosBoot", s: "audio", l: "Looscid OS boot text", t: "bool", d: true, al: ["looscid os boot text", "looscid os boot", "nexos boot text", "boot text", "boot screen", "nexos boot", "startup text"],
    desc: "With the Looscid OS classic Soundpack, Looscid starts with the Looscid OS boot text and its boot chime, once per visit. Text only, nothing flashes, and Skip or Escape ends it." },
  { k: "soundPack", s: "audio", l: "Soundpack", t: "choice", d: "looscid", al: ["sound pack", "soundpack", "sound theme", "insomnia sounds", "synth", "hyper synth", "soft blips", "blips", "fastsm", "fastsm inspired", "soundvault", "soundpack", "soundpacks", "sound packs", "looscid os sounds", "nexos sounds", "good morning", "good night"], o: [["looscid", "Looscid", ["looscid", "default"]], ["nexos", "Looscid OS classic", ["looscid os classic", "looscid os", "nexos classic", "nexos"]], ["insomnia", "Insomnia", ["insomnia", "insomnia os", "insomnia sounds"]], ["synth", "Hyper Synth", ["hyper synth", "synth", "hyper", "synth pack"]], ["fastsm", "Soft Blips", ["soft blips", "blips", "fastsm inspired", "fastsm", "fast sm", "fastsmrw", "fastsm sounds"]], ["soundvault", "Soundvault", ["soundvault", "sound vault", "soundvault pack", "soundvault sounds"]], ["custom", "Your imported pack", ["custom", "imported", "my pack", "mine"]]] },
  { k: "ev_send", s: "audio", l: "Send sound", t: "bool", d: true, ev: "send", al: ["send sound", "sent sound"] },
  { k: "ev_like", s: "audio", l: "Like sound", t: "bool", d: true, ev: "like", al: ["like sound"] },
  { k: "ev_newDream", s: "audio", l: "New Dream sound", t: "bool", d: true, ev: "newDream", al: ["new dream sound"] },
  { k: "ev_error", s: "audio", l: "Error sound", t: "bool", d: true, ev: "error", al: ["error sound"] },
  { k: "ev_alert", s: "audio", l: "Alert sound", t: "bool", d: true, ev: "alerts", al: ["alert sound", "alerts sound"] },
  { k: "ev_feed", s: "audio", l: "Feed switch sound", t: "bool", d: false, ev: "feedSwitch", al: ["feed switch sound", "feed sound"],
    desc: "One steady sound when you switch feeds. It never changes pitch. Off by default." },
  { k: "ducking", s: "audio", l: "Ducking", t: "bool", d: true, al: ["ducking", "duck music"],
    desc: "Music gets quieter while Looscid's read-aloud voice is speaking. A website can't hear VoiceOver itself, so this follows Looscid's own voice." },
  { k: "haptics", s: "audio", l: "Haptics", t: "bool", d: false, al: ["haptics", "vibration", "vibrate"],
    desc: "A short vibration for send, like, errors and alerts, on phones that support it. Off by default. Never more than three pulses a second." },
  // Alerts > Quiet hours
  { k: "quietHours", s: "quiet", l: "Quiet hours", t: "bool", d: false, al: ["quiet hours", "do not disturb"],
    desc: "No sounds, vibrations or new-Dream announcements between the times below. Looscid still works normally." },
  { k: "quietFrom", s: "quiet", l: "Quiet from", t: "time", d: "22:00", al: ["quiet from", "quiet hours from", "quiet start"] },
  { k: "quietTo", s: "quiet", l: "Quiet until", t: "time", d: "07:00", al: ["quiet until", "quiet hours until", "quiet to", "quiet end"] },
  // Customizability > Feeds
  { k: "calmFeed", s: "feeds", l: "Calm feed", t: "bool", d: false, al: ["calm feed", "hide counts", "hide like counts"],
    desc: "Hides like and Redream counts on every Dream, for you only." },
  // Customizability > Posting
  { k: "undoSend", s: "posting", l: "Undo send", t: "choice", d: "0", al: ["undo send", "undo"], o: [["0", "Off", ["off", "none", "0"]], ["5", "5 seconds", ["5", "five", "5 seconds"]], ["10", "10 seconds", ["10", "ten", "10 seconds"]]],
    desc: "Waits before a Dream is sent, with an Undo button." },
  { k: "altReminder", s: "posting", l: "Alt text reminder", t: "bool", d: true, al: ["alt text reminder", "alt reminder", "alt text"],
    desc: "Before you Dream a photo with no alt text, Looscid asks if you want to add it." },
  { k: "draftAutosave", s: "posting", l: "Draft autosave", t: "bool", d: true, al: ["draft autosave", "autosave", "auto save"],
    desc: "Saves what you're writing on this device as you type. Next time you open New Dream, you can recover it or discard it." },
  // Customizability > Media and translation
  { k: "autoplay", s: "media", l: "Auto-play media", t: "choice", d: "wifi", al: ["auto play media", "autoplay", "auto play"], o: [["always", "Always", ["always", "on"]], ["wifi", "Wi-Fi only", ["wifi only", "wifi", "wi fi"]], ["never", "Never", ["never", "off"]]],
    desc: "Wi-Fi only uses your browser's connection type. When the browser doesn't say, like Safari on iPhone, Looscid plays it safe and doesn't auto-play." },
  { k: "translateTo", s: "media", l: "Translate Dreams into", t: "choice", d: "en", al: ["translate into", "translate to", "translation language"], o: LC_LANGS.map(function (x) { return [x[0], x[1], [x[1].toLowerCase()]]; }), menu: true },
  // Privacy > Muted words and content warnings
  { k: "mutedWords", s: "filters", l: "Muted words", t: "words", d: "", al: ["muted words", "mute words"],
    desc: "Dreams with any of these words are hidden from your feeds. Separate words with commas." },
  { k: "cwWords", s: "filters", l: "Content warnings", t: "words", d: "", al: ["content warnings", "content warning", "cw"],
    desc: "Dreams about these topics or words are folded under a warning, with a Show Dream button. Separate them with commas." },
  // Privacy > Permissions
  { k: "whoSee", s: "perm", g: "Your Dreams", l: "Who can see my Dreams", t: "choice", d: "everyone", al: ["who can see my dreams", "who can see"], o: LC_AUD_O, aud: true },
  { k: "whoReply", s: "perm", g: "Your Dreams", l: "Who can reply", t: "choice", d: "everyone", al: ["who can reply", "replies from"], o: LC_AUD_O, aud: true, live: true },
  { k: "whoFollow", s: "perm", g: "Interactions", l: "Who can follow me", t: "choice", d: "everyone", al: ["who can follow me", "who can follow"], o: [["everyone", "Everyone", ["everyone"]], ["approve", "Approve requests", ["approve requests", "approve", "requests"]]] },
  { k: "whoMention", s: "perm", g: "Interactions", l: "Who can mention me", t: "choice", d: "everyone", al: ["who can mention me", "who can mention"], o: LC_AUD_O, aud: true, live: true },
  { k: "whoTag", s: "perm", g: "Interactions", l: "Who can tag me in photos", t: "choice", d: "following", al: ["who can tag me", "who can tag"], o: LC_AUD_O, aud: true },
  { k: "whoCircles", s: "perm", g: "Interactions", l: "Who can add me to Circles", t: "choice", d: "following", al: ["who can add me to circles", "add me to circles"], o: LC_AUD_O, aud: true },
  // Nov 9 2026 (Carter, 6:56 PM): private by default. Counts stay public; loadA11y moves an unchosen Everyone to Only me once.
  { k: "whoLists", s: "perm", g: "Discoverability", l: "Who can see my followers and following", t: "choice", d: "me", al: ["who can see my followers", "followers list", "following list"], o: [["everyone", "Everyone", ["everyone"]], ["followers", "Followers", ["followers"]], ["me", "Only me", ["only me", "me", "just me"]]] },
  { k: "inSearch", s: "perm", g: "Discoverability", l: "Show my Dreams in search", t: "bool", d: true, al: ["show my dreams in search", "dreams in search", "search visibility"] },
  { k: "findHandle", s: "perm", g: "Discoverability", l: "Find me by my LooscidID handle", t: "bool", d: true, id: "local", al: ["find me by my handle", "find me by handle", "find me by looscidid"] },
  { k: "findNostr", s: "perm", g: "Discoverability", l: "Find me by my Nostr npub", t: "bool", d: false, id: "nostr", al: ["find me by my npub", "find me by nostr", "find me by npub"] },
  { k: "findMastodon", s: "perm", g: "Discoverability", l: "Find me by my Mastodon or fediverse username", t: "bool", d: false, id: "activitypub", al: ["find me by mastodon", "find me by fediverse"] },
  { k: "findBluesky", s: "perm", g: "Discoverability", l: "Find me by my Bluesky handle", t: "bool", d: false, id: "atproto", al: ["find me by bluesky"] },
  { k: "findPubky", s: "perm", g: "Discoverability", l: "Find me by my Pubky public key", t: "bool", d: false, id: "pubky", al: ["find me by pubky"] },
  { k: "cherryUse", s: "pcherry", g: "Your Dreams", l: "Let Noctis use my Dreams for suggestions", t: "bool", d: false, al: ["cherry use my dreams", "cherry suggestions from my dreams"] },
  { k: "whoMessage", s: "pchats", l: "Who can message me", t: "choice", d: "following", al: ["who can message me", "who can message", "who can dm me"], o: LC_AUD_O, aud: true },
  { k: "showOnline", s: "pchats", l: "Show when I'm online", t: "bool", d: false, al: ["show when i'm online", "show online", "online status"] },
  { k: "readReceipts", s: "pchats", l: "Read receipts", t: "bool", d: false, al: ["read receipts"] },
  // Privacy > Media and content (round 6). Saved on this device; the photo details switch really strips them when you add a photo.
  { k: "mediaSave", s: "pmedia", g: "Saving and resharing", l: "Who can save or download my media", t: "choice", d: "nobody", o: LC_AUD_O, aud: true, al: ["who can save my media", "who can download my media", "download my media", "save my media", "media downloads"] },
  { k: "whoRedream", s: "pmedia", g: "Saving and resharing", l: "Who can Redream my Dreams", t: "choice", d: "everyone", al: ["who can redream", "redreams from"], o: LC_AUD_O, aud: true },
  { k: "whoQuote", s: "pmedia", g: "Saving and resharing", l: "Who can quote my Dreams", t: "choice", d: "everyone", al: ["who can quote", "quotes from"], o: LC_AUD_O, aud: true },
  { k: "screenshotAsk", s: "pmedia", g: "Screenshots and blur", l: "Ask people not to screenshot my media", t: "bool", d: false, al: ["screenshot request", "ask not to screenshot", "screenshots"] },
  { k: "blurOutside", s: "pmedia", g: "Screenshots and blur", l: "Blur my images for people outside the audience", t: "bool", d: false, al: ["blur images", "blur my images", "blur outside audience"] },
  { k: "stripExif", s: "pmedia", g: "Photo details", l: "Remove location and camera details from photos", t: "bool", d: true, al: ["strip exif", "exif", "photo location", "remove location from photos", "photo details", "metadata"] },
  { k: "cherryMediaLook", s: "pcherry", g: "Your media", l: "Let Noctis look at images in Dreams", t: "bool", d: false, cherry: true, al: ["cherry look at images", "cherry images"] },
  { k: "cherryMediaAlt", s: "pcherry", g: "Your media", l: "Let Noctis suggest alt text for my photos", t: "bool", d: false, cherry: true, al: ["cherry alt text", "cherry suggest alt text"] },
  { k: "cherryMediaRemember", s: "pcherry", g: "Your media", l: "Let Noctis remember media I've looked at", t: "bool", d: false, cherry: true, al: ["cherry remember media", "cherry media memory"] },
];
Looscid.LC_SET = LC_SET;
const LC_SET_BY = {};
Looscid.LC_SET_BY = LC_SET_BY;
 LC_SET.forEach(function (x) { LC_SET_BY[x.k] = x; });
const LC_NEW_DEFAULTS = { srNames: LC_SR_NAMES_DEF, shortcuts: [] };
Looscid.LC_NEW_DEFAULTS = LC_NEW_DEFAULTS;
LC_SET.forEach(function (x) { if (!x.old) LC_NEW_DEFAULTS[x.k] = x.d; });
Object.assign(A11Y_DEFAULTS, LC_NEW_DEFAULTS);
const LC_OLD_KEYS = ["textSize", "highContrast", "boldText", "dyslexiaFont", "screenReader", "captions", "visualCue", "calmMode", "reduceMotion", "brailleOutput", "enterSend", "earcons", "earconVolume", "pitchCues", "closeLabels", "feedSwitch", "largeBtns", "switchAccess", "termOutput", "termHeadings", "flashSafety"];
Looscid.LC_OLD_KEYS = LC_OLD_KEYS;
function lcSectionKeys(sec) { const s = LC_SECTIONS[sec]; return (s && s.keys ? s.keys.slice() : []).concat(LC_SET.filter(function (x) { return x.s === sec; }).map(function (x) { return x.k; })).concat(sec === "sr_general" ? ["srNames"] : []).concat(sec === "keyboard" ? ["shortcuts"] : []); }
// Round 7.42 (b191 QA): the Heading character's defaults include turning the characters back on. None is the same as
// Unspeakable characters off (it lives in Sense), so a reset after None put the Robot back but left it hidden.
function lcSectionDefaults(sec) { const o = {}; lcSectionKeys(sec).forEach(function (k) { o[k] = A11Y_DEFAULTS[k]; }); if (sec === "sr_general") delete o.srNames; if (sec === "uschar") o.unspeakable = true; return o; }
function lcSrName(id) { const n = (Looscid.A11Y_NOW && Looscid.A11Y_NOW.srNames) || {}; const v = String(n[id] || "").trim(); return v || LC_SR_NAMES_DEF[id]; }
function lcSectionTitle(sec) { const s = LC_SECTIONS[sec]; return s.sr ? lcSrName(s.sr) : s.t; }
// Lets screens outside the App props change a setting (App fills it in).
Looscid.LC_SET_A11Y = null;
// Build 151 (#75): a setting's current value in words, for the value shown on Settings rows ("on", "Medium", "Looscid").
function lcSetVal(k) { try { const d = LC_SET.find(function (x) { return x.k === k; }); if (!d) return ""; let v = Looscid.A11Y_NOW ? Looscid.A11Y_NOW[k] : undefined; if (v == null) v = d.d; if (d.dflt && (v === "" || v == null)) v = d.dflt();
  if (d.t === "bool") return v ? "on" : "off"; if (d.t === "choice") { const o = (d.o || []).find(function (x) { return x[0] === v; }); return o ? o[1] : String(v); } return String(v); } catch (e) { return ""; } }
function lcSet(patch) { if (Looscid.LC_SET_A11Y) Looscid.LC_SET_A11Y(patch); else { Looscid.A11Y_NOW = Object.assign({}, Looscid.A11Y_NOW, patch); saveA11y(Looscid.A11Y_NOW); } }
function lcValueText(def, v) {
  if (def.t === "bool") return v ? "on" : "off";
  if (def.t === "choice") { const o = def.o.find(function (x) { return String(x[0]) === String(v); }); return o ? o[1] : String(v); }
  if (def.t === "range") return v + (def.unit ? " " + def.unit : "");
  if (def.t === "voice") return v ? v : "your device's default voice";
  if (def.t === "words") return lcWords(v).length ? lcWords(v).join(", ") : "none";
  if (def.t === "time") return lcTimeSpoken(v);
  if (def.t === "bstyle") return lcBrStyleLabel(v);
  return String(v);
}
function lcTimeSpoken(v) { const m = /^(\d{1,2}):(\d{2})$/.exec(String(v || "")); if (!m) return String(v || ""); if (lcHour24()) return (m[1].length < 2 ? "0" : "") + m[1] + ":" + m[2]; let h = +m[1]; const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + m[2] + " " + ap; }
function lcWords(v) { return String(v || "").split(/[,\n]/).map(function (w) { return w.trim().toLowerCase(); }).filter(Boolean).slice(0, 200); }
/* --- Quiet hours, haptics ------------------------------------------------ */
function lcQuietNow(d) {
  const a = Looscid.A11Y_NOW; if (!a || !a.quietHours) return false;
  const p = function (s) { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "")); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const f = p(a.quietFrom), t = p(a.quietTo); if (f === null || t === null || f === t) return false;
  const now = d || (window.__LC_NOW ? new Date(window.__LC_NOW) : new Date()), n = now.getHours() * 60 + now.getMinutes();
  return f < t ? (n >= f && n < t) : (n >= f || n < t);
}
// Auto-play media (Settings > Customizability > Media): the one check every media player uses.
function lcAutoplayAllowed() { const m = Looscid.A11Y_NOW.autoplay || "wifi"; if (m === "always") return true; if (m === "never") return false; try { const c = navigator.connection; return !!(c && (c.type === "wifi" || c.type === "ethernet")); } catch (e) { return false; } }
function lcHapticsSupported() { return typeof navigator !== "undefined" && typeof navigator.vibrate === "function"; }
Looscid.lcLastBuzz = 0;
function lcBuzz(kind) {
  const a = Looscid.A11Y_NOW; if (!a.haptics || !lcHapticsSupported() || lcQuietNow()) return;
  const now = Date.now(); if (now - Looscid.lcLastBuzz < 340) return; Looscid.lcLastBuzz = now; // three pulses a second at most
  const pat = kind === "error" ? [30, 80, 30] : kind === "alerts" ? [40] : [15];
  try { navigator.vibrate(a.calmMode ? pat.map(function (x, i) { return i % 2 ? x : Math.round(x * 0.7); }) : pat); } catch (e) {}
}
/* --- Emoji, timestamps and the words each Dream is read with ------------- */
const LC_EMOJI = { "😀": "grinning face", "😃": "grinning face with big eyes", "😄": "grinning face with smiling eyes", "😁": "beaming face", "😆": "grinning squinting face", "😅": "grinning face with sweat", "🤣": "rolling on the floor laughing", "😂": "face with tears of joy", "🙂": "slightly smiling face", "😉": "winking face", "😊": "smiling face with smiling eyes", "😇": "smiling face with halo", "🥰": "smiling face with hearts", "😍": "smiling face with heart eyes", "😘": "face blowing a kiss", "😋": "face savoring food", "😛": "face with tongue", "😜": "winking face with tongue", "🤪": "zany face", "🤔": "thinking face", "🤗": "hugging face", "🤫": "shushing face", "😐": "neutral face", "😑": "expressionless face", "😶": "face without mouth", "🙄": "face with rolling eyes", "😏": "smirking face", "😬": "grimacing face", "😌": "relieved face", "😔": "pensive face", "😪": "sleepy face", "😴": "sleeping face", "😷": "face with medical mask", "🤒": "face with thermometer", "🥵": "hot face", "🥶": "cold face", "🥴": "woozy face", "😵": "dizzy face", "🤯": "exploding head", "🤠": "cowboy hat face", "🥳": "partying face", "😎": "smiling face with sunglasses", "🤓": "nerd face", "😕": "confused face", "😟": "worried face", "🙁": "slightly frowning face", "😮": "face with open mouth", "😲": "astonished face", "😳": "flushed face", "🥺": "pleading face", "😢": "crying face", "😭": "loudly crying face", "😱": "face screaming in fear", "😤": "face with steam from nose", "😡": "pouting face", "😠": "angry face", "🤬": "face with symbols on mouth", "💀": "skull", "💩": "pile of poo", "🤡": "clown face", "👻": "ghost", "👽": "alien", "🤖": "robot", "😺": "grinning cat", "❤️": "red heart", "❤": "red heart", "🧡": "orange heart", "💛": "yellow heart", "💚": "green heart", "💙": "blue heart", "💜": "purple heart", "🖤": "black heart", "🤍": "white heart", "💔": "broken heart", "💕": "two hearts", "💖": "sparkling heart", "💯": "hundred points", "💤": "zzz", "💫": "dizzy", "💥": "collision", "👋": "waving hand", "👌": "OK hand", "✌️": "victory hand", "🤞": "crossed fingers", "🤟": "love-you gesture", "👍": "thumbs up", "👎": "thumbs down", "👏": "clapping hands", "🙌": "raising hands", "🙏": "folded hands", "💪": "flexed biceps", "👀": "eyes", "🧠": "brain", "🔥": "fire", "✨": "sparkles", "⭐": "star", "🌟": "glowing star", "🌙": "crescent moon", "☀️": "sun", "🌈": "rainbow", "⚡": "high voltage", "🎉": "party popper", "🎊": "confetti ball", "🎂": "birthday cake", "🎁": "wrapped gift", "🎵": "musical note", "🎶": "musical notes", "🎧": "headphone", "🎮": "video game", "📱": "mobile phone", "💻": "laptop", "⌨️": "keyboard", "📷": "camera", "📌": "pushpin", "📍": "round pushpin", "✅": "check mark button", "❌": "cross mark", "⚠️": "warning", "❓": "question mark", "❗": "exclamation mark", "➡️": "right arrow", "⬅️": "left arrow", "🚀": "rocket", "☕": "hot beverage", "🍕": "pizza", "🍔": "hamburger", "🍟": "french fries", "🍩": "doughnut", "🍪": "cookie", "🌸": "cherry blossom", "🍒": "cherries", "🌹": "rose", "🐶": "dog face", "🐱": "cat face", "🦄": "unicorn", "🐐": "goat", "🏆": "trophy", "⚽": "soccer ball", "🏀": "basketball", "👑": "crown", "💎": "gem stone", "💰": "money bag", "🙈": "see-no-evil monkey", "🤝": "handshake", "🫶": "heart hands", "🥲": "smiling face with tear", "🫠": "melting face", "🤌": "pinched fingers" };
Looscid.LC_EMOJI = LC_EMOJI;
const LC_EMOJI_RE = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*)/gu;
Looscid.LC_EMOJI_RE = LC_EMOJI_RE;
function lcEmojiName(e) { return LC_EMOJI[e] || LC_EMOJI[e.replace(/\uFE0F/g, "")] || LC_EMOJI[e + "\uFE0F"] || "emoji"; }
function lcSpeechText(t, a) {
  a = a || Looscid.A11Y_NOW; let s = String(t || "");
  if (a.speakEmoji === "skip") s = s.replace(LC_EMOJI_RE, "");
  else if (a.speakEmoji === "word") s = s.replace(LC_EMOJI_RE, " emoji ");
  else s = s.replace(LC_EMOJI_RE, function (m) { return " " + lcEmojiName(m) + " "; });
  if (a.speakTags === "skip") s = s.replace(/(^|\s)[#@](?=[\w])/g, "$1");
  return s.replace(/\s+/g, " ").replace(/\s+([,.!?;:])/g, "$1").trim();
}
function lcBrailleText(t, a) {
  a = a || Looscid.A11Y_NOW; let s = String(t || "");
  s = a.brailleEmoji === "strip" ? s.replace(LC_EMOJI_RE, "") : s.replace(LC_EMOJI_RE, function (m) { return ":" + lcEmojiName(m).replace(/\s+/g, "_") + ":"; });
  return s.replace(/\s+/g, " ").trim();
}
// "5m", "2h", "just now" -> short / full words
function lcTimeParts(time) {
  const s = String(time || "").trim(); let m;
  if (!s) return null;
  if (/^just now$|^now$/i.test(s)) return { short: "now", full: "just now" };
  if ((m = /^(\d+)\s*(s|m|h|d|w|y)$/i.exec(s))) { const n = +m[1], u = { s: "second", m: "minute", h: "hour", d: "day", w: "week", y: "year" }[m[2].toLowerCase()]; return { short: n + m[2].toLowerCase(), full: n + " " + u + (n === 1 ? "" : "s") + " ago" }; }
  return { short: s, full: s };
}
function lcDreamKind(d) { return d.redreamOf || d.isRedream ? "Redream" : d.replyTo || d.isReply ? "Reply" : "Dream"; }
// The words a Dream is announced with (speech) or shown with (braille), from the settings.
function lcDreamWords(d, mode, a) {
  if (lcTombstoneOf(d)) return "Dream deleted";
  a = a || Looscid.A11Y_NOW; const u = d.user || {}, kind = lcDreamKind(d), tp = lcTimeParts(d.time);
  if (mode === "braille") {
    const pre = a.braillePrefix !== false ? ({ Dream: "D:", Reply: "R:", Redream: "RD:" }[kind]) + " " : "";
    const tm = tp ? (a.brailleTime !== false ? tp.short : tp.full) : "";
    return (pre + (u.name || "") + (tm ? " " + tm : "") + ": " + lcBrailleText(d.text, a)).trim();
  }
  const v = a.verbosity || "normal", parts = [];
  const name = (v === "detailed" && kind !== "Dream" ? kind + " from " : "") + (u.name || "Someone") + (v === "detailed" && u.handle ? ", " + lcSpeechText(u.handle, a) : "");
  const text = lcSpeechText(d.text, a);
  const tm = v !== "short" && tp && a.speakTime !== "off" ? (a.speakTime === "short" ? tp.short : tp.full) : "";
  if (a.readOrder === "text") { parts.push(text); parts.push(name); } else { parts.push(name); parts.push(text); }
  if (tm) parts.push(tm);
  if (v === "detailed" && !a.calmFeed) parts.push(fmt(d.likes || 0) + ((d.likes || 0) === 1 ? " like" : " likes") + ", " + fmt(lcReplyCount(d)) + (lcReplyCount(d) === 1 ? " reply" : " replies") + ", " + fmt(d.redreams || 0) + ((d.redreams || 0) === 1 ? " Redream" : " Redreams"));
  return parts.filter(Boolean).join(". ").replace(/\.\./g, ".");
}
function lcFiltered(d, a) {
  const tomb = lcTombstoneOf(d);
  if (tomb) return lcTombstoneShows(tomb, d) ? null : { hide: true }; // Nov 8 2026: no replies, no trace
  if (d.user === ME && LC_DELETED_DREAMS.has(String(d.id))) return { hide: true };
  a = a || Looscid.A11Y_NOW; const t = " " + lcNorm(d.text) + " ", hit = function (w) { const n = lcNorm(w); return n && t.indexOf(" " + n + " ") >= 0 || (n && n.indexOf(" ") > 0 && t.indexOf(n) >= 0); };
  if (d.user && typeof d.user === "object" && lcBlockedUser(d.user)) return { hide: true, blockedUser: true };
  // Build 147 (Feditext's profile menu): Mute hides a Dreamor's Dreams; Hide Redreams hides the Redreams they make.
  if (d.user && typeof d.user === "object" && d.user !== ME && lcIsMuted(d.user)) return { hide: true, mutedUser: true };
  if (d.reddreamer && typeof d.reddreamer === "object" && lcPeopleHas("looscid_hide_redreams", d.reddreamer.handle)) return { hide: true, hiddenRedream: true };
  if (d.circleId != null && lcBlocked("circles").indexOf(String(d.circleId)) >= 0) return { hide: true, blockedCircle: true };
  const bw = lcBlocked("words").find(hit); if (bw) return { bw: bw };
  const mute = lcWords(a.mutedWords).find(hit); if (mute) return { hide: true, word: mute };
  const cw = lcWords(a.cwWords).find(hit); if (cw) return { cw: cw };
  return null;
}
/* --- Read-aloud (speechSynthesis), with ducking and pitch cues ----------- */
const LcSpeech = (function () {
  const ok = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
  let ducked = false;
  function voices() { try { return ok ? window.speechSynthesis.getVoices() : []; } catch (e) { return []; } }
  function duck(on) { if (on === ducked) return; ducked = on; try { if (Music.duck) Music.duck(on); } catch (e) {} }
  // parts: [{ text, secondary }]; secondary parts drop pitch when Pitch cues are on.
  function speak(parts, opts) {
    if (!ok) { announce("Read aloud isn't available in this browser."); return false; }
    const a = Looscid.A11Y_NOW, ss = window.speechSynthesis; try { ss.cancel(); } catch (e) {}
    if (typeof parts === "string") parts = [{ text: parts }];
    const vs = voices(), v = a.ttsVoice ? vs.find(function (x) { return x.voiceURI === a.ttsVoice || x.name === a.ttsVoice; }) : null;
    const list = parts.filter(function (p) { return p && String(p.text || "").trim(); });
    list.forEach(function (p, i) {
      const u = new SpeechSynthesisUtterance(lcSpeechText(p.text, a));
      if (v) u.voice = v;
      u.rate = Math.max(0.5, Math.min(2, (+a.ttsRate || 100) / 100));
      const base = Math.max(0.5, Math.min(1.5, (+a.ttsPitch || 100) / 100));
      u.pitch = p.secondary && a.pitchCues !== false ? Math.max(0.1, base * 0.8) : base;
      if (i === 0) u.onstart = function () { if (a.ducking !== false) duck(true); };
      if (i === list.length - 1) { u.onend = u.onerror = function () { duck(false); if (opts && opts.onEnd) opts.onEnd(); }; }
      try { ss.speak(u); } catch (e) {}
    });
    window.__lcSpoke = list.map(function (p) { return (p.secondary ? "~" : "") + lcSpeechText(p.text, a); });
    return true;
  }
  function stop() { try { if (ok) window.speechSynthesis.cancel(); } catch (e) {} duck(false); }
  return { ok: ok, speak: speak, stop: stop, voices: voices, duck: duck, ducked: function () { return ducked; } };
})();
Looscid.LcSpeech = LcSpeech;
function lcDreamSpeechParts(d) {
  const u = d.user || {}, kind = lcDreamKind(d), tp = lcTimeParts(d.time), a = Looscid.A11Y_NOW;
  const parts = [{ text: (kind !== "Dream" ? kind + " from " : "") + (u.name || "Someone") }, { text: d.text }];
  if (a.readOrder === "text") parts.reverse();
  if (tp && a.speakTime !== "off") parts.push({ text: a.speakTime === "short" ? tp.short : tp.full, secondary: true });
  if (kind !== "Dream") parts[0].secondary = true;
  return parts;
}
/* --- Sound packs: Looscid, NexOS classic, Insomnia, and your own ---------- */
// Notes: [frequency Hz, start s, length s, wave?, gain?, slide-to Hz?]
// NexOS classic: the square-wave system sounds from NexOS Web (script.js SFX: install,
// uninstall, error, update, blip, key) at NexOS's own levels. Insomnia: the soft sine
// chimes from Insomnia OS (click, tick, open, close, ding) through its echo.
// Earcon specs (round 5). Each sound is a list of ops played through one master -> limiter
// chain, the same way NexOS Web builds its sounds (script.js: tone(), click(), SFX, UI):
//   ["t", freq, at, dur, wave, gain, slideTo, attack, release]   a tone
//   ["c", freq, at, dur, gain, q, slideTo]                        a filtered-noise click
// Calm mode keeps every wave (beeps stay beeps); it only lowers the level a little and
// rounds off the top end. Pitch cues off: every tone plays at the first tone's pitch.
const LC_NOTE = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
Looscid.LC_NOTE = LC_NOTE;
const LcT = function (f, at, d, w, g, slide, att, rel) { return ["t", f, at || 0, d, w || "square", g == null ? 0.25 : g, slide || 0, att || 0, rel || 0]; };
Looscid.LcT = LcT;
// Round 6 synth voice: [ "s", f, at, d, wave, g, voices, detune cents, filter from, filter to, FM index ].
const LcS = function (f, at, d, w, g, n, det, fA, fB, fm) { return ["s", f, at || 0, d, w || "sawtooth", g == null ? 0.12 : g, n || 1, det || 0, fA || 6000, fB || 1200, fm || 0]; };
Looscid.LcS = LcS;
const LcC = function (f, at, d, g, q, slide) { return ["c", f, at || 0, d, g == null ? 0.3 : g, q || 1, slide || 0]; };
Looscid.LcC = LcC;
const N_ = LC_NOTE;
Looscid.N_ = N_;
const LC_PACKS = {
  // NexOS classic: ported from NexOS Web (github.com/2three1y/nexos, gh-pages, script.js SFX and UI).
  nexos: {
    label: "Looscid OS classic", echo: false, gain: 1, chimes: true, cmdVoice: "square",
    sounds: {
      boot:     { label: "Boot chime", ops: [60, 64, 67, 72].map(function (m, i) { return LcT(N_(m), i * 0.09, 0.22, "triangle", 0.4); }).concat([LcT(N_(84), 0.36, 0.5, "sine", 0.25)]) },          // SFX.boot
      send:     { label: "Send", ops: [LcC(1800, 0, 0.11, 0.28, 0.9, 500), LcC(140, 0.1, 0.03, 0.4, 0.8), LcT(2637, 0.14, 0.7, "sine", 0.22, 0, 0.003)] }, // UI.enter: carriage return and bell
      like:     { label: "Like", ops: [LcT(700, 0, 0.07, "triangle", 0.24), LcT(1050, 0.07, 0.1, "triangle", 0.24)] },        // UI.on
      newDream: { label: "New Dream", ops: [74, 79, 86].map(function (m, i) { return LcT(N_(m), i * 0.08, 0.12, "square", 0.22); }) }, // SFX.update
      error:    { label: "Error", ops: [LcT(140, 0, 0.12, "square", 0.32), LcT(140, 0.16, 0.18, "square", 0.32)] },          // SFX.error: low double buzz
      alerts:   { label: "Alert", ops: [84, 88, 91].map(function (m, k) { return LcT(N_(m), k * 0.12, 0.1, "square", 0.26); }) }, // one round of the Clock alarm
      feedSwitch: { label: "Feed switch", ops: [LcC(2600, 0, 0.012, 0.25, 1.2), LcT(1200, 0.006, 0.025, "triangle", 0.12)] }, // UI.nav (steady)
      focus:    { label: "Focus move", ops: [LcT(880, 0, 0.045, "square", 0.11)] },                                          // SFX.blip, a short beep
      // Round 6 (2three1y): open = Insomnia's Good Morning bloom (Db Ab C F C, its boot chime), 2.5x faster; close and Back =
      // its Good Night chime (G E C G C), 3x faster. Same notes, same octave shimmer; they also play on every page, menu or dialog open/close.
      open:     { label: "Good Morning", ops: [[277.2, 0], [415.3, .072], [523.3, .144], [698.5, .216], [1046.5, .312]].reduce(function (a, n) { return a.concat([LcT(n[0], n[1], 0.3, "sine", 0.26, 0, 0.012, 0.2), LcT(n[0] * 2.001, n[1], 0.18, "sine", 0.05, 0, 0.012)]); }, []) },
      close:    { label: "Good Night", ops: [[784, 0], [659.3, .117], [523.3, .233], [392, .35], [261.6, .5]].reduce(function (a, n) { return a.concat([LcT(n[0], n[1], 0.28, "sine", 0.26, 0, 0.01, 0.2), LcT(n[0] * 2.001, n[1], 0.16, "sine", 0.045, 0, 0.01)]); }, []).concat([LcT(130.8, 0.5, 0.42, "triangle", 0.16, 0, 0.05)]) },
      run:      { label: "Done", ops: [LcT(N_(76), 0, 0.05, "square", 0.13), LcT(N_(84), 0.06, 0.12, "triangle", 0.28)] },    // UI.equals
      settings: { label: "Settings", ops: [LcC(1600, 0, 0.012, 0.3, 2), LcC(3200, 0.03, 0.01, 0.22, 2), LcT(N_(79), 0.06, 0.1, "triangle", 0.2)] }, // UI.settings
      feed:     { label: "Feed", ops: [LcT(N_(67), 0, 0.08, "triangle", 0.28), LcT(N_(72), 0.07, 0.09, "triangle", 0.28), LcT(N_(79), 0.14, 0.18, "triangle", 0.28)] }, // UI.home
      circles:  { label: "Circles", ops: [72, 76, 79, 83].map(function (m, i) { return LcT(N_(m), i * 0.045, 0.07, "triangle", 0.22); }) }, // UI.apps
      help:     { label: "Help", ops: [LcT(N_(81), 0, 0.12, "sine", 0.3, N_(84)), LcT(N_(88), 0.12, 0.25, "sine", 0.3, N_(91))] },    // UI.help
      clear:    { label: "Clear", ops: [LcC(900, 0, 0.18, 0.3, 0.8, 4500), LcT(N_(69), 0.16, 0.07, "triangle", 0.22)] },       // UI.clear
      on:       { label: "Sound on", ops: [LcT(700, 0, 0.07, "triangle", 0.24), LcT(1050, 0.07, 0.1, "triangle", 0.24)] },     // UI.on
      off:      { label: "Sound off", ops: [LcT(1050, 0, 0.07, "triangle", 0.24), LcT(700, 0.07, 0.11, "triangle", 0.24)] },   // UI.off
      link:     { label: "Link", ops: [LcT(1500, 0, 0.05, "sine", 0.22, 2300)] },                                           // UI.fill: a rising chirp
      install:  { label: "Install", ops: [60, 64, 67, 72].map(function (m, i) { return LcT(N_(m), i * 0.075, 0.13, "square", 0.24); }) }, // SFX.install
      uninstall:{ label: "Uninstall", ops: [LcT(N_(67), 0, 0.12, "square", 0.24), LcT(N_(60), 0.13, 0.2, "square", 0.24)] },   // SFX.uninstall
    },
  },
  // Looscid: its own loud, classic beeps and boops (round 5), one distinct shape per event.
  looscid: {
    label: "Looscid", echo: false, gain: 1,
    sounds: {
      boot:     { label: "Boot chime", ops: [72, 76, 79, 84].map(function (m, i) { return LcT(N_(m), i * 0.08, 0.16, "square", 0.18); }).concat([LcT(N_(91), 0.34, 0.45, "triangle", 0.3)]) },
      send:     { label: "Send", ops: [LcT(N_(76), 0, 0.06, "square", 0.17), LcT(N_(83), 0.06, 0.1, "square", 0.17), LcT(N_(95), 0.14, 0.12, "sine", 0.16)] },
      like:     { label: "Like", ops: [LcT(N_(88), 0, 0.05, "triangle", 0.32), LcT(N_(93), 0.05, 0.09, "triangle", 0.3)] },
      newDream: { label: "New Dream", ops: [LcT(N_(72), 0, 0.06, "square", 0.15), LcT(N_(79), 0.06, 0.06, "square", 0.15), LcT(N_(84), 0.12, 0.14, "triangle", 0.3)] },
      error:    { label: "Error", ops: [LcT(196, 0, 0.12, "square", 0.26, 147), LcT(147, 0.15, 0.17, "square", 0.26)] },
      alerts:   { label: "Alerts", ops: [LcT(N_(91), 0, 0.06, "square", 0.17), LcT(N_(91), 0.1, 0.06, "square", 0.17), LcT(N_(96), 0.2, 0.12, "triangle", 0.28)] },
      feedSwitch: { label: "Feed switch", ops: [LcT(660, 0, 0.05, "triangle", 0.26), LcC(2400, 0, 0.01, 0.12, 1.5)] },
      focus:    { label: "Focus move", ops: [LcT(1320, 0, 0.032, "square", 0.08)] },
      open:     { label: "Open", ops: [LcT(440, 0, 0.07, "square", 0.15, 880), LcT(880, 0.07, 0.06, "square", 0.12)] },
      close:    { label: "Close", ops: [LcT(330, 0, 0.1, "triangle", 0.34, 150)] },
      run:      { label: "Done", ops: [LcT(N_(84), 0, 0.05, "square", 0.13), LcT(N_(88), 0.05, 0.1, "triangle", 0.28)] },
      settings: { label: "Settings", ops: [LcC(2000, 0, 0.012, 0.22, 2), LcT(N_(76), 0.03, 0.06, "square", 0.13), LcT(N_(71), 0.09, 0.09, "square", 0.13)] },
      feed:     { label: "Feed", ops: [LcT(N_(72), 0, 0.06, "triangle", 0.28), LcT(N_(79), 0.06, 0.1, "triangle", 0.28)] },
      circles:  { label: "Circles", ops: [LcT(N_(67), 0, 0.05, "square", 0.13), LcT(N_(71), 0.05, 0.05, "square", 0.13), LcT(N_(74), 0.1, 0.09, "square", 0.13)] },
      help:     { label: "Help", ops: [LcT(N_(76), 0, 0.07, "sine", 0.3), LcT(N_(81), 0.07, 0.11, "sine", 0.3)] },
      clear:    { label: "Clear", ops: [LcC(800, 0, 0.15, 0.26, 0.8, 4000)] },
      on:       { label: "Sound on", ops: [LcT(N_(72), 0, 0.06, "square", 0.15), LcT(N_(79), 0.06, 0.1, "square", 0.15)] },
      off:      { label: "Sound off", ops: [LcT(N_(79), 0, 0.06, "square", 0.15), LcT(N_(72), 0.06, 0.1, "square", 0.15)] },
      link:     { label: "Link", ops: [LcT(1760, 0, 0.045, "sine", 0.22, 2093)] },
      install:  { label: "Saved", ops: [LcT(N_(79), 0, 0.06, "square", 0.14), LcT(N_(84), 0.06, 0.1, "triangle", 0.26)] },
      uninstall:{ label: "Deleted", ops: [LcT(N_(76), 0, 0.07, "square", 0.14), LcT(N_(67), 0.08, 0.14, "triangle", 0.26)] },
      // Build 152 (2three1y, Oct 12 6:53 PM: "We can earcons per item"): one new sound for each Inbox type that used the plain
      // Alert sound. Gentle (sine and triangle, low levels), short, and each its own shape. Every existing sound is unchanged.
      inboxMention: { label: "Mention", ops: [LcT(N_(84), 0, 0.06, "sine", 0.24, N_(91)), LcT(N_(91), 0.08, 0.05, "triangle", 0.18)] },           // a chirp up, then a pip: "@ you"
      inboxReply:   { label: "Reply", ops: [LcT(N_(81), 0, 0.06, "triangle", 0.22), LcT(N_(76), 0.07, 0.12, "triangle", 0.22)] },                  // a call and its answer, falling
      inboxLike:    { label: "Liked", ops: [LcT(N_(77), 0, 0.13, "sine", 0.24, N_(84)), LcT(N_(89), 0.07, 0.1, "sine", 0.07)] },                   // a warm swell up, with a soft octave
      inboxRedream: { label: "Redreamed", ops: [79, 83, 86, 79].map(function (m, i) { return LcT(N_(m), i * 0.05, 0.045, "triangle", 0.17); }) }, // a little loop back to where it started
      inboxQuote:   { label: "Quoted", ops: [LcC(3000, 0, 0.01, 0.12, 2), LcC(3000, 0.045, 0.01, 0.12, 2), LcT(N_(74), 0.09, 0.11, "triangle", 0.22)] }, // two tiny quote-mark clicks, then a note
      inboxFollow:  { label: "New Dreamor", ops: [69, 73, 76].map(function (m, i) { return LcT(N_(m), i * 0.06, 0.06, "sine", 0.22); }).concat([LcT(N_(81), 0.18, 0.14, "sine", 0.2)]) }, // a soft welcome, rising
      inboxMessage: { label: "Message", ops: [LcT(N_(67), 0, 0.05, "triangle", 0.24), LcT(N_(67), 0.09, 0.05, "triangle", 0.24), LcT(N_(74), 0.18, 0.1, "sine", 0.2)] }, // a low knock-knock, then hello
    },
  },
  // Insomnia OS (os/apps/insomnia/script.js A.play): its own click, tick, open, close, ding, boot and goodnight,
  // through a soft echo like its chime bus. Round 6 maps each Looscid event to the closest one (see the round 6 report).
  insomnia: {
    label: "Insomnia", echo: true, gain: 2.2, cmdVoice: "sine",
    sounds: {
      boot:     { label: "Good Morning", ops: [[277.2, 0], [415.3, .18], [523.3, .36], [698.5, .54], [1046.5, .78]].reduce(function (a, n) { return a.concat([LcT(n[0], n[1], 1.2, "sine", 0.2, 0, 0.04, 0.8), LcT(n[0] * 2.001, n[1], 0.8, "sine", 0.04, 0, 0.04)]); }, []) }, // A.play("boot")
      send:     { label: "Ding", ops: [LcT(1318, 0, 0.35, "sine", 0.18, 0, 0.005, 0.25), LcT(1976, 0, 0.25, "sine", 0.06, 0, 0.005)] },          // "ding"
      like:     { label: "Ding", ops: [LcT(1318, 0, 0.3, "sine", 0.16, 0, 0.005, 0.2)] },                                                       // "ding", short
      newDream: { label: "Ding", ops: [LcT(1318, 0, 0.5, "sine", 0.18, 0, 0.005, 0.35), LcT(1976, 0, 0.35, "sine", 0.06, 0, 0.005)] },          // "ding"
      error:    { label: "Error", ops: [LcT(220, 0, 0.18, "triangle", 0.2), LcT(196, 0.16, 0.22, "triangle", 0.2)] },                         // derived: a low falling pair in Insomnia's triangle voice
      alerts:   { label: "Double ding", ops: [LcT(1318, 0, 0.3, "sine", 0.18, 0, 0.005, 0.2), LcT(1760, 0.14, 0.4, "sine", 0.16, 0, 0.005, 0.28)] }, // "ding", then a fourth up
      feedSwitch: { label: "Tick", ops: [LcT(900, 0, 0.02, "square", 0.05)] },                                                                  // "tick"
      focus:    { label: "Tick", ops: [LcT(900, 0, 0.02, "square", 0.05)] },                                                                     // "tick"
      key:      { label: "Click", ops: [LcT(1400, 0, 0.03, "square", 0.08)] },                                                                   // "click"
      open:     { label: "Open", ops: [LcT(660, 0, 0.09, "triangle", 0.2), LcT(990, 0.06, 0.12, "triangle", 0.17)] },                          // "open"
      close:    { label: "Close", ops: [LcT(880, 0, 0.08, "triangle", 0.17), LcT(587, 0.05, 0.12, "triangle", 0.14)] },                        // "close"
      run:      { label: "Ding", ops: [LcT(1318, 0, 0.3, "sine", 0.18, 0, 0.005, 0.2), LcT(1976, 0, 0.2, "sine", 0.06, 0, 0.005)] },           // "ding": success
      settings: { label: "Open", ops: [LcT(660, 0, 0.09, "triangle", 0.2), LcT(990, 0.06, 0.12, "triangle", 0.17)] },
      feed:     { label: "Open", ops: [LcT(660, 0, 0.09, "triangle", 0.2), LcT(990, 0.06, 0.12, "triangle", 0.17)] },
      circles:  { label: "Open", ops: [LcT(660, 0, 0.09, "triangle", 0.2), LcT(990, 0.06, 0.12, "triangle", 0.17)] },
      help:     { label: "Ding", ops: [LcT(1318, 0, 0.3, "sine", 0.16, 0, 0.005, 0.2)] },
      clear:    { label: "Close", ops: [LcT(880, 0, 0.08, "triangle", 0.17), LcT(587, 0.05, 0.12, "triangle", 0.14)] },
      on:       { label: "Toggle on", ops: [LcT(660, 0, 0.06, "triangle", 0.18), LcT(990, 0.04, 0.08, "triangle", 0.16)] },                    // "open", shorter
      off:      { label: "Toggle off", ops: [LcT(880, 0, 0.06, "triangle", 0.16), LcT(587, 0.04, 0.08, "triangle", 0.14)] },                  // "close", shorter
      link:     { label: "Click", ops: [LcT(1400, 0, 0.03, "square", 0.08)] },
      install:  { label: "Ding", ops: [LcT(1318, 0, 0.3, "sine", 0.18, 0, 0.005, 0.2), LcT(1976, 0, 0.2, "sine", 0.06, 0, 0.005)] },
      uninstall:{ label: "Good Night", ops: [[784, 0], [659.3, .117], [523.3, .233]].map(function (n) { return LcT(n[0], n[1], 0.25, "sine", 0.2, 0, 0.01, 0.18); }) },
    },
  },
  // Hyper Synth (round 6): bright detuned supersaw stabs and plucky square/saw leads with a fast filter sweep and a
  // little FM sparkle, after the synths in the Looscid beats. Every sound is under 250 ms. LcS = a synth voice.
  synth: {
    label: "Hyper Synth", echo: false, gain: 1, cmdVoice: "sawtooth",
    sounds: {
      boot:     { label: "Arp up", ops: [72, 76, 79, 84].map(function (m, i) { return LcS(N_(m), i * 0.05, 0.08, "sawtooth", 0.13, 3, 18, 8000, 1500, 0.3); }) },
      open:     { label: "Rising arp", ops: [72, 76, 79].map(function (m, i) { return LcS(N_(m), i * 0.05, 0.08, "sawtooth", 0.14, 3, 18, 7000, 1500); }) },
      close:    { label: "Falling arp", ops: [79, 76, 72].map(function (m, i) { return LcS(N_(m), i * 0.05, 0.08, "sawtooth", 0.14, 3, 18, 7000, 1200); }) },
      error:    { label: "Low buzz", ops: [LcS(110, 0, 0.2, "square", 0.18, 3, 35, 1800, 400)] },
      run:      { label: "Chord stab", ops: [72, 76, 79].map(function (m, i) { return LcS(N_(m), 0, 0.18, "sawtooth", 0.1, 3, 14, 9000, 1800, i === 2 ? 0.5 : 0); }) },
      send:     { label: "Chord stab", ops: [72, 76, 79].map(function (m, i) { return LcS(N_(m), 0, 0.18, "sawtooth", 0.1, 3, 14, 9000, 1800, i === 2 ? 0.5 : 0); }) },
      on:       { label: "Up blip", ops: [LcT(880, 0, 0.07, "square", 0.14, 1320)] },
      off:      { label: "Down blip", ops: [LcT(1320, 0, 0.07, "square", 0.14, 880)] },
      like:     { label: "Up blip", ops: [LcT(880, 0, 0.07, "square", 0.14, 1320)] },
      alerts:   { label: "Hook", ops: [LcS(N_(81), 0, 0.09, "sawtooth", 0.15, 2, 12, 8000, 2000, 0.6), LcS(N_(88), 0.11, 0.11, "sawtooth", 0.15, 2, 12, 8000, 2000, 0.6)] },
      newDream: { label: "Hook", ops: [LcS(N_(79), 0, 0.08, "sawtooth", 0.14, 2, 12, 8000, 2000, 0.6), LcS(N_(86), 0.1, 0.1, "sawtooth", 0.14, 2, 12, 8000, 2000, 0.6)] },
      focus:    { label: "Pluck", ops: [LcS(1760, 0, 0.04, "square", 0.09, 1, 0, 6000, 900)] },
      feedSwitch: { label: "Pluck", ops: [LcS(1320, 0, 0.04, "square", 0.09, 1, 0, 6000, 900)] },
      key:      { label: "Tick", ops: [LcC(4200, 0, 0.015, 0.32, 3)] },
      link:     { label: "Chirp", ops: [LcS(1500, 0, 0.06, "square", 0.1, 1, 0, 9000, 2500, 0.8)] },
      settings: { label: "Rising arp", ops: [67, 72, 79].map(function (m, i) { return LcS(N_(m), i * 0.045, 0.07, "sawtooth", 0.13, 3, 16, 7000, 1500); }) },
      feed:     { label: "Rising arp", ops: [72, 79, 84].map(function (m, i) { return LcS(N_(m), i * 0.045, 0.07, "sawtooth", 0.13, 3, 16, 7000, 1500); }) },
      circles:  { label: "Rising arp", ops: [72, 76, 79, 83].map(function (m, i) { return LcS(N_(m), i * 0.04, 0.06, "square", 0.12, 2, 12, 7000, 1500); }) },
      help:     { label: "Hook", ops: [LcS(N_(76), 0, 0.08, "square", 0.13, 2, 10, 7000, 1800), LcS(N_(83), 0.1, 0.1, "square", 0.13, 2, 10, 7000, 1800)] },
      clear:    { label: "Falling arp", ops: [84, 79, 72].map(function (m, i) { return LcS(N_(m), i * 0.045, 0.07, "sawtooth", 0.13, 3, 16, 7000, 1200); }) },
      install:  { label: "Chord stab", ops: [72, 76, 79].map(function (m) { return LcS(N_(m), 0, 0.18, "sawtooth", 0.1, 3, 14, 9000, 1800); }) },
      uninstall:{ label: "Falling arp", ops: [79, 76, 72].map(function (m, i) { return LcS(N_(m), i * 0.05, 0.08, "sawtooth", 0.14, 3, 18, 7000, 1200); }) },
    },
  },
  // Round 6.6 (2three1y, 5:18 PM): Soundvault as a Soundpack. Soundvault (his project, in More, Projects) lists these
  // sounds; they stream from where Soundvault links them (MG Storage) when one plays, under their own terms. Nothing is
  // copied into Looscid. A sound Soundvault doesn't have plays Looscid's own.
  soundvault: {
    label: "Soundvault", echo: false, gain: 1, cmdVoice: "triangle",
    stream: {
      focus:    ["Focus", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/Focus.wav"],
      open:     ["Quick nav on", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/QuickNavOn.wav"],
      alerts:   ["Alert", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/Alert.wav"],
      newDream: ["Announcement", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/Announcement.wav"],
      run:      ["Actions available", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/ActionsAvailable.wav"],
      on:       ["Braille display connected", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/BrailleDisplayConnected.wav"],
      boot:     ["Web page loaded", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/WebPageLoaded.wav"],
      feed:     ["Web page loaded", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/WebPageLoaded.wav"],
      settings: ["Web page loaded", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/WebPageLoaded.wav"],
      circles:  ["Web page loaded", "https://files.mad-gamer.com/Audio/macOS%20VoiceOver%20Sounds/WebPageLoaded.wav"],
    },
    sounds: {},
  },
  // Round 6.6 (2three1y): FastSM-inspired. ORIGINAL sounds made here with WebAudio, in the spirit of FastSMRW by masonasons
  // (an accessible Mastodon and Bluesky client): short, soft, round blips with quick glides and airy swooshes.
  // FastSMRW has no license, so no code or audio from it is copied. Opt-in in Settings, Earcons, Sound pack.
  fastsm: {
    label: "Soft Blips", echo: false, gain: 1.3, cmdVoice: "sine",
    sounds: {
      boot:     { label: "Soft rise", ops: [67, 71, 74, 79].map(function (m, i) { return LcT(N_(m), i * 0.06, 0.16, "sine", 0.26, 0, 0.004, 0.08); }) },
      send:     { label: "Swoosh and pop", ops: [LcC(900, 0, 0.12, 0.22, 0.7, 3200), LcT(N_(84), 0.1, 0.09, "sine", 0.28, N_(91), 0.003, 0.05)] },
      like:     { label: "Bubble up", ops: [LcT(N_(76), 0, 0.06, "sine", 0.3, N_(83), 0.002, 0.03), LcT(N_(88), 0.06, 0.08, "sine", 0.24, 0, 0.002, 0.05)] },
      newDream: { label: "Water drop", ops: [LcT(1400, 0, 0.09, "sine", 0.3, 700, 0.002, 0.05)] },
      error:    { label: "Soft bonk", ops: [LcT(330, 0, 0.11, "triangle", 0.34, 196, 0.003, 0.06), LcT(196, 0.13, 0.16, "triangle", 0.3, 147, 0.003, 0.08)] },
      alerts:   { label: "Ding ding", ops: [LcT(N_(88), 0, 0.14, "sine", 0.26, 0, 0.002, 0.1), LcT(N_(84), 0.15, 0.2, "sine", 0.24, 0, 0.002, 0.14)] },
      feedSwitch: { label: "Flick", ops: [LcC(2600, 0, 0.03, 0.22, 2, 1600), LcT(N_(81), 0.01, 0.04, "sine", 0.16, 0, 0.002, 0.02)] },
      focus:    { label: "Tap", ops: [LcT(N_(93), 0, 0.025, "sine", 0.14, N_(88), 0.001, 0.015)] },
      key:      { label: "Soft tap", ops: [LcC(2400, 0, 0.012, 0.26, 2.4)] },
      keySpace: { label: "Soft thump", ops: [LcC(1200, 0, 0.02, 0.28, 1.2)] },
      keyDelete:{ label: "Soft back tick", ops: [LcC(1800, 0, 0.012, 0.24, 2.4, 1100), LcC(1100, 0.02, 0.012, 0.2, 2.4)] },
      keyEnter: { label: "Soft pop", ops: [LcC(2200, 0, 0.012, 0.24, 2.4), LcT(N_(76), 0.025, 0.05, "sine", 0.16, 0, 0.002, 0.03)] },
      open:     { label: "Glide up", ops: [LcT(N_(72), 0, 0.09, "sine", 0.26, N_(79), 0.003, 0.05)] },
      close:    { label: "Glide down", ops: [LcT(N_(79), 0, 0.09, "sine", 0.26, N_(72), 0.003, 0.05)] },
      run:      { label: "Pop", ops: [LcT(N_(81), 0, 0.05, "sine", 0.3, N_(76), 0.002, 0.03)] },
      settings: { label: "Two-step up", ops: [LcT(N_(74), 0, 0.05, "triangle", 0.24, 0, 0.002, 0.03), LcT(N_(79), 0.055, 0.07, "triangle", 0.24, 0, 0.002, 0.05)] },
      feed:     { label: "Two-step up", ops: [LcT(N_(76), 0, 0.05, "sine", 0.26, 0, 0.002, 0.03), LcT(N_(83), 0.055, 0.07, "sine", 0.26, 0, 0.002, 0.05)] },
      circles:  { label: "Three-step up", ops: [72, 76, 79].map(function (m, i) { return LcT(N_(m), i * 0.05, 0.06, "sine", 0.24, 0, 0.002, 0.04); }) },
      help:     { label: "Question chirp", ops: [LcT(N_(79), 0, 0.06, "sine", 0.24, 0, 0.002, 0.03), LcT(N_(81), 0.07, 0.1, "sine", 0.24, N_(86), 0.002, 0.06)] },
      clear:    { label: "Swish", ops: [LcC(3000, 0, 0.1, 0.2, 0.8, 700)] },
      on:       { label: "Click up", ops: [LcT(N_(79), 0, 0.05, "triangle", 0.24, N_(86), 0.002, 0.03)] },
      off:      { label: "Click down", ops: [LcT(N_(86), 0, 0.05, "triangle", 0.24, N_(79), 0.002, 0.03)] },
      link:     { label: "Ping", ops: [LcT(N_(96), 0, 0.04, "sine", 0.14, 0, 0.001, 0.03)] },
      install:  { label: "Soft rise", ops: [72, 76, 79, 84].map(function (m, i) { return LcT(N_(m), i * 0.05, 0.1, "sine", 0.24, 0, 0.003, 0.06); }) },
      uninstall:{ label: "Soft fall", ops: [84, 79, 76, 72].map(function (m, i) { return LcT(N_(m), i * 0.05, 0.1, "sine", 0.24, 0, 0.003, 0.06); }) },
    },
  },
};
// Keep each built-in definition as the fallback for the optional synth module.
["on", "open", "close"].forEach(function (name) { LC_PACKS.looscid.sounds[name].synth = name; });
LC_PACKS.looscid.sounds.close_alt = { label: "Close", ops: LC_PACKS.looscid.sounds.close.ops, synth: "close_alt" };
Looscid.LC_PACKS = LC_PACKS;
const LC_EVENT_SWITCH = { send: "ev_send", like: "ev_like", newDream: "ev_newDream", error: "ev_error", alerts: "ev_alert", feedSwitch: "ev_feed", focus: "earconFocus", link: "linkPitch" };
// Build 152: the Inbox earcons share the Alert switch (Settings, Earcons, Event earcons, under Inbox earcons), as before.
["inboxMention", "inboxReply", "inboxLike", "inboxRedream", "inboxQuote", "inboxFollow", "inboxMessage"].forEach(function (k) { LC_EVENT_SWITCH[k] = "ev_alert"; });
Looscid.LC_EVENT_SWITCH = LC_EVENT_SWITCH;
/* --- Custom sound packs: a .zip or files, checked, saved in IndexedDB ------- */
const LC_PACK_DB = "looscid_soundpacks";
Looscid.LC_PACK_DB = LC_PACK_DB;
// Build 150: the Soundpacks database had the old prefix. Before the first use, its packs move into this one
// (a pack already here is kept), then the old database is deleted. Opening a database that isn't there would make
// it, so that open is cancelled in onupgradeneeded and nothing is made.
let lcPackMove = null;
function lcPackMigrate() {
  if (lcPackMove) return lcPackMove;
  lcPackMove = new Promise(function (done) {
    try {
      if (!window.indexedDB) { done(); return; }
      const OLD = LC_OLD_PREFIX + "soundpacks";
      let none = false;
      const r = indexedDB.open(OLD);
      r.onupgradeneeded = function () { none = true; try { r.transaction.abort(); } catch (e) {} };
      r.onerror = function (e) { try { if (e && e.preventDefault) e.preventDefault(); } catch (e2) {} done(); };
      r.onblocked = function () { done(); };
      r.onsuccess = function () {
        const old = r.result;
        if (none || !old.objectStoreNames.contains("packs")) { old.close(); try { indexedDB.deleteDatabase(OLD); } catch (e) {} done(); return; }
        const rows = [], tx = old.transaction("packs", "readonly"), cur = tx.objectStore("packs").openCursor();
        cur.onsuccess = function () { const c = cur.result; if (c) { rows.push([c.key, c.value]); c.continue(); } };
        tx.onerror = function () { old.close(); done(); };
        tx.oncomplete = function () {
          old.close();
          lcIdbOpen().then(function (db) {
            const t2 = db.transaction("packs", "readwrite"), s2 = t2.objectStore("packs");
            rows.forEach(function (kv) { const g = s2.get(kv[0]); g.onsuccess = function () { if (g.result === undefined) s2.put(kv[1], kv[0]); }; });
            t2.oncomplete = function () { db.close(); const d = indexedDB.deleteDatabase(OLD); d.onsuccess = d.onerror = d.onblocked = function () { done(); }; };
            t2.onerror = t2.onabort = function () { db.close(); done(); }; // the old database stays for the next try
          }, function () { done(); });
        };
      };
    } catch (e) { done(); }
  });
  return lcPackMove;
}
function lcIdb() { return lcPackMigrate().then(lcIdbOpen); }
function lcIdbOpen() {
  return new Promise(function (res, rej) {
    if (!window.indexedDB) { rej(new Error("This browser can't store Soundpacks.")); return; }
    const r = indexedDB.open(LC_PACK_DB, 1);
    r.onupgradeneeded = function () { r.result.createObjectStore("packs"); };
    r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error || new Error("Storage error")); };
  });
}
function lcIdbDo(mode, fn) { return lcIdb().then(function (db) { return new Promise(function (res, rej) { const tx = db.transaction("packs", mode), st = tx.objectStore("packs"); const r = fn(st); tx.oncomplete = function () { res(r && r.result); db.close(); }; tx.onerror = function () { rej(tx.error); db.close(); }; }); }); }
const lcPackGet = function () { return lcIdbDo("readonly", function (s) { return s.get("custom"); }); };
Looscid.lcPackGet = lcPackGet;
const LC_REPLIES = {}; // replies written this session, by Dream id (for Hear thread)
Looscid.LC_REPLIES = LC_REPLIES;
Looscid.LC_LAST_DREAM = null;
function lcCurrentDream() { return Looscid.LC_LAST_DREAM; }
Looscid.LC_UNDO_SET = null;
Looscid.LC_CUSTOM_PACK = null; // { files: [...], map: { event: fileName } } loaded from IndexedDB
function lcLoadCustomPack() { return lcPackGet().then(function (v) { Looscid.LC_CUSTOM_PACK = v || null; return Looscid.LC_CUSTOM_PACK; }, function () { return null; }); }
try { if (typeof window !== "undefined") setTimeout(lcLoadCustomPack, 0); } catch (e) {}
/* Round 7.39 (Carter, Oct 26 2026 6:04 PM): Looscid's slogan is exactly "Just Dream" (capital D, no period, nothing in front).
   Home's title is "Looscid - " + slogan, so it reads "Looscid - Just Dream". The startup screen, Welcome, About, the site's
   descriptions, the app manifest, the changelog page and the README all use it. It was "Accessibility first, always". */
const LOOSCID_SLOGAN = "Just Dream";
Looscid.LOOSCID_SLOGAN = LOOSCID_SLOGAN;
/* Round 6 versioning (2three1y, Oct 10 2026): YEAR.FEATURES.FIXES (BUILD), counted on the preview branch.
   A commit is a fix when its subject matches (?i)^\s*(fix|hotfix|bugfix|chore|typo|revert|patch|docs?|style|refactor|cleanup|tweak|ci)\b
   or has fix, fixes or fixed anywhere; anything else is a feature update. Builds = commits.
   Builds 1 to 135 are counted privately and never listed (27 fixes + 108 features); Round 6 is build 136 (a feature update)
   Round 6.1, the split into files, is build 137 (a fix update), and Round 6.2, the app icon, is build 138 (a fix update), and Round 6.3, saved Dreams and composer focus, is build 139 (a fix update), and Round 6.4, Dreams on Nostr, is build 140 (a feature update), and Round 6.5, the new composer and Replies, is build 141 (a feature update), and Round 6.5.1, Dreamor everywhere, is build 142 (a fix update), and Round 6.5.2, Cherry gets its own page, is build 143 (a feature update), and Round 6.5.3, Cherry in Commandbar, is build 144 (a feature update).
   version.json at the site root carries the same numbers; the update check compares its build. */
const LOOSCID_VERSION = "2026.139.59";
Looscid.LOOSCID_VERSION = LOOSCID_VERSION;
const LOOSCID_BUILD = 200;
Looscid.LOOSCID_BUILD = LOOSCID_BUILD;
/* Round 7.41 (Carter, Oct 26 2026: "not corpo shit"): every Round gets a codename. Round 7.42: every build has one, back to
   build 136. Set the next one here and in the new LC_VERSION_HISTORY entry (its codename field), version.json ("codename")
   and the CHANGELOG.md heading. Round 7.43: shown as "Codename: <the old version text>" everywhere (see lcCodenamed). */
const LOOSCID_ROUND = "Round 7.54";
const LOOSCID_CODENAME = "First Light";
Looscid.LOOSCID_ROUND = LOOSCID_ROUND; Looscid.LOOSCID_CODENAME = LOOSCID_CODENAME;
/* Round 7.41: the one line under the Home heading. Edit this one string to change what it says (empty string hides it). */
const LOOSCID_NOW_WORKING_ON = "sending photos, polls, links and places with your Dreams";
Looscid.LOOSCID_NOW_WORKING_ON = LOOSCID_NOW_WORKING_ON;
const LOOSCID_RELEASED = "2026-12-23T08:28:56.503Z"; // this update's commit time (version.json "released" matches)
Looscid.LOOSCID_RELEASED = LOOSCID_RELEASED;
// Round 11 fixes (QA round 10): About and Commandbar show only the time built into the running code, never version.json's
// (the build number stays the same across commits, so an older copy still running would show a newer commit's time).
function lcReleased() { return LOOSCID_RELEASED; }
Looscid.lcReleased = lcReleased;
/* --- Nov 1 2026 (Carter 4:53 PM): feature flags. flags.json at the site root turns a feature on or off without a new build,
   for everyone or only for some LooscidIDs. Shape: {"version":1,"devs":["carter"],"flags":{"name":{"enabled":true,"only":["carter"],"note":"..."}}}.
   "only" is a list of LooscidID usernames (no @, any case); empty or missing means everyone, when enabled.
   Fetched past every cache at start and when Looscid comes back to the front; it never blocks the app starting. If it can't
   load, every flag is off. Gate code with: if (LooscidFlags.on("name")) { ... }
   Testing override (Carter 4:59 PM, abuse blocking): localStorage "looscid.flags.override" (JSON, same shape as "flags", or
   "name": true/false) wins over the file ONLY when the signed-in LooscidID is on flags.json's top-level "devs" list. For
   everyone else it is ignored completely, and nothing in the address (no URL parameter) can ever turn a flag on or off.
   NOT SECURITY: flags only hide features in the app. Anyone can read the site's JS and flags.json, and a LooscidID's username
   lives on the device, so anything secret or server-side must also be checked on the server. Never trust a flag for security.
   A change fires "looscid-flags" on window, so an open screen can re-render. How to add or flip one: work notes / flags.json. */
const LC_FLAGS_OVERRIDE_KEY = "looscid.flags.override";
let lcFlagsFile = {}, lcFlagsDevs = [];
function lcFlagNames(a) { return Array.isArray(a) ? a.map(function (h) { return String(h || "").replace(/^@/, "").trim().toLowerCase(); }).filter(Boolean) : []; }
function lcFlagMe() { try { return lcMyHandle(); } catch (e) { return ""; } }
function lcFlagsOverride() {
  const me = lcFlagMe(); if (!me || lcFlagsDevs.indexOf(me) === -1) return {}; // devs only
  try { const o = JSON.parse(localStorage.getItem(LC_FLAGS_OVERRIDE_KEY) || "null"); return o && typeof o === "object" && !Array.isArray(o) ? (o.flags && typeof o.flags === "object" ? o.flags : o) : {}; } catch (e) { return {}; }
}
function lcFlagOn(name) {
  const o = lcFlagsOverride();
  const f = Object.prototype.hasOwnProperty.call(o, name) ? o[name] : (Object.prototype.hasOwnProperty.call(lcFlagsFile, name) ? lcFlagsFile[name] : null);
  if (typeof f === "boolean") return f;
  if (!f || typeof f !== "object" || f.enabled !== true) return false;
  const only = lcFlagNames(f.only);
  if (!only.length) return true;
  const me = lcFlagMe();
  return !!me && only.indexOf(me) !== -1;
}
function lcFlagsLoad() {
  let p;
  try {
    p = fetch("flags.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { return j && typeof j === "object" ? j : {}; }, function () { return {}; });
  } catch (e) { p = Promise.resolve({}); }
  return p.then(function (j) {
    const flags = j.flags && typeof j.flags === "object" && !Array.isArray(j.flags) ? j.flags : {}, devs = lcFlagNames(j.devs);
    const was = JSON.stringify([lcFlagsFile, lcFlagsDevs]); lcFlagsFile = flags; lcFlagsDevs = devs;
    if (JSON.stringify([flags, devs]) !== was) { try { window.dispatchEvent(new CustomEvent("looscid-flags")); } catch (e) {} }
    return flags;
  });
}
const LooscidFlags = {
  on: lcFlagOn,
  ready: lcFlagsLoad(),
  reload: lcFlagsLoad,
  list: function () { const all = Object.assign({}, lcFlagsFile, lcFlagsOverride()), out = {}; Object.keys(all).forEach(function (k) { out[k] = lcFlagOn(k); }); return out; },
  OVERRIDE_KEY: LC_FLAGS_OVERRIDE_KEY,
};
window.LooscidFlags = LooscidFlags; Looscid.LooscidFlags = LooscidFlags;
try { document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") lcFlagsLoad(); }); } catch (e) {}
/* --- Round 6: in-app update check. version.json (no-store) on load, every 10 minutes and when
   Looscid comes back to the front. A newer build shows one banner: Update now or Later. Never
   reloads by itself. Later hides that version until a newer one. Drafts autosave on this device. */
const LC_UPDATE_AUTO_KEY = "looscid_update_auto", LC_UPDATE_LATER_KEY = "looscid_update_later";
Looscid.LC_UPDATE_AUTO_KEY = LC_UPDATE_AUTO_KEY; Looscid.LC_UPDATE_LATER_KEY = LC_UPDATE_LATER_KEY;
Looscid.LC_UPDATE_SEEN = 0;
function lcUpdateAuto() { try { return localStorage.getItem(LC_UPDATE_AUTO_KEY) !== "off"; } catch (e) { return true; } }
function lcFetchVersion() {
  return fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
}
function lcCheckUpdate(manual) {
  if (!manual && !lcUpdateAuto()) return Promise.resolve(null);
  return lcFetchVersion().then(function (v) {
    const b = +(v && v.build) || 0;
    if (b > LOOSCID_BUILD) {
      let later = 0; try { later = +localStorage.getItem(LC_UPDATE_LATER_KEY) || 0; } catch (e) {}
      if (manual || later < b) { try { window.dispatchEvent(new CustomEvent("looscid:update", { detail: v })); } catch (e) {} }
      return v;
    }
    if (manual) announce("Looscid is up to date: " + lcCodenameLabel() + ".");
    return null;
  }, function () { if (manual) announce("Couldn't check for updates. Check your connection and try again."); return null; });
}
/* Round 7.22 (#165, Carter Oct 25 2026): a Home Screen web app (Add to Home Screen on iPhone) keeps running from memory and
   from its own cache, so a new version could sit unseen for days. The same check runs when it comes back to the front
   (visibilitychange and pageshow), the banner says "Update available" with an Update button, and Update first re-fetches
   the page's own files past the cache, so the reload really is the new version. Looscid has no service worker of its own;
   a leftover registration is only asked to update, never removed. */
function lcIsHomeScreenApp() { try { return !!(window.navigator.standalone || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)); } catch (e) { return false; } }
Looscid.lcIsHomeScreenApp = lcIsHomeScreenApp;
function lcRefreshAppFiles() {
  const urls = ["./", "index.html", "version.json"];
  try { document.querySelectorAll("script[src], link[rel=stylesheet][href]").forEach(function (el) { const u = el.getAttribute("src") || el.getAttribute("href"); if (u && !/^https?:/i.test(u) && !/vendor\//.test(u)) urls.push(u); }); } catch (e) {}
  const all = Promise.all(urls.map(function (u) { return fetch(u, { cache: "reload", credentials: "same-origin" }).catch(function () {}); }));
  return Promise.race([all, new Promise(function (r) { setTimeout(r, 4000); })]);
}
function lcApplyUpdate() {
  // Keep what's being written, then load the new version.
  try { const t = document.querySelector("textarea"); if (t && t.value && t.value.trim() && Looscid.A11Y_NOW.draftAutosave) localStorage.setItem(LC_AUTOSAVE_KEY, t.value); } catch (e) {}
  announce("Updating Looscid…");
  const go = function () { lcRefreshAppFiles().then(function () { try { location.reload(); } catch (e) {} }); };
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.update().catch(function () {}); })); }).then(go, go);
      return;
    }
  } catch (e) {}
  go();
}
function LcUpdateBanner() {
  const [v, setV] = useState(null);
  useEffect(function () {
    const on = function (e) {
      const d = e.detail || {}; setV(d);
      if (Looscid.LC_UPDATE_SEEN !== +d.build) { Looscid.LC_UPDATE_SEEN = +d.build; announce("Update available: " + lcCodenamed(d.codename, lcOldVersion(d.version, d.build)) + ". The Update button is at the top of the screen."); try { Earcon.play("alerts"); } catch (x) {} }
    };
    window.addEventListener("looscid:update", on);
    const first = setTimeout(function () { lcCheckUpdate(false); }, 1500);
    const iv = setInterval(function () { lcCheckUpdate(false); }, 10 * 60 * 1000);
    const vis = function () { if (document.visibilityState === "visible") lcCheckUpdate(false); };
    document.addEventListener("visibilitychange", vis);
    // #165: a Home Screen app or a page brought back from the back-forward cache checks again too.
    const shown = function (e) { if (e && e.persisted) lcCheckUpdate(false); };
    window.addEventListener("pageshow", shown);
    return function () { window.removeEventListener("looscid:update", on); clearTimeout(first); clearInterval(iv); document.removeEventListener("visibilitychange", vis); window.removeEventListener("pageshow", shown); };
  }, []);
  if (!v) return null;
  return lh('div', { className: "lc-update", role: "region", "aria-label": "Update available" },
    lh('p', { id: "lc-update-t" }, "Update available: " + lcCodenamed(v.codename, lcOldVersion(v.version, v.build)) + "."),
    lh('div', { className: "lc-update-btns" },
      lh('button', { type: "button", id: "lc-update-now", className: "btn bp lc-btn", onClick: lcApplyUpdate }, "Update"),
      lh('button', { type: "button", id: "lc-update-later", className: "btn bgb lc-btn", onClick: function () { try { localStorage.setItem(LC_UPDATE_LATER_KEY, String(v.build)); } catch (e) {} setV(null); announce("OK, later. Check for updates is in About."); } }, "Later")));
}
/* Round 7.43 (Carter, Oct 26 2026 7:32 to 7:35 PM: "I'd rather have the old version style with Code names on top",
   "Like how we had versions before", "Never abandon the old version text", "Orange: V2026 Etc.").
   STANDING RULE: the version text stays EXACTLY as it was in build 191, everywhere. Never reword it, reorder it or replace it
   with something new (build 192 did, with "Midnight Snack (Build 191, Round 7.41)", and that's gone). The codename is only
   ADDED in front of it, with a colon: "Midnight Snack: Looscid 2026.135.56 (191)". Carter, 7:37 PM: "Forget the round text",
   so no ", Round 7.41" in any shown label (the Round stays in the data: LC_VERSION_HISTORY's title, version.json's title).
   Build 191 put ", codename X" at the end; that moved to the front, so it isn't said twice. lcOldVersion is build 191's
   text, lcCodenamed adds the codename. Use these two, nothing else. */
function lcOldVersion(version, build) { return "Looscid " + version + " (" + build + ")"; }
function lcCodenamed(codename, text) { return codename ? codename + ": " + text : text; }
function lcBuildName(codename, build, round, version) { return lcCodenamed(codename, lcOldVersion(version, build)); }
function lcVersionLabel() { return lcOldVersion(LOOSCID_VERSION, LOOSCID_BUILD); } // build 191's exact text, no codename
function lcCodenameLabel() { return lcCodenamed(LOOSCID_CODENAME, lcVersionLabel()); } // "Welcome Mat: Looscid 2026.139.57 (196)"
/* Round 7.41 (Carter, Oct 26 2026: side project vibe): fun loading lines. The line you see rotates every 2 seconds, but it's
   aria-hidden: screen readers get one plain, unchanging text ("Loading Dreams"), so nothing is re-read or announced. With
   Reduce Motion on, the first line stays put. Edit the list here. */
const LC_LOADING_LINES = ["Dreaming\u2026", "Waking up the relays\u2026", "Fluffing the pillows\u2026", "Counting sheep\u2026", "Almost there, probably\u2026"];
function LcLoadingLine({ sr, className, id }) {
  const [i, setI] = useState(0);
  useEffect(function () {
    if (motionReduced()) return;
    const t = setInterval(function () { setI(function (x) { return (x + 1) % LC_LOADING_LINES.length; }); }, 2000);
    return function () { clearInterval(t); };
  }, []);
  return lh('p', { className: "lc-muted lc-loading-line" + (className ? " " + className : ""), id: id },
    lh('span', { className: "sr-only" }, sr || "Loading Dreams"),
    lh('span', { "aria-hidden": "true" }, LC_LOADING_LINES[i]));
}
Object.assign(Looscid, { LC_LOADING_LINES, LcLoadingLine });
/* Round 7.41 easter egg: the Konami code (Up Up Down Down Left Right Left Right B A) on a keyboard. Harmless: it says one
   line through #looscid-live and plays the Like earcon. Ignored while typing in a text field. */
(function () {
  const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let pos = 0;
  window.addEventListener("keydown", function (e) {
    const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) { pos = 0; return; }
    const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === seq[pos]) pos++; else pos = k === seq[0] ? 1 : 0;
    if (pos === seq.length) {
      pos = 0; Looscid.LC_EGG_KONAMI = (Looscid.LC_EGG_KONAMI || 0) + 1;
      announce("Konami code! You found a secret. Plus 30 lives. Okay, not really, but I'm proud of you.");
      try { Earcon.play("like"); } catch (er) {}
    }
  }, true);
})();
/* Round 7.41: going offline or coming back is said once through #looscid-live (offline only if it lasts 2 seconds, and
   "back online" only after an offline message), so a flaky connection doesn't spam. */
(function () {
  let said = false, t = null;
  window.addEventListener("offline", function () { clearTimeout(t); t = setTimeout(function () { if (navigator.onLine === false) { said = true; announce("You're offline. Your stuff is safe on this device, and anything waiting to send goes out when you're back."); } }, 2000); });
  window.addEventListener("online", function () { clearTimeout(t); if (said) { said = false; announce("Back online. We're so back."); } });
})();
// "October 10, 2026 at 1:09 PM" in this device's time zone.
function lcReleasedText(iso) {
  const d = new Date(iso); if (isNaN(d)) return "";
  try { return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(d) + " at " + new Intl.DateTimeFormat("en-US", lcTimeOpts()).format(d); }
  catch (e) { return d.toLocaleString(); }
}
function loadA11y() {
  const rd = function (k) { try { const s = JSON.parse(localStorage.getItem(k) || "null"); return s && typeof s === "object" && !Array.isArray(s) ? s : {}; } catch (e) { return {}; } };
  const o = Object.assign({}, A11Y_DEFAULTS, rd(A11Y_KEY), rd(LC_SETTINGS_KEY));
  o.srNames = Object.assign({}, LC_SR_NAMES_DEF, o.srNames && typeof o.srNames === "object" ? o.srNames : {});
  if (!Array.isArray(o.shortcuts)) o.shortcuts = [];
  // Nov 8 2026: Calm mode follows the device until you choose. Once per device, an older saved choice is kept as yours:
  // Calm mode off (it used to start on, so off was picked), or on together with Reduce Motion (the motion setup choice).
  try {
    if (!localStorage.getItem("looscid_calm_dev_migrated")) {
      localStorage.setItem("looscid_calm_dev_migrated", "1");
      const old = rd(A11Y_KEY);
      if (old.calmMode === false || (old.calmMode === true && old.reduceMotion === true)) lcSetCalmChosen(true);
    }
  } catch (e) {}
  if (!lcCalmChosen()) o.calmMode = lcCalmDevice();
  /* Nov 9 2026, once per device (UI audit #10 + Carter's private-lists rule). Two defaults changed: Unspeakable characters
     start off for new people, and "Who can see my followers and following" starts at Only me. Someone who already used
     Looscid on this device keeps the robot the way it was (it was on unless they turned it off). For the lists, Followers
     and Only me were real choices and stay; Everyone was the old default, and Looscid can't tell it apart from a choice,
     so it moves to Only me once. Public is one switch away (Privacy & Security, Permissions). */
  try {
    if (!localStorage.getItem("looscid_def_1109_migrated")) {
      localStorage.setItem("looscid_def_1109_migrated", "1");
      const had = !!(localStorage.getItem(A11Y_KEY) || localStorage.getItem(LC_SETTINGS_KEY)), saved = rd(LC_SETTINGS_KEY);
      if (had) {
        if (saved.unspeakable !== false) o.unspeakable = true;
        if (saved.whoLists !== "followers" && saved.whoLists !== "me") o.whoLists = "me";
        saveA11y(o);
      }
    }
  } catch (e) {}
  // Round 6, once per device: anyone still on the old default volume (40) moves to the new, louder default.
  try {
    if (!localStorage.getItem("looscid_r6_migrated")) {
      localStorage.setItem("looscid_r6_migrated", "1");
      if (localStorage.getItem(A11Y_KEY) || localStorage.getItem(LC_SETTINGS_KEY)) {
        if (+o.earconVolume === 40) o.earconVolume = A11Y_DEFAULTS.earconVolume;
        saveA11y(o);
      }
    }
  } catch (e) {}
  return o;
}
// Older settings stay in looscid_a11y; round-4 settings go to looscid_settings.
function saveA11y(a) {
  try {
    const o = {}, n = {};
    LC_OLD_KEYS.forEach(function (k) { if (k in a) o[k] = a[k]; });
    Object.keys(LC_NEW_DEFAULTS).forEach(function (k) { if (k in a) n[k] = a[k]; });
    localStorage.setItem(A11Y_KEY, JSON.stringify(o)); localStorage.setItem(LC_SETTINGS_KEY, JSON.stringify(n));
  } catch (e) {}
}
function a11yAsked() { try { return localStorage.getItem(A11Y_ASKED_KEY) === "1"; } catch (e) { return true; } }
function setA11yAsked() { try { localStorage.setItem(A11Y_ASKED_KEY, "1"); } catch (e) {} }
Looscid.A11Y_NOW = loadA11y(); // read outside React by earcons and Enter = Send
// Nov 8 2026: while you haven't chosen, Calm mode changes when your device's Reduce Motion setting changes.
try {
  const lcCalmMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lcCalmFollow = function () {
    if (lcCalmChosen()) return; const v = !!lcCalmMq.matches; A11Y_DEFAULTS.calmMode = v;
    if (Looscid.LC_SET_A11Y) Looscid.LC_SET_A11Y({ calmMode: v }); else Looscid.A11Y_NOW = Object.assign({}, Looscid.A11Y_NOW, { calmMode: v });
  };
  if (lcCalmMq.addEventListener) lcCalmMq.addEventListener("change", lcCalmFollow); else if (lcCalmMq.addListener) lcCalmMq.addListener(lcCalmFollow);
} catch (e) {}

/* --- Round 7.36 (#179, Carter, Oct 26 2026): Unspeakable characters. Carter loves the Font Awesome robot (U+F544, a
   private-use character with no name) that VoiceOver reads as "unspeakable". With the switch on (Settings, Accessibility,
   Sense, General: "Unspeakable characters", on by default) it sits before and after the text of headings, buttons
   (collapsibles too), tabs, links, menu buttons and menu items. Never radios, switches or checkboxes, and never the
   Feed picker's own menu items. It is never aria-hidden: being in the name is the point.
   CSS ::before/::after (a11y.css, html.lc-unspeakable) draws it and puts it in names that come from the text. An aria-label
   beats CSS text, so those labels get the character added here; the label as written is kept in data-lc-al, and code that
   matches labels reads lcAL(el), which gives the label without the characters. Sighted people see a small robot
   (assets/fonts/unspeakable, a one-character subset of Font Awesome Free). */
let LC_US_G = "\uF544";
Looscid.LC_US_G = LC_US_G;
const LC_US_SEL = 'h1,h2,h3,h4,h5,h6,[role="heading"],button,[role="button"],[role="tab"],a[href],[role="link"],[aria-haspopup="menu"],[aria-haspopup="true"],[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]';
const LC_US_NOT = '[role="radio"],[role="switch"],[role="checkbox"],[role="option"],input,select,textarea,#feed-menu *';
Looscid.LC_US_SEL = LC_US_SEL;
function lcUsStrip(s) { return String(s == null ? "" : s).split(LC_US_G).join("").replace(/^\s+|\s+$/g, ""); }
// The aria-label as the code wrote it (no Unspeakable characters), or null.
function lcAL(el) {
  if (!el || !el.getAttribute) return null;
  const k = el.getAttribute("data-lc-al"); if (k != null) return k;
  const v = el.getAttribute("aria-label"); return v == null ? null : (v.indexOf(LC_US_G) >= 0 ? lcUsStrip(v) : v);
}
Looscid.lcAL = lcAL;
/* Round 7.41: where the character goes (LC_US_POS: before, after or surround) and which kinds are off (LC_US_OFF). A kind
   that's off is marked data-lc-us-off, so the CSS characters skip it too. */
let LC_US_POS = LC_US_POS_DEFAULT, LC_US_OFF = {};
function lcUsKind(el) {
  if (el.matches("h1")) return "h1";
  if (el.matches('h2,h3,h4,h5,h6,[role="heading"]')) return "hx";
  if (el.matches('[role="tab"]')) return "tab";
  if (el.matches('[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"],a[href],[role="link"]')) return "link";
  return "btn";
}
function lcUsDeco(base) { return (LC_US_POS !== "after" ? LC_US_G + " " : "") + base + (LC_US_POS !== "before" ? " " + LC_US_G : ""); }
function lcUsWants(el) { try { return el.nodeType === 1 && el.matches(LC_US_SEL) && !el.matches(LC_US_NOT) && !LC_US_OFF[lcUsKind(el)]; } catch (e) { return false; } }
function lcUsOffMark(el) {
  try {
    if (!el || el.nodeType !== 1) return;
    const off = el.matches(LC_US_SEL) && !el.matches(LC_US_NOT) && !!LC_US_OFF[lcUsKind(el)];
    if (off) { if (!el.hasAttribute("data-lc-us-off")) el.setAttribute("data-lc-us-off", ""); }
    else if (el.hasAttribute("data-lc-us-off")) el.removeAttribute("data-lc-us-off");
  } catch (e) {}
}
function lcUsWrap(el) {
  if (!lcUsWants(el) || !el.hasAttribute("aria-label")) return;
  const v = el.getAttribute("aria-label");
  const base = lcUsStrip(v); if (!base) return;
  if (v === lcUsDeco(base)) return; // already done
  el.setAttribute("data-lc-al", base);
  el.setAttribute("aria-label", lcUsDeco(base));
}
/* Round 7.40 (Carter, Oct 26 2026 6:16 PM): on headings and tabs the characters are real text now, one plain space
   on each side, in the same text as the label: "\uF544 Home \uF544". Drawn by CSS, VoiceOver read the Home heading's
   characters as their own heading, and on the feed tabs (flex boxes) the no-break space plus the gap read as two spaces
   ("\uF544\u00a0 For You \u00a0\uF544"). Only when the heading or tab is one piece of text with no aria-label
   (those get the characters in the label, above); the rest keep the CSS characters. Marked data-lc-ut so CSS skips them. */
const LC_US_TXT = 'h1,h2,h3,h4,h5,h6,[role="heading"],[role="tab"]';
function lcUsTextWrap(el) {
  if (!el || el.nodeType !== 1 || el.hasAttribute("aria-label") || !lcUsWants(el)) return;
  try { if (!el.matches(LC_US_TXT)) return; } catch (e) { return; }
  const n = el.childNodes; if (n.length !== 1 || n[0].nodeType !== 3) return;
  const t = n[0], v = t.nodeValue || "";
  const want = lcUsDeco(lcUsStrip(v));
  if (!lcUsStrip(v)) return;
  if (v !== want) t.nodeValue = want;
  if (!el.hasAttribute("data-lc-ut")) el.setAttribute("data-lc-ut", "");
}
/* Round 7.40: everything else with CSS characters. In a flex or grid box the characters are their own boxes, and screen
   readers already put a space between boxes, so the CSS no-break space made two. Same at the end of a link whose last
   piece is hidden screen-reader text (", opens in a new tab"). data-lc-ub="s" / "e" drops the no-break space on that side. */
function lcUsBlocky(n) {
  if (!n || n.nodeType !== 1) return false;
  try { const cs = getComputedStyle(n); return cs.position === "absolute" || cs.position === "fixed" || !/^inline/.test(cs.display) && cs.display !== "contents" && cs.display !== "none"; } catch (e) { return false; }
}
function lcUsEdgeMark(el) {
  if (!el || el.nodeType !== 1 || el.hasAttribute("aria-label") || el.hasAttribute("data-lc-ut") || !lcUsWants(el)) return;
  let v = "";
  try {
    const d = getComputedStyle(el).display;
    if (/flex|grid/.test(d)) v = "s e";
    else {
      const kids = Array.prototype.filter.call(el.childNodes, function (n) { return n.nodeType === 1 || (n.nodeType === 3 && /\S/.test(n.nodeValue)); });
      const s = lcUsBlocky(kids[0]), e = lcUsBlocky(kids[kids.length - 1]);
      v = (s ? "s" : "") + (s && e ? " " : "") + (e ? "e" : "");
    }
  } catch (e) { return; }
  if (v) { if (el.getAttribute("data-lc-ub") !== v) el.setAttribute("data-lc-ub", v); }
  else if (el.hasAttribute("data-lc-ub")) el.removeAttribute("data-lc-ub");
}
function lcUsTextUnwrapAll() {
  document.querySelectorAll("[data-lc-ub]").forEach(function (el) { el.removeAttribute("data-lc-ub"); });
  document.querySelectorAll("[data-lc-ut]").forEach(function (el) {
    el.removeAttribute("data-lc-ut");
    const n = el.childNodes; if (n.length === 1 && n[0].nodeType === 3 && n[0].nodeValue.indexOf(LC_US_G) >= 0) n[0].nodeValue = lcUsStrip(n[0].nodeValue);
  });
}
function lcUsUnwrapAll() {
  document.querySelectorAll("[data-lc-al]").forEach(function (el) {
    const v = el.getAttribute("aria-label"); if (v != null && v.indexOf(LC_US_G) >= 0) el.setAttribute("aria-label", el.getAttribute("data-lc-al"));
    el.removeAttribute("data-lc-al");
  });
}
function lcUsScan(root) {
  if (!root) return;
  if (root.nodeType === 3) { lcUsTextWrap(root.parentNode); return; }
  if (root.nodeType !== 1) return;
  lcUsWrap(root);
  root.querySelectorAll("[aria-label]").forEach(lcUsWrap);
  lcUsTextWrap(root);
  root.querySelectorAll(LC_US_TXT).forEach(lcUsTextWrap);
  lcUsEdgeMark(root);
  root.querySelectorAll(LC_US_SEL).forEach(lcUsEdgeMark);
  lcUsOffMark(root); root.querySelectorAll(LC_US_SEL).forEach(lcUsOffMark);
}
Looscid.LC_US_OBS = null;
function lcUsCharId() { const a = Looscid.A11Y_NOW || {}; return a.headingChar || LC_US_DEFAULT; }
function lcUnspeakableOn() { const a = Looscid.A11Y_NOW || {}; return a.unspeakable !== false && lcUsCharId() !== "none"; }
Looscid.lcUnspeakableOn = lcUnspeakableOn;
function lcUnspeakableApply(on, charId, cfg) {
  try {
    // Round 7.41: a new heading character. Take the old one off everywhere first (it's matched by the old character), then
    // switch, then put the new one on. CSS reads the characters from --lc-us-b, --lc-us-a, --lc-us-bc and --lc-us-ac (none on a side that has none).
    const ch = lcUsCharFor(charId || lcUsCharId());
    if (!ch) on = false;
    const a = cfg || Looscid.A11Y_NOW || {};
    const pos = /^(before|after|surround)$/.test(a.headingCharPos || "") ? a.headingCharPos : LC_US_POS_DEFAULT;
    const offs = {}; LC_US_KINDS.forEach(function (k) { const v = a[k[2]]; if ((v == null ? LC_US_ON_DEFAULT[k[0]] : v) === false) offs[k[0]] = true; });
    const changed = (ch && ch !== LC_US_G) || pos !== LC_US_POS || JSON.stringify(offs) !== JSON.stringify(LC_US_OFF);
    if (changed) {
      // Take everything off with the old settings (it's matched by the old character), then switch.
      if (Looscid.LC_US_OBS) { Looscid.LC_US_OBS.disconnect(); Looscid.LC_US_OBS = null; }
      lcUsUnwrapAll(); lcUsTextUnwrapAll();
      document.querySelectorAll("[data-lc-us-off]").forEach(function (el) { el.removeAttribute("data-lc-us-off"); });
      if (ch) { LC_US_G = ch; Looscid.LC_US_G = ch; }
      LC_US_POS = pos; LC_US_OFF = offs;
    }
    const de = document.documentElement.style, q = JSON.stringify(LC_US_G);
    de.setProperty("--lc-us-b", pos !== "after" ? q + ' " "' : "none"); de.setProperty("--lc-us-bc", pos !== "after" ? q : "none");
    de.setProperty("--lc-us-a", pos !== "before" ? '" " ' + q : "none"); de.setProperty("--lc-us-ac", pos !== "before" ? q : "none");
    document.documentElement.classList.toggle("lc-unspeakable", !!on);
    if (on) {
      if (!Looscid.LC_US_OBS && typeof MutationObserver !== "undefined") {
        Looscid.LC_US_OBS = new MutationObserver(function (recs) {
          recs.forEach(function (r) {
            if (r.type === "attributes") {
              const el = r.target, v = el.getAttribute("aria-label");
              if (v == null) { el.removeAttribute("data-lc-al"); lcUsTextWrap(el); return; }
              if (v.indexOf(LC_US_G) < 0) { el.removeAttribute("data-lc-al"); lcUsWrap(el); } // React (or anyone) set a new label
            } else if (r.type === "characterData") lcUsTextWrap(r.target.parentNode); // React changed a heading's or tab's text
            else { r.addedNodes.forEach(lcUsScan); lcUsTextWrap(r.target); lcUsEdgeMark(r.target); }
          });
        });
        Looscid.LC_US_OBS.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-label"] });
      }
      lcUsScan(document.documentElement);
    } else {
      if (Looscid.LC_US_OBS) { Looscid.LC_US_OBS.disconnect(); Looscid.LC_US_OBS = null; }
      lcUsUnwrapAll(); lcUsTextUnwrapAll();
    }
  } catch (e) {}
}
Looscid.lcUnspeakableApply = lcUnspeakableApply;
try { if (typeof document !== "undefined") lcUnspeakableApply(lcUnspeakableOn(), lcUsCharId()); } catch (e) {}
function systemReducedMotion() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
function motionReduced() { return !!Looscid.A11Y_NOW.reduceMotion || systemReducedMotion(); }
function a11yEnterSends() { return Looscid.A11Y_NOW.enterSend !== false; }
// Close buttons: visible text says "Close"; speech says what closes ("Close menu"); braille shows "Close".
// aria-label carries the full name, aria-braillelabel the short one, so a braille display shows "Close".
// Settings > Accessibility > Sense > Braille > "Short labels on braille" (closeLabels, default on).
function lcCloseProps(target) {
  return { "aria-label": target ? "Close " + target : "Close", "aria-braillelabel": Looscid.A11Y_NOW.closeLabels !== false ? "Close" : undefined };
}
const LC_INTRO = [
  "Somewhere between your midnight thoughts and your wildest ideas, there’s a place made for you. Welcome to Looscid: a decentralized, open source everything app where your data stays yours.",
  "Looscid works the way you do, on any phone or computer: with your thumbs, a mouse, a keyboard, a switch, a screen reader or a braille display.",
];
Looscid.LC_INTRO = LC_INTRO;
const DEVICE_PRESETS = [
  { id: "screenreader", label: "With a screen reader", sub: "VoiceOver, TalkBack, NVDA or JAWS", set: { screenReader: true, earcons: true, calmMode: true, earconFocus: true } },
  { id: "braille", label: "With a braille display", sub: "Braille output, and Enter sends", set: { screenReader: true, brailleOutput: true, enterSend: true } },
  { id: "lowvision", label: "With low vision", sub: "Larger text, high contrast and bold text", set: { textSize: 2, highContrast: true, boldText: true } },
  { id: "hearing", label: "Deaf or hard of hearing", sub: "Captions, and a gentle visual cue instead of sounds", set: { captions: true, visualCue: true } },
  { id: "motion", label: "Sensitive to motion or flashing", sub: "Calm motion, flash blocking and quieter sounds", set: { reduceMotion: true, calmMode: true, earconVolume: 25 } },
];
Looscid.DEVICE_PRESETS = DEVICE_PRESETS;
/* --- Earcons: short (150 ms or less), quiet Web Audio sounds ------------- */
// [frequency Hz, start s, length s]; every earcon ends by 0.15 s.
const Earcon = (function () {
  let ac = null, idle = null, cueAt = 0, capT = null, noise = null, rendering = false;
  const GESTURES = ["pointerdown", "touchend", "keydown", "click"];
  // Build 146 (2three1y, 8:07 PM: "sounds break or don't play" on iPhone). One audio context for the whole app, made
  // inside the first tap, and kept awake while Looscid is on screen. Before, it slept 1.5 s after every sound; on iPhone
  // waking it again without a tap (a VoiceOver swipe is not a tap to the page) failed or clipped the start of the sound,
  // and after iOS interrupted audio (lock, a call, Siri) it only woke on the very first tap. Now every tap wakes it if it
  // needs waking, sounds that wait for it are dropped once stale (no pile-up), and it sleeps only in the background.
  // Sound design unchanged: same earcons, same pitch cues, same levels.
  const LC_UA = (navigator && navigator.userAgent) || "";
  const LC_TOUCH_WEBKIT = /iP(hone|ad|od)/.test(LC_UA) || (/Macintosh/.test(LC_UA) && (navigator.maxTouchPoints || 0) > 1);
  let wakeQ = [], wokeAt = 0, hiddenSlept = false, live = [];
  function lcSession() {
    // iPhone mutes web sounds on silent. "Earcons when iPhone is on silent" (Settings, Earcons) asks iOS to play them anyway.
    try { if (navigator.audioSession) { const t = Looscid.A11Y_NOW.earconsOnSilent ? "playback" : "auto"; if (navigator.audioSession.type !== t) navigator.audioSession.type = t; } } catch (e) {}
  }
  function lcNote(s) { window.__lcAcStates = (window.__lcAcStates || []).concat([s]).slice(-30); }
  function flush() {
    if (!ac || ac.state !== "running") return;
    const q = wakeQ, now = Date.now(); wakeQ = []; if (q.length) wokeAt = now;
    q.forEach(function (w) { if (now - w.at <= 450) { try { w.fn(); } catch (e) {} } else window.__lcStale = (window.__lcStale || 0) + 1; });
  }
  function wake() {
    if (!ac || ac.state === "closed") return;
    if (ac.state === "running") { flush(); return; }
    try { const p = ac.resume(); if (p && p.then) p.then(flush, function () {}); } catch (e) {}
  }
  function unlock(pack) {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        lcSession();
        ac = new AC();
        // iOS Safari: a silent buffer played inside the first tap starts the audio hardware (made at the context's own rate).
        const b = ac.createBuffer(1, 1, ac.sampleRate || 44100), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0);
        lcNote("made:" + ac.state + "@" + ac.sampleRate);
        ac.onstatechange = function () { lcNote(ac.state); if (ac.state === "running") { wokeAt = Date.now(); flush(); } };
      } else lcSession();
      if (ac.state !== "running") wake();
      streamPrep(pack || Looscid.A11Y_NOW.soundPack);
    } catch (e) {}
  }
  // Every tap, click or key press wakes the context if iOS put it to sleep (interrupted or suspended). Cheap when awake.
  function onGesture() {
    if (!Looscid.A11Y_NOW.earcons || Looscid.A11Y_NOW.visualCue) return;
    if (ac && ac.state === "running" && primedFor === Looscid.A11Y_NOW.soundPack) return;
    unlock();
  }
  GESTURES.forEach(function (t) { window.addEventListener(t, onGesture, true); });
  // Battery: the context sleeps while Looscid is in the background and wakes when it's back. On computers it also
  // sleeps after a minute without sounds; on iPhone and iPad it stays awake on screen, so no sound has to wake it.
  function sleepSoon() {
    if (LC_TOUCH_WEBKIT) return;
    clearTimeout(idle); idle = setTimeout(function () { try { if (ac && ac.state === "running" && !wakeQ.length) ac.suspend(); } catch (e) {} }, 60000);
  }
  function onVis() {
    if (!ac) return;
    try {
      if (document.hidden) { if (ac.state === "running") { hiddenSlept = true; ac.suspend(); } }
      else if (hiddenSlept || ac.state !== "running") { hiddenSlept = false; wake(); }
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", onVis); window.addEventListener("pageshow", onVis);
  // One way in for every sound: plays now when the context is awake; else waits for it to wake (the newest of each kind,
  // at most four, and only if still fresh when it wakes), so a burst never lands all at once.
  function run(key, fn) {
    if (!ac) return;
    const go = function () { fn(); sleepSoon(); };
    if (ac.state === "running") { go(); return; }
    wakeQ = wakeQ.filter(function (w) { return w.key !== key; }); wakeQ.push({ key: key, at: Date.now(), fn: go }); if (wakeQ.length > 4) wakeQ.shift();
    window.__lcWaits = (window.__lcWaits || 0) + 1;
    wake();
  }
  // Stacking cap: a focus tick, key click or pitch cue is skipped while 4 sounds are already ringing, and anything while 8 are,
  // so fast VoiceOver swipes and a double-tap's open, chime and cue can't pile into crackle. Single sounds are untouched.
  function lcRoom(minor, len) {
    if (rendering) return true;
    const now = ac.currentTime; live = live.filter(function (x) { return x > now; });
    if (live.length >= 8 || (minor && live.length >= 4)) { window.__lcCapped = (window.__lcCapped || 0) + 1; return false; }
    live.push(now + len); return true;
  }
  function lcLen(e, opts) {
    let m = 0.15;
    if (e.ops) e.ops.forEach(function (o) { m = Math.max(m, (+o[2] || 0) + (+o[3] || 0) + 0.06); });
    else if (e.notes) e.notes.forEach(function (n) { m = Math.max(m, (+n[1] || 0) + (+n[2] || 0) + 0.02); });
    return m + (opts && opts.echo ? 0.6 : 0);
  }
  // master -> limiter -> out, like NexOS Web's makeChain (script.js). Built once.
  let chain = null, lpNode = null;
  // Round 6 (louder): master gain x2 (+6 dB) into a brick-wall limiter (-1 dBFS ceiling, fast attack),
  // then a soft clipper as the last safety so nothing ever goes past full scale.
  const LC_MASTER_GAIN = 2;
  function bus() {
    if (chain) return chain;
    const master = ac.createGain(); master.gain.value = LC_MASTER_GAIN;
    const lim = ac.createDynamicsCompressor();
    lim.threshold.value = -1; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
    const clip = ac.createWaveShaper(); const cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); } clip.curve = cv;
    lpNode = ac.createBiquadFilter(); lpNode.type = "lowpass"; lpNode.frequency.value = 20000; lpNode.Q.value = 0.5;
    lpNode.connect(master); master.connect(lim); lim.connect(clip); clip.connect(ac.destination); chain = lpNode; return chain;
  }
  function noiseBuf() {
    if (!noise) { noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.4), ac.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    return noise;
  }
  function tone(e, vol, opts) {
    if (!lcRoom(opts && opts.minor, lcLen(e, opts))) return;
    // A little lookahead so iOS never starts a sound mid-envelope (a click); a bit more right after the context wakes.
    const t0 = ac.currentTime + (rendering ? 0.005 : (Date.now() - wokeAt < 500 ? 0.06 : 0.02)), out = ac.createGain(); out.gain.value = vol;
    const calm = !!Looscid.A11Y_NOW.calmMode;
    const dest = bus();
    // Calm mode: same beeps, just rounded off at the top (no harsh highs). Never turns waves into sines.
    lpNode.frequency.setValueAtTime(calm ? 5200 : 20000, ac.currentTime);
    if (opts && opts.echo) {
      // Insomnia OS: a soft echo (delay with low-passed feedback), as in its chime bus.
      const d = ac.createDelay(0.5), fb = ac.createGain(), lp = ac.createBiquadFilter(), wet = ac.createGain();
      d.delayTime.value = 0.22; fb.gain.value = 0.3; lp.type = "lowpass"; lp.frequency.value = 2400; wet.gain.value = 0.35;
      out.connect(dest); out.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(dest);
    } else out.connect(dest);
    // Pitch cues off: every tone plays at the first tone's pitch (same rhythm, no rise or fall).
    // The feed switch sound is always steady: feed switching never changes pitch.
    const steady = !(opts && opts.free) && (Looscid.A11Y_NOW.pitchCues === false || (opts && opts.steady));
    if (e.ops) {
      const firstT = e.ops.find(function (o) { return o[0] === "t" || o[0] === "s"; });
      e.ops.forEach(function (o) {
        if (o[0] === "t") {
          const f = steady && firstT ? firstT[1] : o[1], st = t0 + o[2], d = o[3], g = o[5], att = o[7] || 0.004, rel = o[8] || Math.max(0.03, d * 0.6);
          const osc = ac.createOscillator(), env = ac.createGain();
          osc.type = o[4]; osc.frequency.value = f; osc.frequency.setValueAtTime(f, st);
          if (o[6] && !steady) osc.frequency.exponentialRampToValueAtTime(o[6], st + d);
          env.gain.setValueAtTime(0.0001, st); env.gain.exponentialRampToValueAtTime(g, st + att);
          env.gain.setValueAtTime(g, st + Math.max(att, d - rel)); env.gain.exponentialRampToValueAtTime(0.0001, st + d + rel * 0.5);
          osc.connect(env); env.connect(out); osc.start(st); osc.stop(st + d + rel + 0.02);
        } else if (o[0] === "s") {
          // Synth voice (round 6): a detuned stack through a fast lowpass sweep, with optional FM sparkle.
          const f = steady && firstT ? firstT[1] : o[1], st = t0 + o[2], d = o[3], g = o[5], vN = Math.max(1, o[6] || 1), det = o[7] || 0;
          const flt = ac.createBiquadFilter(), env = ac.createGain();
          flt.type = "lowpass"; flt.Q.value = 5; flt.frequency.setValueAtTime(o[8], st); flt.frequency.exponentialRampToValueAtTime(Math.max(80, o[9]), st + d);
          env.gain.setValueAtTime(0.0001, st); env.gain.exponentialRampToValueAtTime(g, st + 0.004); env.gain.setValueAtTime(g, st + d * 0.35); env.gain.exponentialRampToValueAtTime(0.0001, st + d);
          for (let k = 0; k < vN; k++) {
            const osc = ac.createOscillator(); osc.type = o[4]; osc.frequency.value = f; osc.frequency.setValueAtTime(f, st);
            osc.detune.value = vN > 1 ? (k / (vN - 1) * 2 - 1) * det : 0;
            if (o[10] && !steady) { const m = ac.createOscillator(), mg = ac.createGain(); m.type = "sine"; m.frequency.value = f * 2.01; mg.gain.setValueAtTime(f * o[10], st); mg.gain.exponentialRampToValueAtTime(1, st + d); m.connect(mg); mg.connect(osc.frequency); m.start(st); m.stop(st + d + 0.02); }
            osc.connect(flt); osc.start(st); osc.stop(st + d + 0.02);
          }
          flt.connect(env); env.connect(out);
        } else {
          const st = t0 + o[2], d = o[3], src = ac.createBufferSource(), bp = ac.createBiquadFilter(), env = ac.createGain();
          src.buffer = noiseBuf(); bp.type = "bandpass"; bp.Q.value = o[5]; bp.frequency.setValueAtTime(o[1], st);
          if (o[6] && !steady) bp.frequency.exponentialRampToValueAtTime(o[6], st + d);
          env.gain.setValueAtTime(o[4], st); env.gain.exponentialRampToValueAtTime(0.0001, st + d);
          src.connect(bp); bp.connect(env); env.connect(out); src.start(st); src.stop(st + d + 0.02);
        }
      });
      return;
    }
    e.notes.forEach(function (n) {
      const f = steady ? e.notes[0][0] : n[0], st = n[1], d = n[2], env = ac.createGain();
      const peak = (n[4] != null ? n[4] : 1) * 0.3;
      let src;
      if (e.wave === "noise") {
        src = ac.createBufferSource(); src.buffer = noiseBuf();
        const bp = ac.createBiquadFilter(); bp.type = "bandpass"; if (steady) bp.frequency.setValueAtTime(f, t0 + st); else { bp.frequency.setValueAtTime(f / 3, t0 + st); bp.frequency.exponentialRampToValueAtTime(f, t0 + st + d); } bp.Q.value = 1.2;
        src.connect(bp); bp.connect(env);
      } else {
        src = ac.createOscillator(); src.type = n[3] || e.wave; src.frequency.value = f;
        if (n[5] && !steady) src.frequency.exponentialRampToValueAtTime(n[5], t0 + st + d);
        src.connect(env);
      }
      env.gain.setValueAtTime(0.0001, t0 + st);
      env.gain.exponentialRampToValueAtTime(peak, t0 + st + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + st + d);
      env.connect(out); src.start(t0 + st); src.stop(t0 + st + d + 0.01);
    });
  }
  // Imported sounds: decoded once, played through one gain, cut at 3 seconds.
  const bufs = {};
  function customBuffer(name) {
    const P = Looscid.LC_CUSTOM_PACK; if (!P || !P.map || !P.map[name]) return null;
    const fn = P.map[name], f = (P.files || []).find(function (x) { return x.name === fn; }); if (!f) return null;
    const key = fn + ":" + f.size;
    if (bufs[key] && bufs[key] !== "loading") return bufs[key];
    if (!bufs[key]) { bufs[key] = "loading"; ac.decodeAudioData(f.data.slice(0)).then(function (b) { bufs[key] = b; playBuf(b, lastVol); }, function () { delete bufs[key]; }); }
    return "loading";
  }
  let lastVol = 0.1;
  // Imported sounds go through the same master bus and limiter (round 6).
  // One level for earcons, pitch cues and key clicks: the volume slider (0 to 100) and Calm mode.
  function lcLevel(a) { return 1.6 * (Math.max(0, Math.min(100, +a.earconVolume || 0)) / 100) * (a.calmMode ? 0.75 : 1); }
  function playBuf(b, vol) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = Math.min(1, vol * 0.6); s.connect(g); g.connect(bus()); s.start(); s.stop(ac.currentTime + Math.min(b.duration, 3)); }
  // Gentle visual cue: one soft fade at the screen edge, at most once a second
  // (well under the three-flashes-a-second limit). Reduce Motion makes it a still outline.
  function cue() {
    const now = Date.now(); if (now - cueAt < 1000) return false; cueAt = now;
    const el = document.getElementById("lc-cue"); if (!el) return false;
    el.classList.add("on"); setTimeout(function () { el.classList.remove("on"); }, 700);
    return true;
  }
  function caption(text) {
    const el = document.getElementById("lc-caption"); if (!el) return;
    el.textContent = text; el.classList.add("on");
    clearTimeout(capT); capT = setTimeout(function () { el.classList.remove("on"); el.textContent = ""; }, 1800);
  }
  function soundFor(name, pack) {
    const p = pack || Looscid.A11Y_NOW.soundPack || "looscid";
    if (p !== "custom" && LC_PACKS[p] && LC_PACKS[p].stream && LC_PACKS[p].stream[name]) { const st = LC_PACKS[p].stream[name]; return { e: { label: st[0], ops: (LC_PACKS.looscid.sounds[name] || LC_PACKS.looscid.sounds.run).ops }, url: st[1], gain: LC_PACKS[p].gain }; }
    if (p !== "custom" && LC_PACKS[p] && LC_PACKS[p].sounds[name]) return { e: LC_PACKS[p].sounds[name], echo: LC_PACKS[p].echo, gain: LC_PACKS[p].gain };
    const e = LC_PACKS.looscid.sounds[name]; return e ? { e: e, gain: 1 } : null;
  }
  // opts: { test: play even when sounds are off; pack: preview another pack }
  // Round 6.6: a streamed sound (the Soundvault Soundpack). An <audio> element, so the file needs no special server
  // headers; the master volume sets its level. If it can't load (offline), the Looscid sound plays instead.
  // Build 146: decoded once through the one context when the host allows it (cached for the session); else an <audio>
  // element per sound, primed inside a tap so iPhone lets it play later. Never silence: if a sound fails, is blocked, or
  // hasn't started within a quarter second, Looscid's own sound for that event plays instead (a failed one retries after a minute).
  const streamEls = {}, streamBad = {}, streamBufs = {};
  let primedFor = null;
  function streamFallback(url, vol, e, why) {
    window.__lcFallbacks = (window.__lcFallbacks || []).concat([url.split("/").pop() + ":" + why]).slice(-40);
    try { tone(e, vol, {}); } catch (x) {}
  }
  function streamGet(url) {
    let el = streamEls[url];
    if (!el) {
      el = new Audio(); el.preload = "auto";
      el.addEventListener("error", function () { streamBad[url] = Date.now(); });
      el.addEventListener("canplaythrough", function () { delete streamBad[url]; });
      el.addEventListener("playing", function () { if (!el.muted) window.__lcStreamPlays = (window.__lcStreamPlays || 0) + 1; });
      el.src = url; streamEls[url] = el; try { el.load(); } catch (x) {}
    }
    if (ac && window.fetch && streamBufs[url] === undefined) {
      streamBufs[url] = "loading";
      fetch(url, { mode: "cors", credentials: "omit" }).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); })
        .then(function (d) { return new Promise(function (res, rej) { const p = ac.decodeAudioData(d, res, rej); if (p && p.catch) p.catch(function () {}); }); })
        .then(function (b) { streamBufs[url] = b; }, function () { streamBufs[url] = null; });
    }
    return el;
  }
  function streamPrep(pack) {
    const P = LC_PACKS[pack]; if (!P || !P.stream || primedFor === pack) return;
    primedFor = pack;
    Object.keys(P.stream).forEach(function (k) {
      const url = P.stream[k][1], el = streamGet(url); if (el._lcPrimed) return; el._lcPrimed = true;
      try { el._lcPriming = true; el.muted = true; const pr = el.play();
        const done = function () { if (!el._lcPriming) return; el._lcPriming = false; try { el.pause(); el.currentTime = 0; } catch (x) {} el.muted = false; };
        if (pr && pr.then) pr.then(done, function () { if (el._lcPriming) { el._lcPriming = false; el.muted = false; } }); else done(); } catch (x) { el._lcPriming = false; el.muted = false; }
    });
  }
  function streamPlay(url, vol, e) {
    window.__lcStreams = (window.__lcStreams || []).concat([url.split("/").pop()]).slice(-40);
    const b = streamBufs[url];
    if (b && b !== "loading") { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = Math.max(0, Math.min(1, vol / 1.6)) / LC_MASTER_GAIN; s.connect(g); g.connect(bus()); s.start(ac.currentTime + 0.02); s.stop(ac.currentTime + 0.02 + Math.min(b.duration, 3)); return; }
    let el;
    try { el = streamGet(url); } catch (x) { return streamFallback(url, vol, e, "error"); }
    if (streamBad[url]) {
      if (Date.now() - streamBad[url] < 60000) return streamFallback(url, vol, e, "failed");
      delete streamBad[url]; try { el.src = url; el.load(); } catch (x) {}
    }
    if (el.networkState === 3 && el.readyState === 0) { streamBad[url] = Date.now(); return streamFallback(url, vol, e, "no source"); }
    try {
      el._lcPriming = false; el.muted = false; el.volume = Math.max(0, Math.min(1, vol / 1.6));
      let started = false, settled = false;
      const onP = function () { started = true; };
      el.addEventListener("playing", onP);
      try { el.currentTime = 0; } catch (x) {}
      const giveUp = function (why) { if (settled) return; settled = true; el.removeEventListener("playing", onP); try { el.pause(); } catch (x) {} streamFallback(url, vol, e, why); };
      const pr = el.play();
      if (pr && pr.then) pr.then(function () { started = true; }, function () { giveUp("blocked"); });
      setTimeout(function () { if (settled) return; if (started) { settled = true; el.removeEventListener("playing", onP); } else giveUp("slow"); }, 250);
    } catch (x) { streamFallback(url, vol, e, "error"); }
  }
  // Build 152 fix: the Inbox earcons are only in the Looscid pack. Another pack, or your own imported one, with no sound
  // for an Inbox type plays its own Alert sound instead, exactly as before build 152.
  function inboxName(name, pack) {
    if (!/^inbox/.test(name)) return name;
    const p = pack || Looscid.A11Y_NOW.soundPack || "looscid";
    if (p === "looscid") return name;
    if (p === "custom") { const CP = Looscid.LC_CUSTOM_PACK; return CP && CP.map && CP.map[name] ? name : "alerts"; }
    const P = LC_PACKS[p]; return P && ((P.stream && P.stream[name]) || (P.sounds && P.sounds[name])) ? name : "alerts";
  }
  function play(name, opts) {
    name = inboxName(name, opts && opts.pack);
    const s = soundFor(name, opts && opts.pack); if (!s) return;
    const e = s.e, a = Looscid.A11Y_NOW, test = opts && opts.test;
    const sw = LC_EVENT_SWITCH[name];
    if (!test && sw && a[sw] === false) return;          // that event's switch is off
    if (!test && lcQuietNow()) return;                     // quiet hours: no sounds at all
    window.__lcSounds = (window.__lcSounds || []).concat([name + ":" + ((opts && opts.pack) || a.soundPack || "looscid")]).slice(-60);
    if (!test && (name === "send" || name === "like" || name === "error" || name === "alerts")) lcBuzz(name);
    else if (!test && /^inbox/.test(name)) lcBuzz("alerts"); // build 152: Inbox earcons buzz like the Alert sound did
    if (a.visualCue) { if (name === "focus" || name === "link") return; if (a.flashSafety) caption("[" + e.label + "]"); else { cue(); if (a.captions) caption("[" + e.label + "]"); } return; }
    if (!a.earcons && !test) return;
    if (test) unlock(opts && opts.pack);
    if (!ac) return; // nothing pressed yet: stay silent
    // Loud and classic: NexOS Web's level curve (volume / 100 x 1.6) into the limiter. Calm mode is a bit softer.
    const vol = lcLevel(a) * (s.gain || 1);
    if (vol <= 0) return; lastVol = vol;
    const usePack = (opts && opts.pack) || a.soundPack || "looscid";
    const go = function () {
      try {
        if (usePack === "custom") { const b = customBuffer(name); if (b && b !== "loading") playBuf(b, vol); else if (!b) tone(e, vol, { steady: name === "feedSwitch", free: name === "link" }); }
        else if (s.url) streamPlay(s.url, vol, e);
        else if (usePack === "looscid" && e.synth && window.LooscidEarcons && typeof window.LooscidEarcons[e.synth] === "function" && (!test || (a.earcons && !lcQuietNow()))) window.LooscidEarcons[e.synth]();
        else tone(e, vol, { echo: s.echo, steady: name === "feedSwitch", free: name === "link", minor: name === "focus" || name === "link" });
      } catch (er) {}
    };
    run("e:" + name, go);
    if (a.captions && name !== "focus" && name !== "link") caption("[" + e.label + " sound]");
  }
  // Keyboard clicks (Settings, Sounds): one short noise tick, same pitch every time. Master Earcons switch,
  // master volume and quiet hours apply; Calm mode only rounds it off. No pitch, ever.
  let keyAt = 0;
  const LC_KEY_KINDS = {
    space:  { label: "Space key", ops: [["n", 1500, 0, 0.022, 0.55, 1.1, 0]] },                                  // a lower, wider thock
    delete: { label: "Delete key", ops: [["n", 900, 0, 0.016, 0.5, 2.2, 0], ["n", 700, 0.022, 0.012, 0.35, 2.2, 0]] }, // a low double tick
    enter:  { label: "Enter key", ops: [["n", 2600, 0, 0.012, 0.5, 1.4, 0], ["n", 1800, 0.03, 0.03, 0.55, 1.2, 0]] },  // a click and a carriage thunk
  };
  // Round 6.6 (2three1y): Command sounds. Each command gets two short notes: the area picks the voice and the register,
  // the command picks the notes (from a pentatonic set), so related commands sound related and each one is its own.
  const LC_CMD_AREAS = { "Go to a place": ["sine", 523.25], "Cherry": ["triangle", 659.25], "Commandbar": ["square", 440], "Feeds and Dreams": ["sine", 392],
    "Sense": ["triangle", 587.33], "Earcons and music": ["sawtooth", 349.23], "Settings": ["square", 493.88], "Projects": ["triangle", 698.46] };
  const LC_PENTA = [0, 2, 4, 7, 9, 12, 14];
  function cmdNotes(id, area) {
    let h = 0; const s = String(id || ""); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const v = LC_CMD_AREAS[area] || ["sine", 466.16], i1 = h % LC_PENTA.length; let i2 = Math.floor(h / 7) % LC_PENTA.length; if (i2 === i1) i2 = (i1 + 3) % LC_PENTA.length;
    return { wave: v[0], f1: v[1] * Math.pow(2, LC_PENTA[i1] / 12), f2: v[1] * Math.pow(2, LC_PENTA[i2] / 12) };
  }
  function cmd(id, area, opts) {
    const a = Looscid.A11Y_NOW, test = opts && opts.test;
    if (!test && (a.cmdSounds === false || !a.earcons || lcQuietNow() || a.visualCue)) return false;
    const n = cmdNotes(id, area);
    // Round 6.6: the Soundpack gives command earcons its voice (cmdVoice); the Looscid pack keeps the area voices.
    const CP = LC_PACKS[a.soundPack]; if (CP && CP.cmdVoice) n.wave = CP.cmdVoice;
    window.__lcCmdSounds = (window.__lcCmdSounds || []).concat([area + "|" + id + "|" + n.wave + ":" + Math.round(n.f1) + ">" + Math.round(n.f2) + "|" + (a.soundPack || "looscid")]).slice(-60);
    if (test) unlock();
    if (!ac) return true;
    const vol = lcLevel(a);
    if (vol <= 0) return true;
    const g = n.wave === "square" || n.wave === "sawtooth" ? 0.09 : 0.18;
    const go = function () { try { tone({ label: "Command", ops: [LcT(n.f1, 0, 0.06, n.wave, g, 0), LcT(n.f2, 0.065, 0.08, n.wave, g, 0)] }, vol * 0.7, { free: true }); } catch (e) {} };
    run("cmd", go);
    return true;
  }
  function key(opts) {
    const a = Looscid.A11Y_NOW, test = opts && opts.test;
    if (!test && (a.keyClicks === false || !a.earcons || lcQuietNow() || a.visualCue)) return;
    const now = Date.now(); if (!test && now - keyAt < 25) return; keyAt = now;
    window.__lcKeys = (window.__lcKeys || 0) + 1;
    if (test) unlock();
    if (!ac) return;
    const vol = lcLevel(a);
    if (vol <= 0) return;
    // Round 6: a pack can bring its own key click (Insomnia's click, Hyper Synth's filtered tick).
    const pk = LC_PACKS[a.soundPack] && LC_PACKS[a.soundPack].sounds.key;
    // Round 6.6 (2three1y): Space, Delete (and Backspace) and Enter have their own clicks, in every pack. Letters keep their click.
    // Round 6.6: a Soundpack can bring its own Space, Delete and Enter (keySpace, keyDelete, keyEnter); else Looscid's.
    const KP = LC_PACKS[a.soundPack], kind = opts && opts.kind, kk = kind && "key" + kind[0].toUpperCase() + kind.slice(1);
    const packSpecial = kk && KP && KP.sounds[kk], special = kind && (packSpecial || LC_KEY_KINDS[kind]);
    if (kind) window.__lcKeyKinds = (window.__lcKeyKinds || []).concat([kind]).slice(-60);
    window.__lcKeyPacks = (window.__lcKeyPacks || []).concat([(packSpecial || (!kind && pk)) ? a.soundPack : "looscid"]).slice(-60);
    const synthKey = (a.soundPack || "looscid") === "looscid" && window.LooscidEarcons && window.LooscidEarcons[kk || "key"];
    const go = function () { try { if (typeof synthKey === "function" && (!test || (a.earcons && a.keyClicks !== false && !lcQuietNow()))) synthKey(); else if (special) tone(special, vol * 0.5 * (packSpecial ? (KP.gain || 1) : 1), { steady: true, minor: true }); else if (pk) tone(pk, vol * 0.5 * (LC_PACKS[a.soundPack].gain || 1), { steady: true, echo: false, minor: true }); else tone({ label: "Key", ops: [["n", 3200, 0, 0.012, 0.5, 1.4, 0]] }, vol * 0.5, { steady: true, minor: true }); } catch (e) {} };
    run("key", go);
  }
  // Pitch cues (Settings, Accessibility, Sense, Verbosity): one very short tone whose
  // pitch says what kind of thing this is. f2 slides (open rises, close falls, on up, off down).
  let pcAt = 0;
  function pcue(kind, f, f2, opts) {
    const a = Looscid.A11Y_NOW, test = opts && opts.test;
    if (!test && (!a.earcons || a.pitchCues === false || lcQuietNow() || a.visualCue)) return false;
    const now = Date.now(); if (!test && !(opts && opts.force) && now - pcAt < 110) return false; pcAt = now; // fast swiping never stacks cues
    window.__lcCues = (window.__lcCues || []).concat([kind + ":" + Math.round(f) + (f2 ? ">" + Math.round(f2) : "")]).slice(-80);
    if (test) unlock();
    if (!ac) return true;
    const vol = lcLevel(a);
    if (vol <= 0) return true;
    const wave = kind === "heading" ? "triangle" : kind === "field" ? "square" : "sine";
    const go = function () { try { tone({ label: "Pitch cue", ops: [LcT(f, 0, f2 ? 0.07 : 0.04, wave, 0.16, f2 || 0)] }, vol * 0.6, { free: true, minor: true }); } catch (e) {} };
    run("cue:" + kind, go);
    return true;
  }

  // Round 6 measurement hook (tests only): renders one sound offline through the same chain.
  function _render(kind, name) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
    const saved = [ac, chain, lpNode, noise], off = new OAC(1, 44100 * 1.5, 44100);
    ac = off; chain = null; lpNode = null; noise = null; rendering = true;
    try {
      const a = Looscid.A11Y_NOW;
      const vol = lcLevel(a);
      if (kind === "earcon") { const s = soundFor(name); tone(s.e, vol * (s.gain || 1), { echo: s.echo, steady: name === "feedSwitch", free: name === "link" }); }
      else if (kind === "key") tone({ label: "Key", ops: [["n", 3200, 0, 0.012, 0.5, 1.4, 0]] }, vol * 0.5, { steady: true });
      else tone({ label: "Pitch cue", ops: [LcT(+name || 880, 0, 0.04, "sine", 0.16, 0)] }, vol * 0.6, { free: true });
    } finally { ac = saved[0]; chain = saved[1]; lpNode = saved[2]; noise = saved[3]; rendering = false; }
    return off.startRendering().then(function (buf) { const d = buf.getChannelData(0); let pk = 0, ss = 0, n = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; if (v > 1e-4) { ss += d[i] * d[i]; n++; } } return { peak: pk, rms: n ? Math.sqrt(ss / n) : 0 }; });
  }
  // Build 146: Settings, Earcons, Test earcons. A short sequence through the same path every earcon takes.
  function selfTest() {
    unlock();
    const steps = [function () { play("open", { test: true }); }, function () { play("send", { test: true }); }, function () { play("like", { test: true }); },
      function () { key({ test: true, kind: "enter" }); }, function () { cmd("help", "Commandbar", { test: true }); }, function () { play("alerts", { test: true }); }];
    steps.forEach(function (f, i) { setTimeout(f, i * 320); });
    window.__lcSelfTests = (window.__lcSelfTests || 0) + 1;
    return steps.length;
  }
  return { play: play, unlock: unlock, key: key, cue: pcue, cmd: cmd, cmdNotes: cmdNotes, _render: _render, _ctx: function () { return ac; }, soundFor: soundFor,
    selfTest: selfTest, state: function () { return ac ? ac.state : "not started"; }, _wake: wake };
})();
Looscid.Earcon = Earcon;
/* Pitch cues: which kind of thing got focus, and its pitch. Each kind has its own switch in Verbosity. */
const LC_PC = {
  link: ["linkPitch", 1568], button: ["pcButtons", 523], field: ["pcFields", 392], toggle: ["pcToggles", 988],
  position: ["pcPosition", 0], open: ["pcOpenClose", 659], close: ["pcOpenClose", 988], success: ["pcStatus", 1760], error: ["pcStatus", 220],
  heading: ["pcHeadings", 0],
};
Looscid.LC_PC = LC_PC;
const LC_PC_HEAD = [0, 1397, 1245, 1109, 932, 831, 740]; // h1 highest
Looscid.LC_PC_HEAD = LC_PC_HEAD;
Looscid.LC_PC_QUIET_UNTIL = 0; // set by feed switching and typing: no pitch cues then
Looscid.LC_PC_BACK_AT = 0; // a Back or Close press: the page change then plays the falling cue, not the rising one
function lcPcOn(kind) { const a = Looscid.A11Y_NOW, p = LC_PC[kind]; return !!p && a.earcons && a.pitchCues !== false && a[p[0]] !== false; }
// Round 6: a pack with chimes (NexOS classic) plays its open chime (Good Morning) whenever anything opens and its
// close chime (Good Night) on Back or Close, alongside the pitch cue (which is unchanged).
// Round 6.6 (2three1y, 5:17 PM: "the soundpacks don't play on certain elements, like on the Home feed only the Tab bar"):
// every Soundpack, not only NexOS classic, now plays its own sound for what you do to an element, wherever it is:
// opening and closing (menus, Redream or Quote, Replies, pages, Back and Close), switches and checkboxes on and off,
// and choosing from a menu. This is the one place element sounds go through. The Looscid pack stays exactly as it
// was (its elements speak with pitch cues only), and pitch cues are unchanged in every pack. A pack without its own
// sound for one of these plays nothing extra there.
Looscid.LC_CHIME_AT = 0;
function lcPackHas(id, kind) {
  if (!id || id === "looscid") return !!(window.LooscidEarcons && typeof window.LooscidEarcons[kind] === "function" && LC_PACKS.looscid.sounds[kind] && LC_PACKS.looscid.sounds[kind].synth);
  if (id === "custom") return !!(Looscid.LC_CUSTOM_PACK && Looscid.LC_CUSTOM_PACK.files && Looscid.LC_CUSTOM_PACK.files.length);
  const P = LC_PACKS[id]; return !!(P && (P.sounds[kind] || (P.stream && P.stream[kind])));
}
function lcPackChime(kind) {
  const id = Looscid.A11Y_NOW.soundPack || "looscid"; if (!lcPackHas(id, kind)) return false;
  const now = Date.now();
  if (kind === "open" && now - Looscid.LC_PC_BACK_AT < 600) return false; // the page that Back lands on doesn't say Good Morning
  if (now - Looscid.LC_CHIME_AT < 300) return false; Looscid.LC_CHIME_AT = now;
  window.__lcPackEl = (window.__lcPackEl || []).concat([id + ":" + kind]).slice(-80);
  Earcon.play(kind);
  return true;
}
Looscid.lcPackHas = lcPackHas;
function lcPitchCue(kind, detail, opts) {
  if ((kind === "open" || kind === "close") && !(opts && opts.test)) lcPackChime(kind);
  if (!(opts && opts.test) && (!lcPcOn(kind) || Date.now() < Looscid.LC_PC_QUIET_UNTIL)) return false;
  let f = LC_PC[kind][1], f2 = 0;
  if (kind === "heading") f = LC_PC_HEAD[Math.max(1, Math.min(6, +detail || 2))];
  else if (kind === "position") { const i = detail ? detail[0] : 0, n = detail ? Math.max(1, detail[1]) : 1; f = Math.round(1320 - 660 * (n > 1 ? i / (n - 1) : 0)); }
  else if (kind === "open") f2 = 988;
  else if (kind === "close") f2 = 659;
  else if (kind === "toggle") { if (detail === "on") { f = 784; f2 = 1175; } else if (detail === "off") { f = 1175; f2 = 784; } }
  return Earcon.cue(kind, f, f2, opts);
}
function lcPcKindOf(el) {
  if (!el || !el.closest) return null;
  if (el.closest("#feed-tablist, #feed-menu, #feed-menu-btn, .lc-feedslider, [role=slider]")) return null; // feed switching: never
  if (el.closest('a[href], [role="link"]')) return ["link"];
  const role = el.getAttribute("role") || "", tag = el.tagName;
  if (/^H[1-6]$/.test(tag) || role === "heading") return ["heading", role === "heading" ? +(el.getAttribute("aria-level") || 2) : +tag[1]];
  const it = el.closest('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], ul.mlist > li > button, ul.mlist > li > a');
  if (it) {
    const box = it.closest('[role="menu"], [role="listbox"], ul.mlist');
    if (box) { const all = Array.from(box.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], :scope > li > button, :scope > li > a')); const i = all.indexOf(it); if (i >= 0 && all.length > 1) return ["position", [i, all.length]]; }
  }
  if (role === "switch" || (tag === "INPUT" && (el.type === "checkbox" || el.type === "radio"))) return ["toggle", (el.getAttribute("aria-checked") === "true" || el.checked) ? "on" : "off"];
  if (tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable || (tag === "INPUT" && !/^(button|submit|reset|range|color|file|hidden|image)$/.test(el.type)) || /^(textbox|searchbox|combobox)$/.test(role)) return ["field"];
  if (tag === "BUTTON" || role === "button" || role === "tab" || (tag === "INPUT" && /^(button|submit|reset)$/.test(el.type))) return ["button"];
  return null;
}
function areaOfPage(p) {
  if (p === "feed") return "feed";
  if (p === "alerts") return "alerts";
  if (p === "groups") return "circles";
  if (p && p.indexOf("settings") === 0) return "settings";
  return null;
}
/* --- Music: the NexOS beats ------------------------------------------------ */
// Streamed on demand from NexOS Web (the same files NexOS plays); nothing loads until Play.
const MUSIC_BASE = "os/";
Looscid.MUSIC_BASE = MUSIC_BASE;
const MUSIC_KEY = "looscid_music";
Looscid.MUSIC_KEY = MUSIC_KEY;
const MUSIC_GENRES = [
  { id: "original", label: "Morning to Night", sub: "the original Looscid OS beat, 96 BPM", file: "beat/nexos-beat.m4a", alias: ["original", "morning to night", "looscid os", "nexos", "default", "morning"] },
  { id: "hyperpop", label: "Hyperpop", sub: "160 BPM", file: "beat/nexos-beat-hyperpop.m4a", alias: ["hyperpop", "hyper pop", "hyper"] },
  { id: "lofi", label: "Lo-fi chill", sub: "80 BPM", file: "beat/nexos-beat-lofi.m4a", alias: ["lofi", "lo fi", "lofi chill", "chill"] },
  { id: "dnb", label: "Drum and bass", sub: "172 BPM", file: "beat/nexos-beat-dnb.m4a", alias: ["dnb", "drum and bass", "drum n bass", "drum & bass", "d&b", "d and b", "jungle"] },
  { id: "chiptune", label: "Chiptune (8-bit)", sub: "140 BPM", file: "beat/nexos-beat-chiptune.m4a", alias: ["chiptune", "chip tune", "8 bit", "8bit", "chip"] },
];
Looscid.MUSIC_GENRES = MUSIC_GENRES;
const musicKey = function (s) { return String(s || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, ""); };
Looscid.musicKey = musicKey;
function musicFind(q) {
  const k = musicKey(q); if (!k) return null;
  return MUSIC_GENRES.find(function (g) { return g.alias.concat([g.label]).some(function (a) { return musicKey(a) === k; }); })
    || MUSIC_GENRES.find(function (g) { return g.alias.some(function (a) { const b = musicKey(a); return b.length > 2 && k.length > 2 && (b.indexOf(k) === 0 || k.indexOf(b) === 0); }); }) || null;
}
const Music = (function () {
  let el = null, ac = null, gain = null, routed = false, want = false;
  const subs = new Set();
  let st = { genre: "original", volume: 60 };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(MUSIC_KEY) || "{}")); } catch (e) {}
  const save = function () { try { localStorage.setItem(MUSIC_KEY, JSON.stringify(st)); } catch (e) {} };
  const emit = function () { subs.forEach(function (f) { try { f(); } catch (e) {} }); };
  const cur = function () { return MUSIC_GENRES.find(function (g) { return g.id === st.genre; }) || MUSIC_GENRES[0]; };
  function ensure() {
    if (el) return el;
    el = new Audio(); el.preload = "none"; el.crossOrigin = "anonymous"; el.loop = true;
    ["playing", "pause", "ended"].forEach(function (t) { el.addEventListener(t, emit); });
    el.addEventListener("error", function () { if (want) { want = false; announce("That beat couldn't load. Check your connection and try again."); } emit(); });
    return el;
  }
  // Volume through Web Audio, so it also works on iPhone (where audio.volume is fixed). Created on the first Play press.
  function route() {
    if (routed) return; routed = true;
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); const src = ac.createMediaElementSource(el); gain = ac.createGain(); src.connect(gain); gain.connect(ac.destination); } catch (e) { ac = null; gain = null; }
  }
  let ducked = false;
  function applyVol() { const v = Math.max(0, Math.min(100, st.volume)) / 100 * (ducked ? 0.3 : 1); if (gain) { gain.gain.value = v; if (el) el.volume = 1; } else if (el) el.volume = v; }
  function play(id) {
    const g = (id && MUSIC_GENRES.find(function (x) { return x.id === id; })) || cur();
    st.genre = g.id; save(); ensure();
    if (el.getAttribute("data-genre") !== g.id) { el.src = MUSIC_BASE + g.file; el.setAttribute("data-genre", g.id); }
    route(); applyVol();
    try { if (ac && ac.state === "suspended") ac.resume(); } catch (e) {}
    want = true;
    const p = el.play(); if (p && p.catch) p.catch(function (e) { if (want && e && e.name === "NotAllowedError") announce("Press Play to start the beat."); });
    emit(); return g;
  }
  function pause() { want = false; if (el) el.pause(); try { if (ac && ac.state === "running") ac.suspend(); } catch (e) {} emit(); } // battery: audio sleeps while paused
  function stop() { pause(); if (el) { try { el.currentTime = 0; } catch (e) {} } emit(); }
  return {
    play: play, pause: pause, stop: stop, current: cur,
    playing: function () { return !!el && want && !el.paused; },
    select: function (id) { const was = this.playing(); st.genre = id; save(); if (was) play(id); else emit(); },
    volume: function () { return st.volume; },
    setVolume: function (v) { st.volume = Math.max(0, Math.min(100, Math.round(v))); save(); applyVol(); emit(); },
    subscribe: function (f) { subs.add(f); return function () { subs.delete(f); }; },
    // Ducking (Settings > Sounds): music drops to 30 percent while Looscid's read-aloud voice speaks.
    duck: function (on) { ducked = !!on; applyVol(); },
    ducked: function () { return ducked; },
    _el: function () { return el; },
  };
})();
Looscid.Music = Music;
/* --- Accessibility settings in plain words (Cherry, Commandbar) ------ */
const A11Y_NAMES = [
  ["flashSafety", "Block flashing and strobes", ["block flashing and strobes", "block flashing", "flash blocking", "flash safety", "flash safe", "no flashing", "flashing", "strobes"]],
  // Nov 8 2026 (Carter: "One mode for motion"): Calm mode and Reduce Motion are one switch, Calm motion (see below).
  ["calmMode", "Calm motion", ["calm motion", "calm mode", "reduce motion", "reduced motion", "calm", "motion"]],
  ["highContrast", "High contrast", ["high contrast", "contrast"]],
  ["boldText", "Bold text", ["bold text", "bold"]],
  ["dyslexiaFont", "Dyslexia-friendly spacing", ["dyslexia friendly spacing", "dyslexia spacing", "dyslexia", "dyslexic"]],
  ["screenReader", "Screen reader hints", ["screen reader hints", "screen reader", "hints"]],
  ["captions", "Captions for audio", ["captions", "caption", "subtitles"]],
  ["visualCue", "Visual cue instead of sounds", ["visual cue", "visual flash", "visual alerts"]],
  ["closeLabels", "Short labels on braille", ["short labels on braille", "braille short labels", "short braille labels", "short labels", "close labels", "close label", "close button labels"]],
  ["brailleOutput", "Braille display output", ["braille display output", "braille output", "braille display", "braille"]],
  ["enterSend", "Enter = Send", ["enter send", "enter to send", "enter sends", "enter key"]],
  ["earcons", "Earcons", ["earcons", "earcon", "sound effects", "sounds", "sound"]],
  ["pitchCues", "Pitch cues", ["pitch cues", "pitch cue", "pitch changes", "pitch"]],
  ["largeBtns", "Larger buttons", ["larger buttons", "large buttons", "bigger buttons", "big buttons"]],
  ["switchAccess", "Strong focus outline", ["strong focus outline", "focus outline", "switch access"]],
  ["termHeadings", "Heading per command", ["heading per command", "command headings"]],
];
Looscid.A11Y_NAMES = A11Y_NAMES;
// Round-4 on/off settings first, so "send sound off" never matches plain "sound".
LC_SET.filter(function (d) { return d.t === "bool" && !d.old; }).reverse().forEach(function (d) { A11Y_NAMES.unshift([d.k, d.l, d.al.concat([lcNorm(d.l)])]); });
const TEXT_SIZES = ["Default", "Large", "Larger"];
Looscid.TEXT_SIZES = TEXT_SIZES;
const TERM_MODES = { collapsible: "Collapsible section", expanded: "Always expanded", latest: "Latest only" };
Looscid.TERM_MODES = TERM_MODES;
function lcLev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = []; for (let j = 0; j <= n; j++) p[j] = j; for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
// Round 4: settings from the registry, by name, in Commandbar and in Cherry.
function lcSectionReport(sec) {
  const a = Looscid.A11Y_NOW, defs = LC_SET.filter(function (x) { return x.s === sec; });
  if (!defs.length) return null;
  return lcSectionTitle(sec) + " (" + LC_SECTIONS[sec].where + "): " + defs.map(function (d) { return d.l + ": " + lcValueText(d, a[d.k]); }).join(". ") + ".";
}
function lcFindSection(t) {
  let best = null, bl = 0;
  Object.keys(LC_SECTIONS).forEach(function (id) { const s = LC_SECTIONS[id]; const names = s.al.concat([lcNorm(lcSectionTitle(id))]); names.forEach(function (al) { if ((" " + t + " ").indexOf(" " + al + " ") >= 0 && al.length > bl) { best = id; bl = al.length; } }); });
  return best;
}
function lcParseTime(t) {
  let m = /\b(\d{1,2})(?::| )?(\d{2})?\s*(am|pm|a m|p m)?\b/.exec(t); if (!m) return null;
  let h = +m[1]; const mi = m[2] ? +m[2] : 0, ap = m[3] ? m[3].replace(" ", "") : "";
  if (h > 23 || mi > 59) return null; if (ap === "pm" && h < 12) h += 12; if (ap === "am" && h === 12) h = 0;
  return (h < 10 ? "0" : "") + h + ":" + (mi < 10 ? "0" : "") + mi;
}
function lcRegistryIntent(n, isOn, isOff) {
  const a = Looscid.A11Y_NOW, t = " " + n + " "; let m;
  // reset
  if ((m = /^(reset|restore)( all)? (.+?)( settings| section)?( to defaults?| defaults?)?$/.exec(n)) || /^reset( all)?( settings)?$/.test(n)) {
    if (/^reset( all)?( settings)?$/.test(n) || (m && /^(all|everything|all settings)$/.test(m[3]))) return { say: "To reset every setting, open Settings, General, and choose Reset. To reset one section, say reset and its name, like reset audio or reset speech." };
    const sec = lcFindSection(m[3]); if (!sec) return null;
    return { patch: lcSectionDefaults(sec), say: lcSectionTitle(sec) + " is back to its defaults." };
  }
  // muted words and content warnings
  if ((m = /^(?:mute word|mute the word|add muted word|muted words add|mute words?) (.+)$/.exec(n))) {
    const w = m[1].trim(), cur = lcWords(a.mutedWords); if (cur.indexOf(w) >= 0) return { say: "\u201c" + w + "\u201d is already muted." };
    return { patch: { mutedWords: cur.concat([w]).join(", ") }, say: "Muted \u201c" + w + "\u201d. Dreams with it are hidden. Muted words: " + cur.concat([w]).join(", ") + "." };
  }
  if ((m = /^(?:unmute word|remove muted word|muted words remove|unmute) (.+)$/.exec(n)) && lcWords(a.mutedWords).indexOf(m[1].trim()) >= 0) {
    const w = m[1].trim(), rest = lcWords(a.mutedWords).filter(function (x) { return x !== w; });
    return { patch: { mutedWords: rest.join(", ") }, say: "\u201c" + w + "\u201d is no longer muted." };
  }
  if ((m = /^(?:add content warning|content warning add|content warnings add|warn me about|add cw) (.+)$/.exec(n))) {
    const w = m[1].trim(), cur = lcWords(a.cwWords); if (cur.indexOf(w) >= 0) return { say: "There's already a content warning for \u201c" + w + "\u201d." };
    return { patch: { cwWords: cur.concat([w]).join(", ") }, say: "Dreams about \u201c" + w + "\u201d now fold under a content warning." };
  }
  if ((m = /^(?:remove content warning|content warning remove|content warnings remove|remove cw) (.+)$/.exec(n))) {
    const w = m[1].trim(), rest = lcWords(a.cwWords).filter(function (x) { return x !== w; });
    return { patch: { cwWords: rest.join(", ") }, say: "Removed the content warning for \u201c" + w + "\u201d." };
  }
  // find the setting with the longest name in the sentence
  let def = null, al = "";
  LC_SET.forEach(function (d) { if (d.t === "bool") return; d.al.concat([lcNorm(d.l)]).forEach(function (x) { if (t.indexOf(" " + x + " ") >= 0 && x.length > al.length) { def = d; al = x; } }); });
  if (!def) return null;
  const rest = (" " + t.replace(" " + al + " ", " ") + " ").replace(/\s+/g, " ");
  const cur = lcValueText(def, a[def.k]), soon = def.k === "translateTo" && !lcTranslateOk();
  if (def.t === "choice") {
    let pick = null, pl = 0;
    def.o.forEach(function (o) { o[2].concat([lcNorm(o[1])]).forEach(function (x) { if (rest.indexOf(" " + x + " ") >= 0 && x.length > pl) { pick = o; pl = x.length; } }); });
    if (!pick && isOff) pick = def.o.find(function (o) { return o[0] === "off" || o[0] === "never" || o[0] === "0"; });
    if (!pick) return n.split(" ").length > 5 ? null : { say: def.l + " is " + cur + ". Choices: " + def.o.map(function (o) { return o[1]; }).join(", ") + ". It's in " + LC_SECTIONS[def.s].where + "." };
    if (def.k === "soundPack" && pick[0] === "custom" && !(Looscid.LC_CUSTOM_PACK && Looscid.LC_CUSTOM_PACK.files && Looscid.LC_CUSTOM_PACK.files.length)) return { say: "You haven't imported a Soundpack yet. Open Settings, Earcons, Soundpacks, and choose Import a Soundpack." };
    const patch = {}; patch[def.k] = pick[0];
    return { patch: patch, say: def.l + " is now " + pick[1] + "." + (soon ? " This browser has no on-device translator, so Translate stays hidden here." : "") };
  }
  if (def.t === "range") {
    m = /\b(\d{1,3})\b/.exec(rest); if (!m) return n.split(" ").length > 5 ? null : { say: def.l + " is " + cur + ". Say " + def.al[0] + " and a number from " + def.min + " to " + def.max + "." };
    const v = Math.max(def.min, Math.min(def.max, Math.round(+m[1] / def.step) * def.step)), patch = {}; patch[def.k] = v;
    return { patch: patch, say: def.l + " is now " + lcValueText(def, v) + "." };
  }
  if (def.t === "time") {
    const v = lcParseTime(rest); if (!v) return { say: def.l + " is " + cur + ". Say " + def.al[0] + " and a time, like " + def.al[0] + (def.k === "quietTo" ? (lcHour24() ? " 07:00." : " 7 am.") : (lcHour24() ? " 22:00." : " 10 pm.")) }; // Round 11: "quiet until" gives the until-time example
    const patch = {}; patch[def.k] = v; return { patch: patch, say: def.l + " is now " + lcTimeSpoken(v) + "." };
  }
  if (def.t === "voice") {
    const want = rest.trim(); if (!want) return { say: "The read-aloud voice is " + cur + ". Pick one in Settings, Accessibility, Sense, " + lcSrName("speech") + "." };
    if (/^(default|device default)$/.test(want)) return { patch: { ttsVoice: "" }, say: "The read-aloud voice is now your device's default." };
    const v = LcSpeech.voices().find(function (x) { return lcNorm(x.name).indexOf(want) >= 0; });
    return v ? { patch: { ttsVoice: v.voiceURI }, say: "The read-aloud voice is now " + v.name + "." } : { say: "No voice called \u201c" + want + "\u201d on this device." };
  }
  if (def.t === "words") return { say: def.l + ": " + cur + ". Say mute word and a word, or add content warning and a word." };
  return null;
}
function lcTranslateOk() { try { return typeof self !== "undefined" && "Translator" in self; } catch (e) { return false; } }
function lcA11yReport() {
  const a = Looscid.A11Y_NOW, o = function (v) { return v ? "on" : "off"; };
  return [
    "Text size: " + TEXT_SIZES[a.textSize || 0] + ". High contrast: " + o(a.highContrast) + ". Bold text: " + o(a.boldText) + ". Dyslexia-friendly spacing: " + o(a.dyslexiaFont) + ".",
    "Captions: " + o(a.captions) + ". Visual cue instead of sounds: " + o(a.visualCue) + ".",
    "Calm motion: " + o(!!a.calmMode || motionReduced()) + (systemReducedMotion() ? ", your device asks for reduced motion" : "") + ". Block flashing and strobes: " + o(a.flashSafety) + ". Three-flash limit: always enforced.",
    "Commandbar output: " + TERM_MODES[a.termOutput || "collapsible"] + ". Heading per command: " + o(a.termHeadings !== false) + ".",
    "Customizability: Feed switching: " + LC_FEED_MODES.find(function (x) { return x[0] === lcFeedMode(a.feedSwitch); })[1] + ".",
  ].concat(["sr_general", "verbosity", "sr_speech", "sr_braille", "audio", "quiet", "feeds", "posting", "media", "filters", "perm", "pchats", "pcherry"].map(lcSectionReport).filter(Boolean))
   .concat([(a.shortcuts || []).length ? "Your shortcuts: " + a.shortcuts.map(function (s) { return s.keys + " runs " + s.cmd; }).join("; ") + "." : "Your shortcuts: none yet. Add them in Settings, General, Keyboard."]);
}
// Returns null (not a settings request), or { patch, say } / { say } / { report: lines }.
function lcA11yIntent(raw) {
  let n = lcNorm(raw).replace(/\b(please|can you|could you|would you|i want|i'd like|i would like|for me|my|the|a)\b/g, " ").replace(/\s+/g, " ").trim();
  if (!n) return null;
  const a = Looscid.A11Y_NOW, words = n.split(" ");
  if (words.length > 9) return null; // long sentences go to Cherry, not to settings
  const verb = /^(set|turn|switch|toggle|make|enable|disable|change|put)\b/.test(n);
  if (/\b(what|show|list|tell|read|which)\b.*\b(accessibility|settings|options)\b/.test(n) || /^(accessibility )?settings( status)?$/.test(n) || n === "accessibility") {
    if (!/\bopen\b|\bgo\b/.test(n)) return { report: lcA11yReport() };
  }
  const OFF = /\b(off|disable|disabled|deactivate|stop|no more|mute|kill)\b/, ON = /\b(on|enable|enabled|activate|start|unmute)\b/;
  const isOff = OFF.test(n), isOn = !isOff && ON.test(n);
  if (/\b(three|3) flash|flash limit|flash rule|wcag\b/.test(n)) return { say: "The three-flash limit is a hard rule, not a setting, so it can't be turned off: nothing in Looscid flashes more than three times a second. Block flashing and strobes is a separate setting: say turn off block flashing to change it." };
  let m;
  if (/\bfeed (switching|switcher|switch mode|mode|control)\b/.test(n)) {
    const v = /\b(menu|pop ?up|popup|button)\b/.test(n) ? "menu" : /\btabs?\b/.test(n) ? "tabs" : null;
    const nm = function (k) { return LC_FEED_MODES.find(function (x) { return x[0] === k; })[1]; };
    if (!v) return { say: "Feed switching is " + nm(lcFeedMode(a.feedSwitch)) + ". Say feed switching tabs or feed switching button." };
    return { patch: { feedSwitch: v }, say: "Feed switching is now " + nm(v) + ". It lives in Settings, Customization." };
  }
  if ((m = /\b(earcon |sound |sounds )?volume( to)? (\d{1,3})( percent)?$/.exec(n))) {
    const v = Math.max(0, Math.min(100, Math.round(+m[3] / 10) * 10)); return { patch: { earconVolume: v }, say: "Earcon volume is now " + v + " percent." };
  }
  if (/\b(text|font|letters|words)\b/.test(n) && /\b(bigger|larger|large|increase|grow|biggest|largest|huge|smaller|decrease|shrink|default|normal|reset|size)\b/.test(n)) {
    const cur = a.textSize || 0;
    let v = /\b(biggest|largest|huge|max|maximum)\b/.test(n) ? 2 : /\b(bigger|larger|increase|grow|up)\b/.test(n) ? Math.min(2, cur + 1) : /\blarge\b/.test(n) ? Math.max(1, cur) : /\b(smaller|decrease|shrink|down)\b/.test(n) ? Math.max(0, cur - 1) : /\b(default|normal|reset|regular)\b/.test(n) ? 0 : null;
    if (v === null) return { say: "Text size is " + TEXT_SIZES[cur] + ". Say make text bigger, make text smaller, or text size default." };
    if (v === cur) return { say: "Text size is already " + TEXT_SIZES[cur] + (v === 2 ? ", the largest." : v === 0 ? ", the default." : ".") };
    return { patch: { textSize: v }, say: "Text size is now " + TEXT_SIZES[v] + "." };
  }
  if (/\bterminal\b/.test(n) && /\b(latest|collapsible|collapse|collapsed|expanded|expand|always)\b/.test(n)) {
    const v = /\blatest\b/.test(n) ? "latest" : /\b(expanded|always|expand)\b/.test(n) ? "expanded" : "collapsible";
    return { patch: { termOutput: v }, say: "Commandbar output is now " + TERM_MODES[v] + "." };
  }
  const ri = lcRegistryIntent(n, isOn, isOff);
  if (ri) return ri;
  // On / off settings, matched loosely
  let rest = " " + n + " "; const hits = [];
  A11Y_NAMES.forEach(function (row) { for (const ph of row[2]) { if (rest.indexOf(" " + ph + " ") >= 0) { hits.push(row); rest = rest.replace(" " + ph + " ", " "); break; } } });
  if (hits.length && (isOn || isOff)) {
    const patch = {}, says = [];
    hits.forEach(function (row) {
      const k = row[0], v = isOn;
      if (k === "reduceMotion" && !v && systemReducedMotion()) { says.push("Reduce Motion stays on, because your device asks for reduced motion."); return; }
      // Nov 8 2026 (Carter: "One mode for motion"): Calm motion is Calm mode and Reduce Motion together. On also turns flash
      // blocking on; off never turns it off.
      if (k === "calmMode") { patch.calmMode = v; patch.reduceMotion = v; if (v) patch.flashSafety = true;
        says.push("Calm motion is now " + (v ? "on" : "off") + "." + (!v && systemReducedMotion() ? " Your device still asks for reduced motion, so animations stay off." : "") + (!v ? " Flashing is still blocked." : "")); return; }
      patch[k] = v; says.push(row[1] + (k === "earcons" ? " are" : " is") + " now " + (v ? "on" : "off") + "." + (k === "flashSafety" && !v ? " The three-flash limit still applies." : ""));
    });
    return Object.keys(patch).length ? { patch: patch, say: says.join(" ") } : { say: says.join(" ") };
  }
  if (hits.length && (verb || words.length <= 3)) {
    const row = hits[0], v = row[0] === "reduceMotion" ? motionReduced() : row[0] === "calmMode" ? (!!a.calmMode || motionReduced()) : !!a[row[0]];
    return { say: row[1] + " is " + (v ? "on" : "off") + ". Say turn " + row[2][0] + " " + (v ? "off" : "on") + " to change it." };
  }
  if ((verb || isOn || isOff) && (isOn || isOff || verb) && words.length <= 6) {
    // nothing matched exactly: offer the closest settings
    const toks = words.filter(function (w) { return w.length > 3 && !/^(turn|switch|toggle|make|enable|disable|change|set|off|on)$/.test(w); });
    if (!toks.length) return null;
    const scored = A11Y_NAMES.map(function (row) { let best = 99; row[2].forEach(function (ph) { ph.split(" ").forEach(function (pw) { toks.forEach(function (t) { best = Math.min(best, lcLev(t, pw)); }); }); }); return [best, row]; })
      .filter(function (x) { return x[0] <= 2; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 2);
    if (!scored.length) return null;
    return { say: "Did you mean " + scored.map(function (x) { return x[1][1]; }).join(" or ") + "? Try: turn " + (isOff ? "off " : "on ") + scored[0][1][2][0] + "." };
  }
  return null;
}
/* --- Feeds: one tablist; swipe, adjustable control, PageUp/PageDown, commands ---- */
// Build 150 (#51, 2three1y 4:44 AM Oct 11): no "Home" tab before the feed tabs. A saved "home" falls back to For You below.
// Build 151 (#54, Oct 11 4:47 AM to 4:15 PM): For You, Following, Federated, then any tabs you pinned (Circles, people,
// hashtags and threads). Popular, Latest and Local live inside Federated; Popular and Latest are also the Sort on For You
// and Following. LC_FEEDS keeps its place in memory and is rebuilt in place when pins change.
const LC_FEEDS_BASE = [
  { id: "for you", label: "For You", alias: ["for you", "foryou", "for u"] },
  { id: "following", label: "Following", alias: ["following", "followed"] },
  { id: "friends", label: "Friends", alias: ["friends", "friend", "mutuals", "mutual"] },
  { id: "local", label: "Local", alias: ["local", "nearby", "around me", "around you"] },
];
const LC_FED_SUBS = [
  { id: "popular", label: "Popular", alias: ["popular", "top", "trending"] },
  { id: "latest", label: "Latest", alias: ["latest", "newest", "recent", "new"] },
];
Looscid.LC_FED_SUBS = LC_FED_SUBS;
const LC_PINS_KEY = "looscid_feed_pins", LC_FED_SUB_KEY = "looscid_fed_sub", LC_FED_NETS_KEY = "looscid_fed_networks", LC_FED_LOCAL_KEY = "looscid_fed_local",
  LC_FEED_SORT_KEY = "looscid_feed_sort", LC_FY_FOLLOW_KEY = "looscid_foryou_following";
Object.assign(Looscid, { LC_PINS_KEY, LC_FED_SUB_KEY, LC_FED_NETS_KEY, LC_FED_LOCAL_KEY, LC_FEED_SORT_KEY, LC_FY_FOLLOW_KEY });
const LC_PIN_KINDS = { circle: "Circle", person: "person", tag: "hashtag", thread: "thread", list: "list" }; // list: build 152 prep (#99, part 4c), one of your Lists as a Home feed tab
Looscid.LC_PIN_KINDS = LC_PIN_KINDS;
function lcJsonLs(k, d) { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
function lcPins() { const v = lcJsonLs(LC_PINS_KEY, []); return Array.isArray(v) ? v.filter(function (p) { return p && LC_PIN_KINDS[p.kind] && p.ref != null && p.label; }) : []; }
function lcPinId(p) { return "pin:" + p.kind + ":" + String(p.ref); }
const LC_FEEDS = [];
function lcFeedsRebuild() {
  LC_FEEDS.splice.apply(LC_FEEDS, [0, LC_FEEDS.length].concat(LC_FEEDS_BASE, lcPins().map(function (p) {
    return { id: lcPinId(p), label: p.label, alias: [p.label, String(p.label).replace(/^#/, "")], pin: p };
  })));
}
lcFeedsRebuild();
function lcPinHas(kind, ref) { return lcPins().some(function (p) { return p.kind === kind && String(p.ref) === String(ref); }); }
function lcPinAdd(kind, ref, label, quiet) {
  if (!LC_PIN_KINDS[kind] || ref == null || ref === "") return "";
  const list = lcPins();
  if (list.some(function (p) { return p.kind === kind && String(p.ref) === String(ref); })) { const t = label + " is already a tab."; if (!quiet) announce(t); return t; }
  list.push({ kind: kind, ref: ref, label: String(label).slice(0, 60) });
  try { localStorage.setItem(LC_PINS_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {}
  lcFeedsRebuild(); window.dispatchEvent(new CustomEvent("looscid:pins"));
  const t = "Pinned " + label + " as a tab."; if (!quiet) announce(t); return t;
}
function lcPinRemove(id, quiet) {
  const list = lcPins(), p = list.find(function (x) { return lcPinId(x) === id; }); if (!p) return "";
  const left = list.filter(function (x) { return x !== p; });
  try { if (left.length) localStorage.setItem(LC_PINS_KEY, JSON.stringify(left)); else localStorage.removeItem(LC_PINS_KEY); } catch (e) {}
  lcFeedsRebuild(); window.dispatchEvent(new CustomEvent("looscid:pins"));
  if (Looscid.LC_FEED === id) { Looscid.LC_FEED = "following"; try { sessionStorage.setItem("looscid_feed", "following"); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:feed", { detail: "following" })); }
  const t = "Unpinned " + p.label + "."; if (!quiet) announce(t); return t;
}
// Build 152 prep (#99, part 4c): a pinned List's tab follows the List's new name.
function lcPinRelabel(kind, ref, label) {
  const list = lcPins(); let hit = false;
  list.forEach(function (p) { if (p.kind === kind && String(p.ref) === String(ref)) { p.label = String(label).slice(0, 60); hit = true; } });
  if (!hit) return;
  try { localStorage.setItem(LC_PINS_KEY, JSON.stringify(list)); } catch (e) {}
  lcFeedsRebuild(); window.dispatchEvent(new CustomEvent("looscid:pins"));
}
function lcPinsMove(id, d) {
  const list = lcPins(), i = list.findIndex(function (x) { return lcPinId(x) === id; }), j = i + d;
  if (i < 0 || j < 0 || j >= list.length) return false;
  const t = list[i]; list[i] = list[j]; list[j] = t;
  try { localStorage.setItem(LC_PINS_KEY, JSON.stringify(list)); } catch (e) {}
  lcFeedsRebuild(); window.dispatchEvent(new CustomEvent("looscid:pins")); return true;
}
function lcFedSub() { let v = null; try { v = localStorage.getItem(LC_FED_SUB_KEY); } catch (e) {} return LC_FED_SUBS.some(function (x) { return x.id === v; }) ? v : "latest"; }
function lcSetFedSub(id, quiet) {
  const s = LC_FED_SUBS.find(function (x) { return x.id === id; }); if (!s) return;
  try { localStorage.setItem(LC_FED_SUB_KEY, id); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:fedsub", { detail: id }));
  if (!quiet) announce("Federated: " + s.label + ".");
}
// Networks the Federated feed reads. Only networks Looscid really reads from are on the list; the rest say "Coming soon".
const LC_FED_NETS = [
  { id: "looscid", label: "Looscid", note: "Dreams on Looscid" },
  { id: "nostr", label: "Nostr", note: "Looscid Dreams from your relays" },
  { id: "activitypub", label: "Mastodon and the fediverse", soon: true },
  { id: "atproto", label: "Bluesky", soon: true },
];
Looscid.LC_FED_NETS = LC_FED_NETS;
function lcFedNets() { const v = lcJsonLs(LC_FED_NETS_KEY, null); return Array.isArray(v) ? v.filter(function (x) { return LC_FED_NETS.some(function (n) { return n.id === x && !n.soon; }); }) : ["looscid", "nostr"]; }
function lcSetFedNet(id, on) {
  const cur = lcFedNets().filter(function (x) { return x !== id; }); if (on) cur.push(id);
  try { localStorage.setItem(LC_FED_NETS_KEY, JSON.stringify(cur)); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:fednets"));
}
function lcFeedSort(feed) { const v = lcJsonLs(LC_FEED_SORT_KEY, {}); return v && v[feed] === "popular" ? "popular" : "latest"; }
function lcSetFeedSort(feed, val) {
  const v = lcJsonLs(LC_FEED_SORT_KEY, {}) || {}; v[feed] = val === "popular" ? "popular" : "latest";
  try { localStorage.setItem(LC_FEED_SORT_KEY, JSON.stringify(v)); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:feedsort"));
}
// For You's "Show following": on (the default), Dreams from what you follow are mixed in, each kind with its own switch.
const LC_FY_SOURCES = [["people", "People you follow"], ["circles", "Circles you're in"], ["tags", "Pinned hashtags"], ["threads", "Pinned threads"]];
Looscid.LC_FY_SOURCES = LC_FY_SOURCES;
function lcFyFollow() { const v = lcJsonLs(LC_FY_FOLLOW_KEY, {}) || {}; const o = { on: v.on !== false }; LC_FY_SOURCES.forEach(function (s) { o[s[0]] = v[s[0]] !== false; }); return o; }
function lcSetFyFollow(patch) { const v = Object.assign(lcFyFollow(), patch); try { localStorage.setItem(LC_FY_FOLLOW_KEY, JSON.stringify(v)); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:fyfollow")); }
// Dreams from around you (Local): opt-in only. Your place is kept on this device as a rough area (a 5-letter geohash,
// about 5 km), used only to ask relays for Dreams tagged with that area. It is never sent with your Dreams.
function lcFedLocal() { const v = lcJsonLs(LC_FED_LOCAL_KEY, null); return v && v.on && typeof v.g === "string" ? v : null; }
function lcGeohash(lat, lon, len) {
  const B = "0123456789bcdefghjkmnpqrstuvwxyz"; let la = [-90, 90], lo = [-180, 180], h = "", bit = 0, ch = 0, even = true;
  while (h.length < (len || 5)) { const r = even ? lo : la, v = even ? lon : lat, mid = (r[0] + r[1]) / 2; if (v >= mid) { ch = (ch << 1) | 1; r[0] = mid; } else { ch = ch << 1; r[1] = mid; } even = !even; if (++bit === 5) { h += B[ch]; bit = 0; ch = 0; } }
  return h;
}
function lcSetFedLocal(v) { try { if (v) localStorage.setItem(LC_FED_LOCAL_KEY, JSON.stringify(v)); else localStorage.removeItem(LC_FED_LOCAL_KEY); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:fedlocal")); }
// Round 7.16 (#216): Local (Dreams from around you) is gone from Federated, so a rough area saved for it is removed.
Object.assign(Looscid, { lcPins, lcPinId, lcPinHas, lcPinAdd, lcPinRemove, lcPinsMove, lcPinRelabel, lcFeedsRebuild, lcFedSub, lcSetFedSub, lcFedNets, lcSetFedNet, lcFeedSort, lcSetFeedSort, lcFyFollow, lcSetFyFollow, lcFedLocal, lcSetFedLocal, lcGeohash });
Looscid.LC_FEEDS = LC_FEEDS;
const lcFeedKey = function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); };
Looscid.lcFeedKey = lcFeedKey;
function lcFeedFind(q) { const k = lcFeedKey(String(q || "").replace(/\b(the|feed|tab)\b/gi, "")); if (!k) return null;
  // Popular, Latest and Local are inside Federated now (#54): "feed popular" opens Federated, Popular.
  const sub = LC_FED_SUBS.find(function (f) { return f.alias.concat([f.label]).some(function (a) { return lcFeedKey(a) === k; }); });
  if (sub) return { id: "federated", sub: sub.id, label: "Federated, " + sub.label };
  return LC_FEEDS.find(function (f) { return f.alias.concat([f.label]).some(function (a) { return lcFeedKey(a) === k; }); }) || null; }
// Settings > Accessibility > Navigation > Feed switching. Each mode exposes exactly one feed control to screen readers.
const LC_FEED_MODES = [
  ["tabs", "Tabs", "Default. A row of feed tabs: arrow keys, Home and End move between them, and PageUp or PageDown work anywhere in the feed."],
  ["menu", "Pop-up button", "One Feed button that opens the feeds as radio buttons. The arrow keys pick a feed, Enter or Escape closes them."],
];
Looscid.LC_FEED_MODES = LC_FEED_MODES;
// Round 7.16 (#216): Swipe mode is gone (three ways to do one thing); a saved Swipe reads as Tabs.
function lcFeedMode(v) { return v === "menu" ? v : "tabs"; }
Looscid.LC_FEED = (function () { try { return sessionStorage.getItem("looscid_feed") || "for you"; } catch (e) { return "for you"; } })();
// Round 5: the separate Friends tab is gone; Following + "Show friends" is the one way to see mutuals.
// Build 151 (#54): the old Local, Popular and Latest tabs open Federated on that tab; the old Circles tab opens For You.
if (/^(popular|latest)$/.test(Looscid.LC_FEED)) { try { localStorage.setItem(LC_FED_SUB_KEY, Looscid.LC_FEED); } catch (e) {} Looscid.LC_FEED = "federated"; }
if (!LC_FEEDS.some(function (f) { return f.id === Looscid.LC_FEED; })) Looscid.LC_FEED = "for you";
const LC_FRIENDS_WORDS = ["friends", "friend", "mutuals", "mutual", "friends feed", "mutuals feed"];
Looscid.LC_FRIENDS_WORDS = LC_FRIENDS_WORDS;
Looscid.LC_GO_FEED = null; // set by App: opens the Feed page
function lcFeedLabel(id) { const f = LC_FEEDS.find(function (x) { return x.id === id; }); return f ? f.label : id; }
function lcSetFeed(id, quiet) {
  Looscid.LC_FEED = id; try { sessionStorage.setItem("looscid_feed", id); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:feed", { detail: id }));
  if (Looscid.LC_GO_FEED) Looscid.LC_GO_FEED();
  Looscid.LC_PC_QUIET_UNTIL = Date.now() + 700; // pitch cues never play on feed switching
  Earcon.play("feedSwitch"); // off by default (Settings > Sounds); one steady note, never a pitch change
  if (!quiet) announce("Feed: " + lcFeedLabel(id) + ".");
}
function lcStepFeed(d, quiet) { const i = LC_FEEDS.findIndex(function (f) { return f.id === Looscid.LC_FEED; }); const n = LC_FEEDS[(i + d + LC_FEEDS.length) % LC_FEEDS.length]; lcSetFeed(n.id, quiet); return n; }
Looscid.LC_SETTINGS_BACK = null; // round 6: a settings page opened from a tab goes Back to that tab
Looscid.LC_FOLLOWING_NOW = new Set(); Looscid.LC_GROUPS_NOW = []; // mirrored by App each render
function lcAudCustom(key) { try { const v = JSON.parse(localStorage.getItem("looscid_aud_custom_" + key) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function lcHandle(h) { return String(h || "").trim().replace(/^@/, "").toLowerCase(); }
// B4: a Circle link (#c/name) opens that Circle when it is on this device; the hash is then cleared, like #@handle.
function lcOpenCircleLink() {
  const m = /^#c\/([A-Za-z0-9_.\-]{1,64})$/i.exec(location.hash || ""); if (!m || !Looscid.LC_NAV) return false;
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  const g = lcCircleByHandle(m[1]);
  if (g) { Looscid.lcLinkBoot = true; Looscid.LC_NAV("groups", { circle: g.id }); } else announce("c/" + m[1] + " isn't on this device yet.");
  return true;
}
function lcOpenProfileLink() {
  if (lcOpenCircleLink()) return;
  const m = /^#@([A-Za-z0-9_.\-]{1,64})$/.exec(location.hash || ""); if (!m || !Looscid.LC_NAV) return;
  const h = lcHandle(m[1]);
  try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  if (lcHandle(ME.handle) === h) { Looscid.lcLinkBoot = true; Looscid.LC_NAV("profile"); return; }
  const u = USERS.find(function (x) { return lcHandle(x.handle) === h; });
  if (u) { Looscid.lcLinkBoot = true; Looscid.LC_NAV("dp", u); } else announce("@" + m[1] + " isn't on this device yet.");
}
// Build 152 fix: following a Nostr person from their profile saves "npub:<hex>", other places use "nostr:<hex>". Both
// mean the same person, so either form counts as following. Stored follows are left as they are.
function lcFollowingHas(id) {
  const F = Looscid.LC_FOLLOWING_NOW; if (F.has(id)) return true;
  const m = /^(npub|nostr):(.+)$/.exec(String(id == null ? "" : id)); return !!m && F.has((m[1] === "npub" ? "nostr:" : "npub:") + m[2]);
}
/* Nov 9 2026 (Carter, 5:43 PM: "There were 10 followers and I followed them. It should be 11 followers. Same thing if I
   unfollowed them"): follow counts change the moment you press Follow or Unfollow, on every screen, from one follow state.
   - Their Followers count: the count Looscid got for them, plus you if you follow them now, minus you if that count already
     had you in it. When you press, I remember the count you saw and whether you were following then (looscid_follow_base,
     on this device). When a new count comes in for them (the network catching up), that new count is the truth and my
     note no longer applies, so you're never counted twice. A count that says whether you follow them (you.following) wins.
   - Your own Following count is how many Dreamors you follow (both saved forms of one Nostr person count once).
   Nothing new is announced. The count is part of the text, so VoiceOver reads the new number when focus lands on it. */
function lcFollowAliases(id) { const m = /^(npub|nostr):(.+)$/.exec(String(id == null ? "" : id)); return m ? ["nostr:" + m[2], "npub:" + m[2]] : [id]; }
function lcFollowKey(id) { return String(lcFollowAliases(id)[0]); }
const LC_FOL_BASE_KEY = "looscid_follow_base";
function lcFollowBases() { const v = lcJsonLs(LC_FOL_BASE_KEY, {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
function lcFollowBase(user) { const n = Number(user && user.followers); return isFinite(n) && n > 0 ? Math.floor(n) : 0; }
function lcFollowNoteTap(user, wasFollowing) {
  if (!user || user.id == null) return;
  if (user.you && typeof user.you.following === "boolean") return; // the count already says if you're in it
  const all = lcFollowBases(), k = lcFollowKey(user.id), base = lcFollowBase(user), e = all[k];
  if (e && e.b === base) return; // same count as last time: what it had in it hasn't changed
  all[k] = { b: base, w: !!wasFollowing, at: Date.now() };
  const keys = Object.keys(all); if (keys.length > 400) keys.sort(function (a, b) { return (all[a].at || 0) - (all[b].at || 0); }).slice(0, keys.length - 400).forEach(function (x) { delete all[x]; });
  try { localStorage.setItem(LC_FOL_BASE_KEY, JSON.stringify(all)); } catch (er) {}
}
function lcFollowerCount(user) {
  if (!user) return 0;
  const now = Looscid.LC_FOLLOWING_NOW ? lcFollowingHas(user.id) : false;
  // Nov 9 2026: follows live on Rem (js/remlists.js). Rem's count says whether you were in it, so: Rem's count, plus you
  // if you follow them now, minus you if Rem already had you. A Nostr-only person keeps the count Nostr gave.
  const rc = lcRemCountFor(user);
  if (rc) return Math.max(0, rc.followers + (now ? 1 : 0) - (rc.mine ? 1 : 0));
  const base = lcFollowBase(user);
  if (user.you && typeof user.you.following === "boolean") return Math.max(0, base + (now ? 1 : 0) - (user.you.following ? 1 : 0));
  const e = lcFollowBases()[lcFollowKey(user.id)];
  if (!e || e.b !== base) return base;
  return Math.max(0, base + (now ? 1 : 0) - (e.w ? 1 : 0));
}
function lcRemCountFor(user) {
  const RF = Looscid.lcRemFollows; if (!RF || !user || user.id === 0) return null;
  if (user.net !== "looscid" && lcFollowBase(user) > 0) return null;
  return RF.count(user);
}
// Their Following count: Rem's when it has one.
function lcTheirFollowingCount(user) { const rc = lcRemCountFor(user); return rc ? rc.following : (user && user.following) || 0; }
// Your own Followers: Rem's count when your key is on Rem, else the Dreamors on this device who follow you.
function lcMyFollowerCount() { const RF = Looscid.lcRemFollows, n = RF ? RF.myFollowers() : null; return typeof n === "number" ? n : USERS.filter(function (u) { return u.followsYou; }).length; }
// Who you follow, as people: Dreamors on this device, plus a small note (name and @handle) for anyone you followed from
// Rem or Nostr, so your own Following list matches your Following count.
const LC_FOL_PEOPLE_KEY = "looscid_following_people";
function lcFollowRememberPerson(user) {
  if (!user || user.id == null || !user.name && !user.handle) return;
  const all = lcJsonLs(LC_FOL_PEOPLE_KEY, {}) || {}; const k = lcFollowKey(user.id);
  all[k] = { id: user.id, name: user.name || user.displayName || "", handle: user.handle || "", npub: user.npub || undefined, avatar: typeof user.avatar === "string" && user.avatar.length < 600 ? user.avatar : undefined, color: user.color || undefined, initials: user.initials || undefined };
  try { localStorage.setItem(LC_FOL_PEOPLE_KEY, JSON.stringify(all)); } catch (er) {}
}
function lcFollowingPeople() {
  const all = lcJsonLs(LC_FOL_PEOPLE_KEY, {}) || {}, seen = new Set(), out = [];
  (Looscid.LC_FOLLOWING_NOW || new Set()).forEach(function (id) { const k = lcFollowKey(id); if (seen.has(k)) return; seen.add(k);
    const u = USERS.find(function (x) { return lcFollowKey(x.id) === k; }) || all[k] || { id: id, name: "", handle: "" };
    out.push(u.name ? u : Object.assign({}, u, { name: u.handle ? "@" + String(u.handle).replace(/^@/, "") : "Dreamor" })); });
  return out;
}
/* Nov 9 2026 (Carter: profile About like X's "About this account"): name changes. Looscid had no history of names, so
   from now on this device keeps one (looscid_name_history): for you, every time your name or @username changes; for
   anyone else, every time a profile you open shows a different name or @username than last time. It starts today, it's
   only what this device saw, and it never leaves the device. Up to 500 people. */
const LC_NAME_HIST_KEY = "looscid_name_history";
function lcNameHist() { const v = lcJsonLs(LC_NAME_HIST_KEY, {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
function lcNameKey(user, mine) { if (mine) return "me"; if (!user) return ""; return user.id != null ? lcFollowKey(user.id) : (user.handle ? "@" + String(user.handle).replace(/^@/, "").toLowerCase() : ""); }
function lcNameSeen(user, mine) {
  const k = lcNameKey(user, mine); if (!k || !user) return;
  const name = String(user.name || user.displayName || "").trim(), hd = String(user.handle || "").replace(/^@/, "").trim().toLowerCase();
  if (!name && !hd) return;
  const all = lcNameHist(), e = all[k];
  if (!e) all[k] = { since: Date.now(), n: 0, name: name, handle: hd, at: Date.now() };
  else if ((name && e.name && name !== e.name) || (hd && e.handle && hd !== e.handle)) { e.n = (e.n || 0) + 1; e.name = name || e.name; e.handle = hd || e.handle; e.at = Date.now(); }
  else { if (!e.name && name) e.name = name; if (!e.handle && hd) e.handle = hd; if (e.name === name && e.handle === hd) return; }
  const keys = Object.keys(all); if (keys.length > 500) keys.filter(function (x) { return x !== "me"; }).sort(function (a, b) { return (all[a].at || 0) - (all[b].at || 0); }).slice(0, keys.length - 500).forEach(function (x) { delete all[x]; });
  try { localStorage.setItem(LC_NAME_HIST_KEY, JSON.stringify(all)); } catch (er) {}
}
function lcNameChanges(user, mine) { const e = lcNameHist()[lcNameKey(user, mine)]; return e ? { n: e.n || 0, since: e.since || null } : null; }
function lcFollowingCount() { const seen = new Set(); (Looscid.LC_FOLLOWING_NOW || new Set()).forEach(function (id) { seen.add(lcFollowKey(id)); }); return seen.size; }
function lcFollowToggle(user) { const c = Looscid.LC_CHERRY_CTX; if (c && c.followUser && user && user.id != null) return c.followUser(user.id, user); }
// Re-draws a component whenever anyone follows or unfollows anyone, so its label and counts are never stale.
function useFollowTick() { const st = useState(0); useEffect(function () { const f = function () { st[1](function (n) { return n + 1; }); }; window.addEventListener("looscid:follow", f); return function () { window.removeEventListener("looscid:follow", f); }; }, []); return st[0]; }
Object.assign(Looscid, { lcTheirFollowingCount, lcMyFollowerCount, lcNameSeen, lcNameChanges, lcFollowingHas, lcFollowingPeople, lcFollowAliases, lcFollowerCount, lcFollowingCount, lcFollowToggle, useFollowTick });
// Is this person inside the audience? user = a USERS entry (or null for Looscid itself).
function lcAudienceOk(who, user, key) {
  if (!user) return who !== "nobody";
  const id = user.id, fol = lcFollowingHas(id), fby = !!user.followsYou;
  switch (who || "everyone") {
    case "everyone": return true;
    case "following": return fol;
    case "followers": return fby;
    case "mutuals": case "friends": return fol && fby;
    case "circles": return Looscid.LC_GROUPS_NOW.some(function (g) { return g.joined && (Array.isArray(g.members) ? g.members : (g.memberIds || [])).indexOf(id) >= 0; });
    case "nobody": return false;
    case "custom": return lcAudCustom(key).indexOf(lcHandle(user.handle)) >= 0;
    default: return true;
  }
}
const LC_BLOCK_KEYS = { dreamers: "looscid_blocked_dreamers", circles: "looscid_blocked_circles", words: "looscid_blocked_words" };
Looscid.LC_BLOCK_KEYS = LC_BLOCK_KEYS;
function lcBlocked(kind) { try { const v = JSON.parse(localStorage.getItem(LC_BLOCK_KEYS[kind]) || "[]"); return Array.isArray(v) ? v.map(String) : []; } catch (e) { return []; } }
function lcBlockedSet(kind, list) {
  const clean = []; list.forEach(function (x) { const v = kind === "words" ? String(x).trim().toLowerCase() : kind === "dreamers" ? lcHandle(x) : String(x); if (v && clean.indexOf(v) < 0) clean.push(v); });
  // Nov 7 2026: unblocking someone you also blocked on the Looscid server tells the server too (js/net.js).
  if (kind === "dreamers" && Looscid.lcNet) { try { lcBlocked("dreamers").forEach(function (h) { if (clean.indexOf(h) < 0 && Looscid.lcNet.blockedPk(h)) Looscid.lcNet.unblockHandle(h); }); } catch (e) {} }
  try { if (clean.length) localStorage.setItem(LC_BLOCK_KEYS[kind], JSON.stringify(clean.slice(0, 500))); else localStorage.removeItem(LC_BLOCK_KEYS[kind]); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid:blocked")); } catch (e) {}
  return clean;
}
function lcBlockedUser(user) { if (!user || typeof user !== "object") return false; const h = lcHandle(user.handle); return !!h && lcBlocked("dreamers").indexOf(h) >= 0; }
// The first blocked (or, for feeds and alerts, muted) word in a piece of text, or "".
function lcWordHit(text, where) {
  const t = " " + lcNorm(text) + " "; if (!t.trim()) return "";
  const hit = function (w) { const n = lcNorm(w); return !!n && (t.indexOf(" " + n + " ") >= 0 || (n.indexOf(" ") > 0 && t.indexOf(n) >= 0)); };
  const b = lcBlocked("words").find(hit); if (b) return b;
  if (where === "feed" || where === "alerts") { const m = lcWords((Looscid.A11Y_NOW || {}).mutedWords).find(hit); if (m) return m; }
  return "";
}
// A blocked-word placeholder: "Hidden: contains a blocked word", with Show.
function LcBlockedHidden({ what, children }) {
  const [open, setOpen] = useState(false);
  if (open) return children;
  return lh('div', { className: "lc-cw lc-bw", role: "group", "aria-label": "Hidden: contains a blocked word" },
    lh('p', { className: "lc-cw-t" }, "Hidden: contains a blocked word"),
    lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { setOpen(true); } }, "Show " + (what || "it")));
}
/* --- Round 6: Alerts. Only alert types that really fire in this local-only build. ------------
   Stored on this device: the alerts (looscid_alerts, newest first, 100 at most) and their settings
   (looscid_alert_prefs: per type on, sound and who; plus group similar). */
const LC_ALERTS_KEY = "looscid_alerts", LC_ALERT_PREFS_KEY = "looscid_alert_prefs";
Looscid.LC_ALERTS_KEY = LC_ALERTS_KEY; Looscid.LC_ALERT_PREFS_KEY = LC_ALERT_PREFS_KEY;
const LC_ALERT_TYPES = [
  { id: "newDream", l: "New Dreams", tab: "New Dreams", one: "new Dream", many: "new Dreams", earcon: "newDream", aud: true },
  { id: "mention", l: "Mentions", tab: "Mentions", one: "mentioned you", many: "mentions", earcon: "inboxMention", aud: true, by: "Mentioned by" },
  { id: "reply", l: "Replies", tab: "Replies", one: "replied to your Dream", many: "replies", earcon: "inboxReply", aud: true, by: "Replies from" },
  // Build 151 (#73): Likes, Redreams, Quotes and new Dreamors, read from Nostr (no server).
  // Build 152: each Inbox type has its own sound now (inboxMention ... inboxFollow); From Looscid keeps the Alert sound.
  { id: "like", l: "Likes", tab: "Likes", one: "liked your Dream", many: "Likes", earcon: "inboxLike", aud: true, by: "Liked by" },
  { id: "redream", l: "Redreams", tab: "Redreams", one: "redreamed your Dream", many: "Redreams", earcon: "inboxRedream", aud: true, by: "Redreamed by" },
  { id: "quote", l: "Quotes", tab: "Quotes", one: "quoted your Dream", many: "Quotes", earcon: "inboxQuote", aud: true, by: "Quoted by" },
  { id: "follow", l: "New Dreamors", tab: "New Dreamor", one: "followed you", many: "new Dreamors", earcon: "inboxFollow", aud: true, by: "Followed by" },
  { id: "system", l: "From Looscid", tab: "From Looscid", one: "", many: "updates", earcon: "alerts", aud: false },
  { id: "deletedDream", l: "Deleted Dreams", tab: "Deleted Dreams", one: "deleted Dream", many: "deleted Dreams", earcon: "" },
];
Looscid.LC_ALERT_TYPES = LC_ALERT_TYPES;
const LC_ALERT_PREF_DEF = { group: true, types: { deletedDream: { on: true, sound: false, who: "everyone" }, newDream: { on: true, sound: true, who: "following" }, mention: { on: true, sound: true, who: "everyone" }, reply: { on: true, sound: true, who: "everyone" },
  like: { on: true, sound: true, who: "everyone" }, redream: { on: true, sound: true, who: "everyone" }, quote: { on: true, sound: true, who: "everyone" }, follow: { on: true, sound: true, who: "everyone" }, system: { on: true, sound: false, who: "everyone" } } };
Looscid.LC_ALERT_PREF_DEF = LC_ALERT_PREF_DEF;
function lcAlertPrefs() {
  let s = {}; try { s = JSON.parse(localStorage.getItem(LC_ALERT_PREFS_KEY) || "{}") || {}; } catch (e) {}
  const o = { group: s.group !== undefined ? !!s.group : LC_ALERT_PREF_DEF.group, types: {} };
  LC_ALERT_TYPES.forEach(function (t) { o.types[t.id] = Object.assign({}, LC_ALERT_PREF_DEF.types[t.id], (s.types || {})[t.id] || {}); });
  return o;
}
function lcAlerts() { try { const v = JSON.parse(localStorage.getItem(LC_ALERTS_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function lcAlertsSave(list) { try { localStorage.setItem(LC_ALERTS_KEY, JSON.stringify(list.slice(0, 100))); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:alerts")); }
/* Nov 9 2026 (Carter: "in the Alerts tab, when clicking on an item, I don't go to that item"): every alert keeps what it's
   about in a.go, so tapping it in the Alerts tab (js/alerts.js, lcAlertOpen) opens that thing: the Dream (dream: its id
   here; nid, ref and pk: its Nostr or Rem ids), the person (who), a Circle (circle) or a page (page, data). A grouped alert
   ("Jeff and 2 others liked...") keeps the newest one's target, and refs counts how many different Dreams it's about. */
function lcAlertKeep(a, user, extra, grouped) {
  const go = {};
  if (user && (user.id || user.pk)) go.who = { id: user.id != null ? String(user.id) : "", pk: user.pk ? String(user.pk) : "", name: user.name ? String(user.name) : "", handle: user.handle ? String(user.handle) : "" };
  ["pk", "ref", "nid", "thread", "dream", "circle", "page"].forEach(function (k) { if (extra && extra[k] != null && extra[k] !== "") go[k] = String(extra[k]); });
  if (extra && extra.data && typeof extra.data === "object") go.data = extra.data;
  a.go = go;
  const what = go.ref || go.dream || go.nid || go.thread;
  if (what) { const was = grouped && Array.isArray(a.refs) ? a.refs : grouped ? [a.ref || a.nid || a.thread || ""].filter(Boolean) : []; a.refs = was.filter(function (x) { return x !== what; }).concat([what]).slice(-20); }
}
// The one door every alert goes through. Returns the stored alert, or null when settings say no.
function lcNotify(type, text, user, preview, extra) {
  const T = LC_ALERT_TYPES.find(function (x) { return x.id === type; }); if (!T) return null;
  const P = lcAlertPrefs(), tp = P.types[type];
  if (!tp.on) return null;
  if (T.aud && !lcAudienceOk(tp.who, user, "alert_" + type)) return null;
  if (extra && typeof lcThreadMuted === "function" && lcThreadMuted([extra.thread, extra.ref, extra.root].filter(function (x) { return x != null; }))) return null; // build 152 prep: Mute this conversation
  if (user && typeof lcBlockedUser === "function" && lcBlockedUser(user)) return null;
  if (preview && typeof lcWordHit === "function" && lcWordHit(preview, "alerts")) return null;
  const list = lcAlerts(), now = Date.now();
  let a = null;
  if (P.group && !(extra && extra.solo)) { // Nov 8 2026: extra.solo (a Report Center Alert) never groups, so its words stay
    // Build 151 (#74): a Reply in a thread you follow only groups with others like it.
    const sub = !!(extra && extra.sub);
    const g = list.find(function (x) { return x.type === type && x.unread && now - x.time < 30 * 60000 && !!x.sub === sub; });
    if (g) { const nm = user && user.name ? String(user.name) : ""; g.names = (nm ? [nm] : []).concat((g.names || (g.user && g.user.name ? [g.user.name] : [])).filter(function (x) { return x !== nm; })).slice(0, 10);
      g.count = (g.count || 1) + 1; g.time = now; g.user = null; g.text = g.count + " " + (sub ? "new replies in threads you follow" : T.many); g.preview = preview || g.preview; lcAlertKeep(g, user, extra, true); a = g; list.splice(list.indexOf(g), 1); list.unshift(g); }
  }
  if (!a) { a = { id: now + "-" + Math.random().toString(36).slice(2, 7), type: type, text: text, user: user ? { id: user.id, name: user.name, handle: user.handle, initials: user.initials, color: user.color } : null, preview: preview || "", time: now, unread: true, count: 1 };
    if (extra && extra.sub) { a.sub = true; a.thread = String(extra.thread || ""); }
    if (extra && extra.report) a.report = String(extra.report); // Nov 8 2026: an Alert about one of your reports (js/reportcenter.js)
    if (extra && extra.pk) a.pk = String(extra.pk); if (extra && extra.ref) a.ref = String(extra.ref); if (extra && extra.nid) a.nid = String(extra.nid);
    lcAlertKeep(a, user, extra, false);
    list.unshift(a); }
  lcAlertsSave(list);
  if (tp.sound && !lcQuietNow()) Earcon.play(T.earcon);
  return a;
}
/* Build 151 (#74): threads you follow. Stored as looscid_thread_subs: [{ root, nid, label, since }] (in the settings
   backup). New Replies are found two ways, both without a server: Replies that reach the app (lcNotifyDreams), and a
   check of your relays for Nostr notes that tag the thread's root note (NIP-10 "e" tags), on start and every 5 minutes
   while Looscid is on screen. On the web this is in-app only; the native apps can turn it into push. */
const LC_THREAD_SUBS_KEY = "looscid_thread_subs";
function lcThreadSubs() { try { const v = JSON.parse(localStorage.getItem(LC_THREAD_SUBS_KEY) || "[]"); return Array.isArray(v) ? v.filter(function (s) { return s && s.root; }) : []; } catch (e) { return []; } }
function lcThreadSubsSave(l) { try { if (l.length) localStorage.setItem(LC_THREAD_SUBS_KEY, JSON.stringify(l.slice(0, 200))); else localStorage.removeItem(LC_THREAD_SUBS_KEY); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:threadsubs")); }
function lcThreadSubbed(root) { return lcThreadSubs().some(function (s) { return String(s.root) === String(root); }); }
function lcThreadSub(root, dream) {
  root = String(root); if (lcThreadSubbed(root)) return;
  let nid = null; try { nid = Looscid.lcNostr && Looscid.lcNostr.nidOf ? Looscid.lcNostr.nidOf(root) : null; } catch (e) {}
  if (!nid && /^[0-9a-f]{64}$/i.test(root)) nid = root.toLowerCase();
  if (!nid && dream && !dream.replyTo && /^[0-9a-f]{64}$/i.test(String(dream.nid || ""))) nid = String(dream.nid).toLowerCase();
  const who = dream && dream.user && !dream.replyTo ? (dream.user === ME ? "your" : String(dream.user.name || "a Dreamor") + "'s") : "a"; // #148: followed from a reply, the reply's author isn't the thread's
  lcThreadSubsSave(lcThreadSubs().concat([{ root: root, nid: nid, label: who + " thread", since: Math.floor(Date.now() / 1000) }]));
  lcThreadWatchSoon();
}
/* Round 7.18 (#148, Carter Oct 25 2026): Follow Thread. One state per thread: following from the first Dream or from any
   reply follows the whole thread, and every More menu in it says Unfollow Thread. A Like never follows a thread. */
// Round 7.25 (#164): the author of this Dream turned sharing off (its "looscid-share off" tag), and it isn't yours.
function lcShareOff(d) { return !!(d && Array.isArray(d.tags) && d.tags.some(function (t) { return t && t[0] === "looscid-share" && t[1] === "off"; }) && !(typeof lcIsMine === "function" && lcIsMine(d))); }
Looscid.lcShareOff = lcShareOff;
function lcThreadRoot(d) { return d ? String(d._root || d.replyTo || d.id) : ""; }
function lcFollowThreadItem(d) {
  const root = lcThreadRoot(d), on = lcThreadSubbed(root);
  return { id: "subthread", name: on ? "Unfollow Thread" : "Follow Thread", a: function () {
    if (on) { lcThreadUnsub(root); announce("Unfollowed this thread."); }
    else { lcThreadSub(root, d); announce("Following this thread. New replies show up in Inbox, Alerts, Followed Threads."); } } };
}
// Every menu that shows Follow Thread re-draws when any thread is followed or unfollowed, so its label is never stale.
function useThreadSubsTick() { useIdListTick("looscid:threadsubs"); }
/* The one-time nudge (#148): like two Dreams in the same thread in a row (within 10 minutes) and Looscid offers, once,
   "You liked a few dreams in this thread. Follow it to see new ones?" with a Follow Thread button. It's said through
   #looscid-live and focus never moves. Shown once per thread; it can come back only after 30 days and new likes there. */
const LC_THREAD_NUDGE_KEY = "looscid_thread_nudged";
let lcNudgeRun = { root: null, n: 0, at: 0 };
function lcThreadLikeNudge(d) {
  const root = lcThreadRoot(d); if (!root || lcThreadSubbed(root)) return;
  const now = Date.now();
  if (lcNudgeRun.root === root && now - lcNudgeRun.at < 10 * 60 * 1000) lcNudgeRun.n++; else lcNudgeRun = { root: root, n: 1, at: now };
  lcNudgeRun.at = now;
  if (lcNudgeRun.n < 2) return;
  let seen = {}; try { seen = JSON.parse(localStorage.getItem(LC_THREAD_NUDGE_KEY) || "{}") || {}; } catch (e) {}
  if (seen[root] && now - seen[root] < 30 * 24 * 3600 * 1000) return;
  seen[root] = now;
  const keys = Object.keys(seen).sort(function (a, b) { return seen[b] - seen[a]; }).slice(0, 200), keep = {}; keys.forEach(function (k) { keep[k] = seen[k]; });
  try { localStorage.setItem(LC_THREAD_NUDGE_KEY, JSON.stringify(keep)); } catch (e) {}
  lcNudgeRun = { root: null, n: 0, at: 0 };
  window.dispatchEvent(new CustomEvent("looscid:threadnudge", { detail: { root: root, dream: d } }));
}
function LcThreadNudge() {
  const [n, setN] = useState(null);
  useEffect(function () {
    let t = null;
    const on = function (e) { setN(e.detail); clearTimeout(t); t = setTimeout(function () { announce("You liked a few dreams in this thread. Follow it to see new ones? Follow Thread is above the tab bar."); }, 900); };
    const subs = function () { setN(function (cur) { return cur && lcThreadSubbed(cur.root) ? null : cur; }); };
    window.addEventListener("looscid:threadnudge", on); window.addEventListener("looscid:threadsubs", subs);
    return function () { clearTimeout(t); window.removeEventListener("looscid:threadnudge", on); window.removeEventListener("looscid:threadsubs", subs); };
  }, []);
  if (!n) return null;
  return lh('div', { className: "lc-undo lc-nudge", role: "region", "aria-label": "Follow this thread?" },
    lh('p', { className: "lc-undo-t" }, "You liked a few dreams in this thread. Follow it to see new ones?"),
    lh('div', { style: { display: "flex", gap: 8, flexShrink: 0 } },
      lh('button', { type: "button", id: "lc-nudge-follow", className: "btn bp lc-btn", onClick: function () { lcThreadSub(n.root, n.dream); setN(null); announce("Following this thread. New replies show up in Inbox, Alerts, Followed Threads."); } }, "Follow Thread"),
      lh('button', { type: "button", id: "lc-nudge-no", className: "btn bgb lc-btn", onClick: function () { setN(null); announce("OK. You can follow it anytime from a Dream's More menu."); } }, "No thanks")));
}
Object.assign(Looscid, { lcThreadRoot, lcFollowThreadItem, lcThreadLikeNudge, LcThreadNudge });
function lcThreadUnsub(root) { lcThreadSubsSave(lcThreadSubs().filter(function (s) { return String(s.root) !== String(root); })); }
/* Round 7.33 (Carter, Oct 26 2026): Settings, Privacy, Followed Threads has "Show followed threads on my profile", off until
   you turn it on (looscid_show_threads "1"). Your profile's Followed Threads tab always shows to you; View as others (and
   anyone else's view) shows it only when this is on. The tab reads the same list as Follow Thread, so it is always in sync. */
const LC_SHOW_THREADS_KEY = "looscid_show_threads";
function lcShowThreadsOn() { try { return localStorage.getItem(LC_SHOW_THREADS_KEY) === "1"; } catch (e) { return false; } }
function lcShowThreadsSet(on) { try { if (on) localStorage.setItem(LC_SHOW_THREADS_KEY, "1"); else localStorage.removeItem(LC_SHOW_THREADS_KEY); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:threadsubs")); }
function lcThreadAlert(root, user, text, nid) {
  if (user && typeof lcAudienceOk === "function" && !lcAudienceOk((Looscid.A11Y_NOW || {}).whoReply || "everyone", user, "perm_whoReply")) return null;
  return lcNotify("reply", "New reply in a thread you follow", user, String(text || "").slice(0, 140), { sub: true, thread: root, nid: nid || "", pk: user && user.id ? user.id : "" });
}
let lcThreadTimer = null, lcThreadBusy = false;
async function lcThreadCheck() {
  const subs = lcThreadSubs().filter(function (s) { return s.nid; });
  const N = Looscid.lcNostr; if (!subs.length || !N || !N.fetchThreadReplies || lcThreadBusy) return 0;
  lcThreadBusy = true; let n = 0;
  try {
    const since = Math.min.apply(null, subs.map(function (s) { return s.since || 0; }));
    const got = await N.fetchThreadReplies(subs.map(function (s) { return s.nid; }), since);
    const mine = (N.state && N.state().pubkey) || null, seenK = "looscid_inbox_seen"; // shared with the Inbox check, so nothing alerts twice
    let seen = []; try { seen = JSON.parse(localStorage.getItem(seenK) || "[]"); } catch (e) {} if (!Array.isArray(seen)) seen = [];
    const fresh = (got || []).filter(function (r) { return r && r.id && seen.indexOf(r.id) < 0 && r.pk !== mine; });
    const now = lcThreadSubs();
    fresh.sort(function (a, b) { return a.created - b.created; }).forEach(function (r) {
      const s = now.find(function (x) { return x.nid && r.roots.indexOf(x.nid) >= 0; }); if (!s || r.created / 1000 < (s.since || 0)) return;
      seen.push(r.id); if (lcThreadAlert(s.root, { id: r.pk, name: lcNostrName(r.pk, r.npub), handle: r.npub || "" }, r.text, r.id)) n++;
    });
    try { localStorage.setItem(seenK, JSON.stringify(seen.slice(-1000))); } catch (e) {}
  } catch (e) {}
  lcThreadBusy = false; return n;
}
// Root deletions in explicitly followed threads only. Person-follow state is never a trigger.
const LC_DELETED_SEEN_KEY = "looscid_deleted_dream_seen";
let lcDeletedBusy = false, lcDeletedPause = null, lcDeletedSpoke = false;
function lcDeletedText(user) { return ((user && typeof user.name === "string" && user.name.trim()) || "Someone") + " deleted a Dream in a thread you follow"; }
function lcDeletedRecipient() { const N = Looscid.lcNostr; return N && N.state ? N.state().pubkey : null; }
function lcDeletedSub(nid) { return lcThreadSubs().find(function (s) { return s.nid && String(s.nid).toLowerCase() === nid; }); }
function lcDeletedEligible(e, user) {
  const recipient = lcDeletedRecipient(), sub = e && lcDeletedSub(e.nid);
  return !!(recipient && sub && recipient === e.recipient && e.pk !== recipient && /^[0-9a-f]{64}$/.test(e.nid) && /^[0-9a-f]{64}$/.test(e.pk) && Number.isFinite(e.created) && e.created / 1000 >= (sub.since || 0) && lcAlertPrefs().types.deletedDream.on && lcAudienceOk(lcAlertPrefs().types.deletedDream.who, user, "alert_deletedDream") && !lcThreadMuted([sub.root, e.nid]) && !lcBlockedUser(user) && !lcWordHit(lcDeletedText(user), "alerts"));
}
function lcDeletedNotice(e, user) {
  if (!lcDeletedEligible(e, user)) return null;
  const key = e.recipient + ":" + e.nid, list = lcAlerts();
  let seen; try { seen = JSON.parse(localStorage.getItem(LC_DELETED_SEEN_KEY) || "[]"); } catch (err) { return null; }
  if (!Array.isArray(seen) || seen.indexOf(key) >= 0) return null;
  if (list.some(function (a) { return a.deletedDreamKey === key; })) {
    try { localStorage.setItem(LC_DELETED_SEEN_KEY, JSON.stringify(seen.concat(key))); } catch (err) {} return null;
  }
  const sub = lcDeletedSub(e.nid), now = Date.now();
  const a = { id: now + "-" + Math.random().toString(36).slice(2, 7), type: "deletedDream", text: lcDeletedText(user), preview: "", user: user, time: now, unread: true, count: 1, deletedDreamKey: key, recipient: e.recipient, pk: e.pk, npub: e.npub, created: e.created, quietAnnounced: false, thread: sub.root, nid: e.nid };
  // Dedicated, ungrouped notices keep the exact neutral copy; no deleted content is saved.
  list.unshift(a);
  try {
    localStorage.setItem(LC_ALERTS_KEY, JSON.stringify(list));
    if (!lcAlerts().some(function (x) { return x.deletedDreamKey === key; })) return null;
    localStorage.setItem(LC_DELETED_SEEN_KEY, JSON.stringify(seen.concat(key)));
  } catch (err) { return null; }
  window.dispatchEvent(new CustomEvent("looscid:alerts")); return a;
}
async function lcDeletedDreamCheck() {
  const N = Looscid.lcNostr, recipient = lcDeletedRecipient();
  if (!recipient || !N.fetchRootDeletions || lcDeletedBusy || document.hidden || navigator.onLine === false) return 0;
  const subs = lcThreadSubs().filter(function (s) { return s.nid; }); if (!subs.length) return 0;
  lcDeletedBusy = true; let n = 0;
  try {
    for (let i = 0; i < subs.length; i += 100) {
      const got = await N.fetchRootDeletions(subs.slice(i, i + 100).map(function (s) { return s.nid; }));
      if (lcDeletedRecipient() !== recipient) break;
      const names = N.fetchNames ? await N.fetchNames((got || []).map(function (e) { return e.pk; })) : {};
      if (lcDeletedRecipient() !== recipient) break;
      for (const e of got || []) {
        const user = { id: e.pk, pk: e.pk, handle: e.npub, name: names[e.pk] || null };
        if (lcDeletedNotice(Object.assign({}, e, { recipient: recipient }), user)) n++;
      }
    }
  } catch (err) {} finally { lcDeletedBusy = false; }
  return n;
}
function lcDeletedSchedule() {
  clearTimeout(lcDeletedPause);
  lcDeletedPause = setTimeout(function () {
    const active = document.activeElement, live = document.getElementById("looscid-live");
    if (lcDeletedSpoke || document.hidden || !document.hasFocus() || navigator.onLine === false || Looscid.LC_CV_NOW || Looscid.LC_CV_REOPEN || document.querySelector('[role="dialog"]') || (active && active !== document.body) || !live || live.textContent.trim() || Looscid.LC_ANN_Q) return;
    const list = lcAlerts(), a = list.find(function (x) { return x.type === "deletedDream" && x.unread && !x.quietAnnounced && lcDeletedEligible(x, x.user || { id: x.pk, handle: x.npub }); });
    if (!a) return;
    a.quietAnnounced = true;
    try { localStorage.setItem(LC_ALERTS_KEY, JSON.stringify(list)); } catch (err) { return; }
    lcDeletedSpoke = true; announce(a.text);
  }, 8000);
}
// Only an observed interaction starts a pause, never an incoming alert.
["keydown", "pointerdown", "scroll", "wheel", "touchstart", "focusin"].forEach(function (type) { window.addEventListener(type, function () { lcDeletedSpoke = false; lcDeletedSchedule(); }, { passive: true }); });
window.addEventListener("online", function () { lcDeletedDreamCheck(); });

function lcThreadWatchSoon() { setTimeout(function () { if (!document.hidden) lcThreadCheck(); }, 1500); }
// Build 151 (#72/#73): one quiet check on start and every 2 minutes while Looscid is on screen: threads you follow,
// your Inbox on Nostr, and your private messages. Nothing runs without a Nostr key, and nothing moves focus.
function lcThreadWatch() {
  if (lcThreadTimer) return;
  const run = function () { if (document.hidden) return; lcThreadCheck(); lcDeletedDreamCheck(); lcInboxCheck(); lcPmCheck(); };
  setTimeout(run, 1500); lcThreadTimer = setInterval(run, 2 * 60000);
  // Oct 31 2026: the moment you unlock your key (or a signer connects), check messages and the Inbox right away instead
  // of at the next 2-minute check, so a chat that came in while it was locked shows up now.
  let lastMode = null;
  window.addEventListener("looscid-nostr", function () {
    const N = Looscid.lcNostr, m = N && N.pmMode ? N.pmMode() : null, ready = m === "key" || m === "signer";
    if (ready && lastMode !== m && lastMode !== null) setTimeout(function () { if (!document.hidden) { lcInboxCheck(); lcPmCheck(); } }, 300);
    lastMode = m;
  });
}
/* Build 151 (#73): the Inbox on Nostr. Replies, mentions, Likes, Redreams, Quotes and new Dreamors that tag you go
   through lcNotify, so Settings, Alerts (on/off, sound, who), blocks, muted words and quiet hours all apply. */
const LC_NOSTR_NAMES_KEY = "looscid_nostr_names";
function lcNostrNames() { try { const v = JSON.parse(localStorage.getItem(LC_NOSTR_NAMES_KEY) || "{}"); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
function lcNostrName(pk, npub) {
  const u = (typeof USERS !== "undefined" ? USERS : []).find(function (x) { return x && (x.pk === pk || (npub && x.npub === npub)); });
  if (u && u.name) return u.name;
  const n = lcNostrNames()[pk]; if (n) return n;
  let np = npub || ""; if (!np) { try { np = window.NostrTools ? window.NostrTools.nip19.npubEncode(pk) : ""; } catch (e) {} }
  return np ? "Nostr Dreamor " + np.slice(5, 11) : "A Nostr Dreamor";
}
// Round 6 fixes: a chat opened from a Dreamor's profile is titled with the name on that profile ("Nia Nostr"), not
// "Nostr Dreamor 0xlxvl", when no name for that key is known yet. Only the display name is kept (looscid_nostr_names).
function lcNostrNameRemember(pk, name) {
  const nm = String(name || "").trim(); if (!pk || !nm || nm === "Dreamor") return;
  const known = lcNostrNames(); if (known[pk]) return;
  known[pk] = nm.slice(0, 80); try { localStorage.setItem(LC_NOSTR_NAMES_KEY, JSON.stringify(known)); } catch (e) {}
}
async function lcNostrLearnNames(pks) {
  const N = Looscid.lcNostr; const known = lcNostrNames(); const want = (pks || []).filter(function (p, i, a) { return p && !known[p] && a.indexOf(p) === i; });
  if (!want.length || !N || !N.fetchNames) return;
  try { const got = await N.fetchNames(want); if (Object.keys(got).length) { localStorage.setItem(LC_NOSTR_NAMES_KEY, JSON.stringify(Object.assign(known, got))); window.dispatchEvent(new CustomEvent("looscid:pms")); } } catch (e) {}
}
let lcInboxBusy = false;
async function lcInboxCheck() {
  const N = Looscid.lcNostr; if (!N || !N.fetchInbox || !N.state || !N.state().pubkey || lcInboxBusy) return 0;
  lcInboxBusy = true; let n = 0;
  try {
    const sk = "looscid_inbox_since", seenK = "looscid_inbox_seen", now = Math.floor(Date.now() / 1000);
    const since = +(localStorage.getItem(sk) || 0) || now - 86400;
    const got = await N.fetchInbox(since);
    let seen = []; try { seen = JSON.parse(localStorage.getItem(seenK) || "[]"); } catch (e) {} if (!Array.isArray(seen)) seen = [];
    (got || []).sort(function (a, b) { return a.created - b.created; }).forEach(function (r) {
      if (!r || !r.id || seen.indexOf(r.id) >= 0) return; seen.push(r.id);
      const T = LC_ALERT_TYPES.find(function (x) { return x.id === r.type; }); if (!T) return;
      if (r.type === "reply" && r.ref && lcThreadSubs().some(function (s) { return s.nid === r.ref; })) { if (lcThreadAlert(lcThreadSubs().find(function (s) { return s.nid === r.ref; }).root, { id: r.pk, name: lcNostrName(r.pk, r.npub), handle: r.npub }, r.text, r.id)) n++; return; }
      if (lcNotify(r.type, T.one, { id: r.pk, name: lcNostrName(r.pk, r.npub), handle: r.npub || "" }, r.text, { pk: r.pk, ref: r.ref, nid: r.id })) n++;
    });
    try { localStorage.setItem(seenK, JSON.stringify(seen.slice(-1000))); localStorage.setItem(sk, String(now)); } catch (e) {}
    lcNostrLearnNames((got || []).map(function (r) { return r.pk; }));
  } catch (e) {}
  lcInboxBusy = false; return n;
}
/* Build 151 (#72): private messages (NIP-17), kept on this device as looscid_pms: { id, peer, me, text, created, read,
   state }. They are your data, like your Dreams, so they are not in the settings backup. A new message is said once
   through #looscid-live ("New message from Ava: ...") with the Alert sound; focus never moves. */
const LC_PMS_KEY = "looscid_pms";
function lcPms() { try { const v = JSON.parse(localStorage.getItem(LC_PMS_KEY) || "[]"); return Array.isArray(v) ? v.filter(function (m) { return m && m.peer && typeof m.text === "string"; }) : []; } catch (e) { return []; } }
function lcPmsSave(l) { l.sort(function (a, b) { return a.created - b.created; }); try { localStorage.setItem(LC_PMS_KEY, JSON.stringify(l.slice(-3000))); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:pms")); }
function lcPmBlocked(peer) { const np = (function () { try { return window.NostrTools ? window.NostrTools.nip19.npubEncode(peer) : ""; } catch (e) { return ""; } })(); return lcBlockedUser({ handle: np }) || lcBlocked("dreamers").indexOf(lcHandle(peer)) >= 0; }
/* Build 152 prep: "Who can message me" (Settings, Messages) applies to incoming NIP-17 messages. A conversation you
   started, or once wrote in, always shows. Anyone else must pass the setting (same audiences as Who can reply). Held
   messages stay on this device, unseen and unannounced, so changing the setting later shows them. */
// Round 7.26 (#155, Carter approved Oct 25 2026): Mute a chat (looscid_chat_muted, keys "pm:<peer>", on this device).
function lcChatMutedList() { try { const v = JSON.parse(localStorage.getItem("looscid_chat_muted") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function lcChatMuted(key) { return lcChatMutedList().indexOf(key) >= 0; }
function lcChatMuteToggle(key) { const l = lcChatMutedList(), on = l.indexOf(key) < 0; try { localStorage.setItem("looscid_chat_muted", JSON.stringify(on ? l.concat([key]) : l.filter(function (x) { return x !== key; }))); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:pms")); return on; }
Object.assign(Looscid, { lcChatMuted, lcChatMuteToggle });
// Round 7.19 (#149 Chats): a request you accept is allowed from then on (looscid_pm_accepted, on this device).
function lcPmAccepted() { try { const v = JSON.parse(localStorage.getItem("looscid_pm_accepted") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function lcPmAccept(peer) { const l = lcPmAccepted(); if (l.indexOf(peer) < 0) { l.push(peer); try { localStorage.setItem("looscid_pm_accepted", JSON.stringify(l)); } catch (e) {} } window.dispatchEvent(new CustomEvent("looscid:pms")); }
function lcPmAllowed(peer, all) {
  const who = (Looscid.A11Y_NOW || {}).whoMessage || "following";
  if (who === "everyone") return true;
  if (lcPmAccepted().indexOf(peer) >= 0) return true;
  if ((all || lcPms()).some(function (m) { return m.peer === peer && m.me; })) return true;
  const u = (typeof USERS !== "undefined" ? USERS : []).find(function (x) { return x && x.pk && x.pk === peer; });
  let np = ""; try { np = window.NostrTools ? window.NostrTools.nip19.npubEncode(peer) : ""; } catch (e) {}
  const user = u || { id: "nostr:" + peer, handle: np, followsYou: lcAlerts().some(function (a) { return a && a.type === "follow" && a.pk === peer; }) };
  return lcAudienceOk(who, user, "perm_whoMessage");
}
function lcPmHeld() { const all = lcPms(), peers = {}; all.forEach(function (m) { if (!m.me && !lcPmBlocked(m.peer) && !lcPmAllowed(m.peer, all)) peers[m.peer] = 1; }); return Object.keys(peers).length; }
function lcPmConvos() {
  const all = lcPms(), by = {}; all.forEach(function (m) { if (lcPmBlocked(m.peer) || !lcPmAllowed(m.peer, all)) return; const c = by[m.peer] || (by[m.peer] = { peer: m.peer, msgs: [], unread: 0 }); c.msgs.push(m); if (!m.me && !m.read) c.unread++; });
  return Object.keys(by).map(function (k) { const c = by[k]; c.last = c.msgs[c.msgs.length - 1]; c.time = c.last.created; c.name = lcNostrName(c.peer); return c; }).sort(function (a, b) { return b.time - a.time; });
}
function lcPmUnread() { return lcPmConvos().reduce(function (a, c) { return a + c.unread; }, 0); }
function lcPmMarkRead(peer) { let ch = false; const l = lcPms().map(function (m) { if ((peer == null || m.peer === peer) && !m.me && !m.read) { ch = true; return Object.assign({}, m, { read: true }); } return m; }); if (ch) lcPmsSave(l); return ch; }
let lcPmBusy = false;
async function lcPmCheck() {
  const N = Looscid.lcNostr; if (!N || !N.fetchPMs || !N.pmMode || lcPmBusy) return 0;
  const mode = N.pmMode(); if (mode !== "key" && mode !== "signer") return 0;
  lcPmBusy = true; let n = 0;
  try {
    const sk = "looscid_pm_since", now = Math.floor(Date.now() / 1000), since = +(localStorage.getItem(sk) || 0) || 0;
    const r = await N.fetchPMs(since);
    const have = lcPms(), ids = new Set(have.map(function (m) { return m.id; })), first = !since;
    const fresh = (r.list || []).filter(function (m) { return m.id && !ids.has(m.id); });
    if (fresh.length) {
      fresh.forEach(function (m) { m.read = m.me || first; });
      lcPmsSave(have.concat(fresh));
      // Round 7.26 (#155): a muted chat still gets its messages, unread, but is never said or sounded.
      const allNow = have.concat(fresh), inc = fresh.filter(function (m) { return !m.me && !first && !lcPmBlocked(m.peer) && lcPmAllowed(m.peer, allNow) && !lcChatMuted("pm:" + m.peer); }); n = inc.length;
      if (inc.length) {
        const m = inc[inc.length - 1], who = lcNostrName(m.peer);
        announce(inc.length === 1 ? "New message from " + who + ": " + m.text.slice(0, 140) : inc.length + " new messages. The last from " + who + ": " + m.text.slice(0, 140));
        if (!lcQuietNow()) Earcon.play("inboxMessage");
      }
    }
    try { localStorage.setItem(sk, String(now)); } catch (e) {}
    lcNostrLearnNames(fresh.map(function (m) { return m.peer; }));
  } catch (e) {}
  lcPmBusy = false; return n;
}
async function lcPmSend(peer, text) {
  const N = Looscid.lcNostr; peer = String(peer || "").toLowerCase(); text = String(text || "").trim();
  if (!text) return { err: "empty" };
  if (!N || !N.sendPM) return { err: "load" };
  const local = { id: "local-" + Date.now(), peer: peer, me: true, text: text, created: Date.now(), read: true, state: "sending" };
  lcPmsSave(lcPms().concat([local]));
  const r = await N.sendPM(peer, text);
  const ok = r && !r.err && r.ok && r.ok.length > 0;
  lcPmsSave(lcPms().map(function (m) { return m.id === local.id ? Object.assign({}, m, ok ? { id: r.id || m.id, state: "sent" } : { state: "failed" }) : m; }));
  return ok ? { ok: r.ok.length } : { err: (r && r.err) || "relays" };
}
// npub, nprofile or a 64-letter hex key, to a hex public key (or null).
// Round 5 fixes: the Nostr public key of a Dreamor, so their profile's Direct message can open a private message (NIP-17).
function lcDmPeerOf(u) {
  if (!u || typeof u !== "object") return null;
  const cands = [u.pubkey, u.pk, u.npub, String(u.id || "").replace(/^(npub|nostr):/, "")];
  for (let i = 0; i < cands.length; i++) { const p = cands[i] ? lcPmPeerFrom(cands[i]) : null; if (p) return p; }
  return null;
}
function lcPmPeerFrom(s) {
  s = String(s || "").trim().replace(/^nostr:/i, "").replace(/^@/, ""); if (/^[0-9a-f]{64}$/i.test(s)) return s.toLowerCase();
  try { const d = window.NostrTools && window.NostrTools.nip19.decode(s); if (d && d.type === "npub") return d.data; if (d && d.type === "nprofile") return d.data.pubkey; } catch (e) {}
  return null;
}
Object.assign(Looscid, { LC_PMS_KEY, lcPms, lcPmsSave, lcPmConvos, lcPmAllowed, lcPmAccept, lcPmAccepted, lcPmHeld, lcPmUnread, lcPmMarkRead, lcPmCheck, lcPmSend, lcPmPeerFrom, lcDmPeerOf, lcPmBlocked, lcInboxCheck, lcNostrName, lcNostrNameRemember, LC_INBOX_TABS });
Object.assign(Looscid, { LC_THREAD_SUBS_KEY, lcThreadSubs, lcThreadSubbed, lcThreadSub, lcThreadUnsub, lcThreadAlert, lcThreadCheck, lcThreadWatch, LC_SHOW_THREADS_KEY, lcShowThreadsOn, lcShowThreadsSet });
function lcAlertsMarkAll() { const l = lcAlerts().map(function (x) { return Object.assign({}, x, { unread: false }); }); lcAlertsSave(l); return l.length; }
function useAlerts() {
  const [l, setL] = useState(lcAlerts());
  useEffect(function () { const f = function () { setL(lcAlerts()); }; window.addEventListener("looscid:alerts", f); return function () { window.removeEventListener("looscid:alerts", f); }; }, []);
  return l;
}
// From Looscid: one alert when this device first runs a new version.
function lcVersionAlert() {
  try {
    const k = "looscid_seen_version", was = localStorage.getItem(k);
    if (was !== LOOSCID_VERSION) { localStorage.setItem(k, LOOSCID_VERSION); if (was) lcNotify("system", "Looscid updated to " + lcCodenamed(LOOSCID_CODENAME, LOOSCID_VERSION) + ". What's new is in About.", null, "", { page: "settings_about" }); }
  } catch (e) {}
}
// Security pass (Oct 2026): a Nostr key saved without a passcode (from before passcodes were the default) gets one gentle
// note in the Inbox, From Looscid, pointing to where it can be locked. Once per device; nothing is forced.
function lcKeyLockAlert() {
  try {
    const k = "looscid_nostr_lock_noted", plain = localStorage.getItem(LID_NOSTR_SK_KEY);
    if (localStorage.getItem(k) || !plain || !/^[0-9a-f]{64}$/i.test(plain) || localStorage.getItem("looscid_nostr_ncryptsec")) return;
    localStorage.setItem(k, "1");
    lcNotify("system", "Your Nostr key is saved without a passcode. Lock it with a passcode in Settings, LooscidID, Keys and IDs, so nothing else on this site can copy it.", null, "", { page: "nostr_key" });
  } catch (e) {}
}
Looscid.lcKeyLockAlert = lcKeyLockAlert;
const ALERTS_TAB_KEY = "looscid_alerts_tab";
Looscid.ALERTS_TAB_KEY = ALERTS_TAB_KEY;
// Round 7.17 (#149): which Inbox view shows, Alerts or Chats (saved on this device).
const INBOX_VIEW_KEY = "looscid_inbox_view";
Looscid.INBOX_VIEW_KEY = INBOX_VIEW_KEY;
function lcInboxView() { try { return localStorage.getItem(INBOX_VIEW_KEY) === "chats" ? "chats" : "alerts"; } catch (e) { return "alerts"; } }
function lcSetInboxView(v, quiet) {
  v = v === "chats" ? "chats" : "alerts";
  try { localStorage.setItem(INBOX_VIEW_KEY, v); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:inboxview", { detail: v }));
  if (!quiet) announce(v === "chats" ? "Showing Chats." : "Showing Alerts.");
}
Object.assign(Looscid, { lcInboxView, lcSetInboxView });
// Once per device: a saved Messages tab (from before Round 7.17) opens the Chats view.
try { if (localStorage.getItem("looscid_alerts_tab") === "messages") { localStorage.setItem("looscid_alerts_tab", "all"); localStorage.setItem(INBOX_VIEW_KEY, "chats"); } } catch (e) {}
function lcSetAlertsTab(v, quiet) {
  // Build 151 (#73): one Inbox tablist. The old "notifications" opens All; "messages" opens Messages.
  // Round 7.17 (#149): "messages" (or "chats") opens the Chats view; anything else is an Alerts filter.
  if (v === "messages" || v === "chats") { lcSetInboxView("chats", quiet); return; }
  v = v === "notifications" ? "all" : LC_INBOX_TABS.some(function (t) { return t.id === v; }) ? v : "all";
  try { localStorage.setItem(ALERTS_TAB_KEY, v); localStorage.setItem(INBOX_VIEW_KEY, "alerts"); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:inboxview", { detail: "alerts" }));
  window.dispatchEvent(new CustomEvent("looscid:alertstab", { detail: v }));
  if (!quiet) announce("Alerts: " + LC_INBOX_TABS.find(function (t) { return t.id === v; }).label + ".");
}
const SHOW_FRIENDS_KEY = "looscid_show_friends";
Looscid.SHOW_FRIENDS_KEY = SHOW_FRIENDS_KEY;
function lcSetShowFriends(v, quiet) {
  try { localStorage.setItem(SHOW_FRIENDS_KEY, v ? "1" : "0"); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:showfriends", { detail: !!v }));
  const say = v ? "Showing friends only." : "Showing everyone you follow.";
  if (!quiet) announce(say); return say;
}
// "feed following", "next feed", "switch to following", "show friends on" ...
function lcFeedIntent(raw) {
  const n = lcNorm(raw); let m;
  if (/\bfeed (switching|switcher|switch mode|mode|control)\b/.test(n)) return null; // a setting: lcA11yIntent
  if (/\b(sound|sounds|earcon|reset|calm feed)\b/.test(n)) return null; // round-4 settings like "feed switch sound on", "reset feeds"

  if (/^(next feed|feed next|next tab)$/.test(n)) return { step: 1 };
  if (/^(previous feed|prev feed|feed previous|feed prev|last feed|previous tab)$/.test(n)) return { step: -1 };
  if ((m = /^show (friends|mutuals)( only)?( (on|off))?$/.exec(n))) return { friends: m[4] !== "off" };
  if (/^(show everyone|show all following|show everyone i follow)$/.test(n)) return { friends: false };
  if ((m = /^(?:feed (friends|mutuals?|friend)|(friends|mutuals?|friend) feed|(?:open|show|go to|switch to)( the| my)? (friends|mutuals?)( feed| tab)?)$/.exec(n))) return { friends: true };
  if ((m = /^feed (.+)$/.exec(n))) { const f = lcFeedFind(m[1]); return f ? { feed: f.id, sub: f.sub } : { miss: m[1] }; }
  if ((m = /^(switch|change)( over)?( to)?( the| my)? (.+?)( feed| tab)?$/.exec(n))) { const f = lcFeedFind(m[5]); if (f) return { feed: f.id, sub: f.sub }; }
  if ((m = /^(go|take me|jump)( over)?( to)?( the| my)? (.+?) (feed|tab)$/.exec(n))) { const f = lcFeedFind(m[5]); if (f) return { feed: f.id, sub: f.sub }; }
  if ((m = /^(show me|open|show)( the| my)? (.+?) (feed|tab)$/.exec(n))) { const f = lcFeedFind(m[3]); if (f) return { feed: f.id, sub: f.sub }; }
  return null;
}
function lcApplyFeedIntent(it) {
  if (it.step) { const f = lcStepFeed(it.step, true); return "Feed: " + f.label + "."; }
  if (it.feed) { if (it.sub) lcSetFedSub(it.sub, true); lcSetFeed(it.feed, true); return "Feed: " + lcFeedLabel(it.feed) + (it.sub ? ", " + LC_FED_SUBS.find(function (x) { return x.id === it.sub; }).label : "") + "."; }
  if (it.friends !== undefined) { if (Looscid.LC_FEED !== "following") lcSetFeed("following", true); return lcSetShowFriends(it.friends, true); }
  return null;
}
/* --- The one command engine ---------------------------------------------- */
const LC_PLACES = {
  feed: { label: "Feed", root: "feed" },
  alerts: { label: "Inbox, Alerts", root: "alerts", alertsTab: "all" }, // Round 7.17 (#149): Inbox has Alerts and Chats
  inbox: { label: "Inbox", root: "alerts" },
  notifications: { label: "Inbox, Alerts", root: "alerts", alertsTab: "all" },
  messages: { label: "Inbox, Chats", root: "alerts", alertsTab: "chats" },
  circles: { label: "Circles", root: "circles" },
  discover: { label: "Discover", root: "discover" },
  settings: { label: "Settings", page: "settings" },
  accessibility: { label: "Accessibility settings", page: "settings_accessibility" },
  screenreader: { label: "Sense settings", page: "settings_a11y_sr" },
  braille: { label: "Sense settings, Braille", page: "settings_a11y_sr", srTab: "braille" },
  vision: { label: "Vision settings", page: "settings_a11y_vision" },
  hearing: { label: "Hearing settings", page: "settings_a11y_hearing" },
  motion: { label: "Motion settings", page: "settings_a11y_motion" },
  motor: { label: "Motor settings", page: "settings_a11y_motor" },
  terminalsettings: { label: "Commandbar settings", page: "settings_a11y_terminal" },
  nexosapps: { label: "Apps", page: "nexos_apps" },
  credits: { label: "Credits and open source", page: "credits" },
  appsettings: { label: "App settings", page: "settings_apps" },
  comingsoon: { label: "Labs, Coming soon", page: "settings_labs" },
  customizability: { label: "Customization settings", page: "settings_customizability" },
  account: { label: "LooscidID", page: "settings_account" },
  privacy: { label: "Privacy & Security", page: "settings_privacy" },
  rem: { label: "Rem settings", page: "settings_rem" }, // Nov 8 2026: Rem's own screen, in LooscidID
  bridges: { label: "Bridges", page: "settings_account", data: { tab: "connectionbase" } }, // Nov 8 2026: it was Connectionbase
  profile: { label: "your profile", page: "profile" },
  terminal: { label: "Commandbar", page: "terminal" },
  about: { label: "About Looscid", page: "settings_about" },
  labs: { label: "Labs", page: "settings_labs" },
  music: { label: "Music", page: "music" },
  audio: { label: "Earcons settings", page: "settings_audio" },
  verbosity: { label: "Verbosity settings", page: "settings_a11y_sr", srTab: "verbosity" },
  pitchcues: { label: "Pitch cues", page: "settings_a11y_sr", srTab: "speech" }, // build 150 (#56): Pitch cues live on the Speech tab
  keyboard: { label: "Keyboard settings", page: "settings_keyboard" },
  // Round 7.37 (#176): the new Settings pages.
  general: { label: "General settings", page: "settings_general" },
  updates: { label: "Updates", page: "settings_updates" },
  customization: { label: "Customization settings", page: "settings_customizability" },
  settingsorder: { label: "Settings Order", page: "settings_cz_order" },
  chatsettings: { label: "Who can message me, in Privacy & Security", page: "settings_messages" }, // Nov 9 2026: opens Privacy & Security on it, under Chats
  // Nov 9 2026 (Carter, 9:36 PM): Privacy & Security's pages, each one command away.
  permissions: { label: "Permissions, in Privacy & Security", page: "settings_privacy", privSec: "perm" },
  profileprivacy: { label: "What's on my profile, in Privacy & Security", page: "settings_privacy", privSec: "pprofile" },
  cherryprivacy: { label: "What Noctis can see, in Privacy & Security", page: "settings_privacy", privSec: "pcherry" },
  blockedmuted: { label: "Blocked and muted, in Privacy & Security", page: "settings_privacy", privSec: "blocked" },
  tabs: { label: "Tabs settings", page: "settings_tabs" }, // Nov 9 2026: the tab bar and profile tabs, one screen
  tabbar: { label: "Tab bar settings", page: "settings_tabbar" }, // build 151 (#75)
  profiletabs: { label: "Profile tabs settings", page: "settings_profiletabs" }, // build 152 prep (#98)
  backup: { label: "Your data", page: "settings_backup" },
  alertsettings: { label: "Alerts settings", page: "settings_notifications" },
  alertsounds: { label: "Alert sounds, in Earcons", page: "settings_audio_alerts" }, // Nov 9 2026: the same switches are in Alerts too
  inboxfilters: { label: "Inbox filters order, in Alerts", page: "settings_alert_filters" }, // Nov 9 2026: its own page now
  intelligence: { label: "Noctis settings", page: "settings_intelligence" },
  cherrysettings: { label: "Noctis settings, Noctis", page: "settings_ai_cherry" },
  keys: { label: "LooscidID, Keys and IDs", page: "settings_account", data: { tab: "keys" } },
  // Round 6.5.3: the Cherry page from Commandbar. cmd tells the page what to do; ownFocus: the page puts focus where the command points.
  cherry: { label: "Noctis", page: "cherry" },
  cherrynew: { label: "Noctis with a new chat", page: "cherry", data: { cmd: "new" }, ownFocus: true },
  cherrypinned: { label: "Noctis, Your History, Pinned", page: "cherry", data: { cmd: "pinned" }, ownFocus: true },
  cherryhistory: { label: "Noctis, Your History, All", page: "cherry", data: { cmd: "all" }, ownFocus: true },
  // Round 6.5.3: every Commandbar command on one page, each a button that runs it.
  commands: { label: "Commands", page: "commands" },
  // Command audit (Dec 23 2026): every More item is reachable by command too.
  lists: { label: "Lists", page: "lists" },
  liked: { label: "Liked", page: "liked" },
  discover: { label: "Discover", root: "discover" },
  reportcenter: { label: "Reports", page: "report_center" },
  reportproblem: { label: "Report a problem", page: "helpcenter", data: { art: "report-a-problem" } },
  helpcenter: { label: "Help Center", page: "helpcenter" }, // Round 6.6
  legal: { label: "Legal", page: "legal" }, // Round 6.6
};
Looscid.LC_PLACES = LC_PLACES;
// NexOS features: the same labels and descriptions on the More screen and in the main menu.
Looscid.LC_OPEN_CMD = null; // set by App: opens Commandbar
// Commandbar is off until turned on in Labs. Stored on this device only.
Looscid.lcCmdOn = function () { try { return localStorage.getItem("looscid-labs-cmdbar") === "1"; } catch (e) { return false; } };
// Round 6: one "Apps" group (More screen and main menu): each app opens inside Looscid, plus Commandbar and Music.
function lcAppItems() {
  return LC_NEXOS_APPS.map(function (x) { return { id: x.id, l: x.name, sub: x.sub, go: function (nav) { Looscid.LC_NEXOS_OPEN = x; nav("nexos_app", x); } }; }).concat([
    { id: "commandbar", l: "Commandbar", sub: "Run commands and see their output. Ctrl+K or Cmd+K opens it anywhere", go: function (nav) { nav("terminal"); } },
    { id: "music", l: "Music", sub: "The Looscid beats", go: function (nav) { nav("music"); } },
    { id: "appsettings", l: "App settings", sub: "Settings, Apps", go: function (nav) { nav("settings_apps"); } },
  ]);
}
const LC_EXACT = { "open commandbar": "terminal", "commandbar": "terminal", "open command bar": "terminal", "open commandbar full screen": "terminal", "open apps": "nexosapps", "apps": "nexosapps", "open app settings": "appsettings", "app settings": "appsettings", "open apps settings": "appsettings", "open feed": "feed", "open alerts": "alerts", "open notifications": "notifications", "open messages": "messages", "open circles": "circles", "open settings": "settings", "open accessibility": "accessibility", "open customizability": "customizability", "open terminal": "terminal", "open music": "music", "open about": "about", "open account": "account", "open labs": "labs", "open looscid labs": "labs", "open looscidid": "account", "open looscid id": "account", "open audio": "audio", "open sounds": "audio", "open verbosity": "verbosity", "open pitch cues": "pitchcues", "open keyboard shortcuts": "keyboard", "open shortcuts": "keyboard", "open settings backup": "backup", "open backup": "backup",
  // Round 7.37 (#176): the new Settings names; the old words above stay as aliases.
  "open general": "general", "open general settings": "general", "open updates": "updates", "open software update": "updates", "check updates settings": "updates",
  "open customization": "customization", "open customization settings": "customization", "open settings order": "settingsorder", "settings order": "settingsorder",
  "open chats settings": "chatsettings", "open chat settings": "chatsettings", "open keyboard": "keyboard", "open earcons": "audio", "open privacy": "privacy", "open who can message me": "chatsettings", "open rem": "rem", "open bridges": "bridges", "open connectionbase": "bridges", "open download and back up": "backup", "open rem settings": "rem", "open server": "rem", "open looscid server": "rem", "open permissions": "permissions", "open what cherry can see": "cherryprivacy", "open cherry privacy": "cherryprivacy", "open whats on my profile": "profileprivacy", "open what's on my profile": "profileprivacy", "open profile privacy": "profileprivacy", "open blocked and muted": "blockedmuted", "open quiet hours": "alertsettings", "open alert sounds": "alertsounds", "open alerts sounds": "alertsounds", "open inbox filters": "inboxfilters", "open inbox filters order": "inboxfilters", "open alerts filters": "inboxfilters", "open alerts settings": "alertsettings", "import settings": "backup",
  "open braille": "braille", "open braille settings": "braille", "open screen reader": "screenreader", "open screen reader settings": "screenreader", "open screen reader and braille": "screenreader", "open sense": "screenreader", "sense": "screenreader", "sense settings": "screenreader",
  "open credits": "credits", "credits": "credits", "open source": "credits", "licenses": "credits",
  "open vision": "vision", "open hearing": "hearing", "open motion": "motion", "open motion and seizure": "motion", "open motor": "motor", "open motor and switch": "motor", "open terminal settings": "terminalsettings",
  "open nexos apps": "nexosapps", "nexos apps": "nexosapps", "apps": "nexosapps", "open apps": "nexosapps", "coming soon": "comingsoon", "open coming soon": "comingsoon",
  "open intelligence": "intelligence", "open cherry settings": "cherrysettings", "open keys": "keys", "open keys and ids": "keys",
  // Round 6.5.3: Cherry. Typed with or without the colon ("Cherry: Pinned chats" is "cherry pinned chats").
  "open cherry": "cherry", "cherry": "cherry", "go to cherry": "cherry", "ask cherry": "cherry", "open cherry page": "cherry",
  "new cherry chat": "cherrynew", "cherry new chat": "cherrynew", "new chat with cherry": "cherrynew", "new chat cherry": "cherrynew", "start a cherry chat": "cherrynew", "start a new cherry chat": "cherrynew", "open new cherry chat": "cherrynew",
  "cherry pinned chats": "cherrypinned", "cherry pinned": "cherrypinned", "open cherry pinned": "cherrypinned", "open cherry pinned chats": "cherrypinned", "pinned cherry chats": "cherrypinned", "cherry pins": "cherrypinned",
  "cherry history": "cherryhistory", "open cherry history": "cherryhistory", "cherry chat history": "cherryhistory", "cherry all chats": "cherryhistory", "cherry chats": "cherryhistory", "cherry your history": "cherryhistory", "cherry all": "cherryhistory",
  "pinned chats": "cherrypinned", "pinned cherry": "cherrypinned",
  "about looscid": "about", "open about looscid": "about", "aboutlooscid": "about", // Round 6.6
  "commands": "commands", "open commands": "commands", "commands page": "commands", "open commands page": "commands", "all commands": "commands", "command list": "commands", "open command list": "commands", "list commands": "commands", "help page": "commands", "open help": "commands",
  // Command audit (Dec 23 2026): More items reachable by phrase.
  "open profile": "profile", "view your profile": "profile", "my profile": "profile",
  "open liked": "liked", "liked": "liked",
  "open lists": "lists", "lists": "lists",
  "open discover": "discover", "discover": "discover",
  "open inbox": "inbox", "inbox": "inbox", "open chats": "messages", "chats": "messages",
  "open help center": "helpcenter", "help center": "helpcenter",
  "open report center": "reportcenter", "report center": "reportcenter",
  "open report a problem": "reportproblem", "report a problem": "reportproblem",
  "open legal": "legal", "legal": "legal" };
// Round 6.5.3: spaces are optional, terminal style: "opencherry", "cherrychats", "pinnedchats", "openfeed".
const LC_EXACT_SQ = {};
Object.keys(LC_EXACT).forEach(function (k) { const q = k.replace(/ /g, ""); if (!(q in LC_EXACT_SQ)) LC_EXACT_SQ[q] = LC_EXACT[k]; });
Looscid.LC_EXACT_SQ = LC_EXACT_SQ;
Looscid.LC_EXACT = LC_EXACT;
const LC_PLACE_WORDS = [
  ["braille", ["braille", "braille settings", "button style", "button labels", "button labeling", "braille labels", "custom label"]],
  ["verbosity", ["verbosity", "verbosity settings", "pitch cues", "pitch cue settings"]],
  ["screenreader", ["screen reader", "screen reader settings", "voiceover", "speech settings"]],
  ["vision", ["vision", "text size", "contrast", "high contrast", "bold text"]],
  ["hearing", ["hearing", "captions", "visual cue"]],
  ["motion", ["motion", "seizure", "calm mode", "reduce motion", "flash safety"]],
  ["motor", ["motor", "switch access", "larger buttons", "focus outline"]],
  ["terminalsettings", ["terminal settings", "terminal output"]],
  ["nexosapps", ["looscid os apps", "looscid os", "nexos apps", "nexos", "apps", "looscid app store", "app store", "nexos app store", "insomnia", "insomnia os", "memeprojects", "meme projects", "easyconvert"]],
  ["comingsoon", ["coming soon", "planned", "roadmap"]],
  ["accessibility", ["accessibility", "a11y", "voiceover", "screen reader", "braille", "contrast", "captions", "text size", "calm mode", "reduce motion", "speech"]],
  ["audio", ["sounds", "audio", "earcons", "sound pack", "haptics", "keyboard clicks"]],
  ["keyboard", ["keyboard", "shortcuts", "keyboard shortcuts"]],
  ["backup", ["backup", "export settings", "import settings"]],
  ["privacy", ["privacy", "privacy and security", "privacy & security", "security", "blocked", "permissions", "muted words", "content warnings"]],
  ["rem", ["rem", "rem settings", "server", "looscid server", "put my dreams on rem", "download my dreams", "delete my rem data"]],
  ["customizability", ["customizability", "customize", "customise", "theme", "themes"]],
  ["account", ["account", "looscidid", "looscid id", "login"]],
  ["alerts", ["alerts", "alert"]],
  ["inbox", ["inbox"]],
  ["notifications", ["notifications", "notification"]],
  ["messages", ["chats", "messages", "message", "dms"]],
  ["circles", ["circles", "circle", "groups", "group", "communities", "community"]],
  ["feed", ["feed", "home", "timeline"]],
  ["discover", ["discover", "explore", "trending"]],
  ["terminal", ["terminal", "command line", "shell", "console"]],
  ["music", ["music", "beats", "songs"]],
  ["labs", ["labs", "looscid labs", "early access"]],
  ["profile", ["profile", "my profile"]],
  ["settings", ["settings", "setting", "preferences", "options"]],
  // Round 6.5.3: Cherry. The longest match wins, so "cherry settings" still goes to Settings and "cherry pinned" to Pinned.
  ["cherrysettings", ["cherry settings", "cherry model"]],
  ["cherrypinned", ["cherry pinned", "pinned chats", "pinned chat", "cherry pins"]],
  ["cherryhistory", ["cherry history", "cherry chats", "chat history", "your history", "cherry all chats"]],
  ["cherrynew", ["new cherry chat", "cherry new chat", "new chat with cherry"]],
  ["cherry", ["cherry"]],
  ["commands", ["commands", "command list", "all commands", "list of commands"]],
];
Looscid.LC_PLACE_WORDS = LC_PLACE_WORDS;
const LC_COMMANDS = [
  ["open feed", "your Home feed"], ["open inbox", "Inbox"], ["open alerts", "Inbox, Alerts"], ["open chats", "Inbox, Chats"], ["open circles", "your Circles"],
  ["open settings", "Settings"], ["open accessibility", "Settings, Accessibility"], ["open terminal", "Commandbar"], ["open music", "Music"],
  ["help", "this list"], ["status", "what is on, and what is saved on this device"],
  ["open braille", "Settings, Accessibility, Sense, Braille"], ["find setting and a word", "jump to a setting, like find setting label or find setting braille"],
  ["braille style", "the button style on braille: braille style iphone, braille style android, braille style and a custom name; new braille style, rename braille style old to new, delete braille style, edit braille style, past names, use past name, remove past name, undo"],
  ["apps", "Looscid's apps, like open insomnia; boot shows the boot text"], ["coming soon", "what is planned, in Looscid Labs"],
  ["sound", "earcons: sound on, sound off, sound test, or sound and a volume from 0 to 100"],
  ["feed and a name", "switch feeds, like feed following; next feed and previous feed too"], ["feed switching", "how you change feeds: feed switching tabs or feed switching button"], ["show friends on", "in Following, only show mutuals; show friends off shows everyone"],
  ["history", "your last commands"], ["clear", "clear the output"],
  ["liked", "Liked, everything you liked, a tab on your profile"], ["like search", "like the search you're on in Discover, or like search and the words; its Alerts switch is in Liked, Searches"],
  ["output collapse", "fold Commandbar output"], ["output expand", "unfold Commandbar output"],
  ["music", "the beat styles; music and a style plays one, like music hyperpop; music pause, music stop. beat works too"],
  ["set", "change an accessibility setting, like set calm on, set sounds off, set volume 50, braille output on, braille short labels off or pitch cues off"],
  ["about", "About Looscid: version, what's new and system info"], ["version", "the Looscid version"],
  ["settings", "read out every setting"], ["open sounds", "Settings, Earcons (open earcons works too)"], ["open insomnia", "an app, inside Looscid: insomnia, memes, easyconvert, desktop or kernel"], ["open verbosity", "Verbosity and pitch cues"], ["open keyboard shortcuts", "Settings, General, Keyboard"], ["open privacy", "Settings, Privacy & Security, with Permissions (open security works too)"],
  ["verbosity", "verbosity low, medium or high"], ["read order", "read order name first or text first"], ["announce new dreams", "off, count or read"],
  ["speak timestamps", "off, short or full"], ["speak emoji", "name, skip or word"], ["hashtags", "hashtags read or skip"], ["typing echo", "characters, words, both or off"], ["read aloud rate", "read aloud rate and a number from 50 to 200; read aloud pitch 50 to 150; voice and a name"],
  ["braille emoji", "braille emoji name or strip; braille timestamps on or off; braille prefix on or off"],
  ["soundpack", "soundpack looscid, nexos, insomnia, synth, soft blips, soundvault or custom (sound pack works too)"], ["send sound", "send sound, like sound, new dream sound, error sound, alert sound or feed switch sound, on or off"], ["earcon on swipe", "earcon on swipe on or off"], ["ducking", "ducking on or off; haptics on or off"],
  // Round 10 fixes: the example times follow Settings, Time format (22:00 and 07:00 in 24-hour).
  Object.defineProperty(["quiet hours"], 1, { enumerable: true, get: function () { return lcHour24() ? "quiet hours on or off; quiet from 22:00; quiet until 07:00" : "quiet hours on or off; quiet from 10 pm; quiet until 7 am"; } }), ["calm feed", "calm feed on or off, hides like and Redream counts"],
  ["mute word", "mute word and a word; unmute word and a word"], ["add content warning", "add content warning and a topic; remove content warning and a topic"],
  ["auto play media", "always, wifi only or never"], ["alt text reminder", "on or off"], ["undo send", "off, 5 or 10 seconds"], ["draft autosave", "on or off"], ["reading mode", "reading mode on or off"],
  ["who can reply", "everyone, people I follow, friends or nobody; also who can mention me, who can message me, who can redream, who can quote, who can tag me, who can follow me, who can see my dreams"],
  ["reset", "reset and a section, like reset audio, reset speech or reset permissions"], ["export settings", "download all settings as one file"], ["import settings", "open Settings backup to import a file"],
  ["shortcuts", "your own keyboard shortcuts"], ["read this dream", "read the Dream you're on aloud"],
  ["open cherry", "Cherry, your on-device assistant"], ["new cherry chat", "open Noctis with a new chat, focus in the message box"],
  ["cherry pinned chats", "Noctis, Your History, the Pinned tab"], ["cherry history", "Noctis, Your History, the All tab with every chat"],
  ["commands", "the Commands page: every command, each one a button that runs it"],
  ["open profile", "your profile, view your profile"], ["liked", "Liked, everything you liked"], ["open lists", "Lists, your lists"],
  ["open discover", "Discover"], ["open inbox", "Inbox, Alerts and Chats"], ["open chats", "Inbox, Chats"],
  ["help center", "the Help Center"], ["report a problem", "report a bug or an idea"], ["report center", "your reports and their status"],
  ["create", "the Create options"], ["new dream", "the Dream composer, empty"], ["legal", "Legal"],
];
Looscid.LC_COMMANDS = LC_COMMANDS;
function lcNorm(s) { return String(s || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim(); }
function lcClosestPlace(n) {
  const t = " " + n + " "; let best = null, score = 0;
  LC_PLACE_WORDS.forEach(function (pw) { let s = 0; pw[1].forEach(function (w) { if (t.indexOf(" " + w + " ") >= 0) s += w.length; }); if (s > score) { score = s; best = pw[0]; } });
  return best;
}
const LC_HISTORY_KEY = "looscid_cmd_history";
Looscid.LC_HISTORY_KEY = LC_HISTORY_KEY;
function lcHistory() { try { const h = JSON.parse(localStorage.getItem(LC_HISTORY_KEY) || "[]"); return Array.isArray(h) ? h : []; } catch (e) { return []; } }
function lcPushHistory(cmd) { try { const h = lcHistory().filter(function (x) { return x !== cmd; }); h.push(cmd); localStorage.setItem(LC_HISTORY_KEY, JSON.stringify(h.slice(-50))); } catch (e) {} }
const LC_BOOT = Date.now();
Looscid.LC_BOOT = LC_BOOT;
function lcSpoken(ms) { const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60; return m ? fmt(m) + (m === 1 ? " minute" : " minutes") : fmt(s) + (s === 1 ? " second" : " seconds"); }
// lcRun(raw, api) -> { lines:[{text,kind}], say, earcon, go, cherry, clear, output }
// api: { cherryCtx, setA11y(patch), profile }
// Round-5 commands, shared by Commandbar and Cherry: braille styles,
// Find a setting, the NexOS boot text and NexOS apps.
function lcExtraIntent(raw) {
  const n = lcNorm(raw); let m;
  const br = lcBrIntent(raw); if (br) return br;
  if ((m = /^(?:find|search)(?: a| the)? settings? (?:for )?(.+)$|^(?:where is|where's) the (.+?) setting$/.exec(n))) {
    const q = m[1] || m[2], r = lcFindSettings(q);
    if (!r.length) return { err: "No settings match \u201c" + q + "\u201d." };
    return { say: fmt(r.length) + (r.length === 1 ? " setting" : " settings") + " found. Opened " + r[0].l + ", in " + r[0].where + "." + (r.length > 1 ? " Also: " + r.slice(1, 5).map(function (x) { return x.l; }).join(", ") + "." : ""), fn: function () { if (Looscid.LC_NAV) lcGoSetting(r[0], Looscid.LC_NAV); } };
  }
  // Round 7.38: logout (and the two-word, sign-out and log-off forms) asks first, then runs the same Logout as Settings and your profile's More.
  if (/^(?:logout|log out|logoff|log off|sign out|signout|logout of looscid|log out of looscid|sign out of looscid)$/.test(n)) return { say: "Logout asks first.", fn: function () { setTimeout(function () { lcOpenLogout(); }, 150); } };
  if (/^(boot|looscid os boot|looscid boot|nexos boot|show boot text|boot text|reboot)$/.test(n)) return { say: "Showing the Looscid OS boot text.", fn: function () { if (Looscid.LC_BOOT_SET) Looscid.LC_BOOT_SET(true); } };
  if ((m = /^(?:open|launch|start|run|boot) (looscid os|looscid os desktop|the looscid os desktop|looscid terminal|the looscid terminal|looscid os kernel|nexos web|nexos desktop|the nexos desktop|desktop|insomnia os|insomnia|meme projects|memes|memeprojects|easyconvert|easy convert|real kernel|the real kernel|nexos kernel|kernel|nexos)$/.exec(n))) {
    const id = /insomnia/.test(m[1]) ? "insomnia" : /meme/.test(m[1]) ? "memes" : /^easy/.test(m[1]) ? "easyconvert" : /kernel/.test(m[1]) || (m[0].indexOf("boot ") === 0 && m[1] === "nexos") ? "real" : "web", app = LC_NEXOS_APPS.find(function (x) { return x.id === id; });
    return { say: "Opened " + app.name + ".", fn: function () { Looscid.LC_NEXOS_OPEN = app; if (Looscid.LC_NAV) Looscid.LC_NAV("nexos_app", app); } };
  }
  // Round 6.6: projects, open <project> and lyrics <song> (js/projects.js). Last, so older words keep their meaning.
  if (Looscid.lcLikedIntent) { const lk = Looscid.lcLikedIntent(raw); if (lk) return lk; } // build 148: liked, like search
  if (Looscid.lcProjectIntent) { const pj = Looscid.lcProjectIntent(raw); if (pj) return pj; }
  return null;
}
Looscid.LC_NAV = null; // set by App: navigate
/* Round 6.5.3: places by name, the same way everywhere: exact words, then without spaces, then the closest match.
   Returns { id, exact } or null. */
function lcResolvePlace(q) {
  const n = lcNorm(q); if (!n) return null;
  const sq = n.replace(/ /g, "");
  const hit = LC_EXACT[n] || LC_EXACT["open " + n] || LC_EXACT_SQ[sq] || LC_EXACT_SQ["open" + sq];
  if (hit) return { id: hit, exact: true };
  const p = lcClosestPlace(n);
  return p ? { id: p, exact: false } : null;
}
/* Round 6.5.3: path style, "<scope> > <target>". "fil > Cherry pinned" (fil, filter or nothing before the >)
   finds the target; "Cherry > Pinned" reads as "Noctis Pinned". Returns { id, prefix }, { err } or null. */
function lcPathIntent(raw) {
  const t = String(raw || "");
  if (t.indexOf(">") < 0) return null;
  const parts = t.split(">").map(function (x) { return lcNorm(x); });
  const scoped = /^(fil|filt|filter|path|go|open)?$/.test(parts[0]);
  const q = (scoped ? parts.slice(1) : parts).filter(Boolean).join(" ");
  if (!q) return scoped ? { err: "Type what to open after the >, like fil > Cherry pinned." } : null;
  const r = lcResolvePlace(q);
  if (r) return { id: r.id, prefix: r.exact ? "" : "Closest match: " + LC_PLACES[r.id].label + ". " };
  return scoped ? { err: "Nothing matches \u201c" + q + "\u201d. Type commands to see every command." } : null;
}
/* Round 6.6: which command ran, and its area (the Commands page groups), for Command sounds. */
function lcCmdSoundSpec(text, r) {
  const n = lcNorm(text || "");
  if (r && r.go) return { id: "go:" + r.go, area: /^cherry/.test(r.go) ? "Cherry" : /^(commands|terminal)$/.test(r.go) ? "Commandbar" : "Go to a place" };
  const c = LC_COMMANDS.map(function (x) { return x[0]; }).filter(function (k) { return n === k || n.indexOf(k + " ") === 0; }).sort(function (a, b) { return b.length - a.length; })[0];
  const id = c || n.split(" ")[0] || "command";
  const g = (Looscid.LC_CMD_GROUPS || []).find(function (x) { return x[1].indexOf(id) >= 0; });
  const proj = !g && Looscid.lcProjectIntent && Looscid.lcProjectIntent(n);
  return { id: proj ? "project:" + n : id, area: g ? g[0] : proj ? "Projects" : "More commands" };
}
Looscid.lcCmdSoundSpec = lcCmdSoundSpec;
function lcRun(raw, api) {
  const text = String(raw || "").trim();
  const out = { lines: [], earcon: "run" };
  const L = function (t, kind) { out.lines.push({ text: t, kind: kind || "" }); };
  const err = function (t) { L(t, "err"); out.earcon = "error"; return out; };
  if (!text) return err("Type a command or a question. Type help for the list.");
  const n = text === "?" ? "help" : lcNorm(text);
  // Noctis is the new name of Cherry. Typed Noctis runs the same command as Cherry, and the Cherry words keep working.
  if (/\bnoctis\b/i.test(text) && !/\bcherry\b/i.test(text)) { const r0 = lcRun(text.replace(/\bnoctis\b/i, "cherry"), api); if (/^(open |go to |launch |ask )?noctis$/i.test(text)) r0.say = "Launching Noctis."; return r0; }
  if (n === "cherry") { const r0 = lcRun("open cherry", api); r0.say = "Cherry is now Noctis. Launching Noctis."; return r0; }
  const w = n.split(" ")[0], arg = n.split(" ").slice(1).join(" ");
  const a = Looscid.A11Y_NOW;
  const goTo = function (id, prefix) {
    // Round 6.5.3: the Cherry commands. Cherry off: open Intelligence, Cherry, where it is turned on, and say so.
    if (LC_PLACES[id].page === "cherry") {
      if (!lcAiOn()) { out.go = "cherrysettings"; L((prefix || "") + "Noctis is off. Opened Noctis settings, where you can turn it on.", "ok"); out.earcon = null; return out; }
      const cmd = LC_PLACES[id].data && LC_PLACES[id].data.cmd;
      if (cmd === "pinned" || cmd === "all") {
        const cs = Looscid.lcCherryChats ? Looscid.lcCherryChats() : [], k = cmd === "pinned" ? cs.filter(function (c) { return c.pinned; }).length : cs.length;
        out.go = id; L((prefix || "") + "Opened " + LC_PLACES[id].label + ", " + k + (cmd === "pinned" ? (k === 1 ? " pinned chat." : " pinned chats.") : (k === 1 ? " chat." : " chats.")), "ok"); out.earcon = null; return out;
      }
    }
    out.go = id; L((prefix || "") + "Opened " + LC_PLACES[id].label + ".", "ok"); out.earcon = null; return out;
  };

  // Round 6.6 (2three1y): help is the top commands; an area and help (cherry help, cherryhelp) reads that area; help list
  // reads every command; help center opens the Help Center; new dream opens the composer (js/helpcenter.js).
  // Round 7.41 easter egg (Carter: side project vibe): checked first, so nothing else grabs it. Said once, like every result.
  if (n === "sudo make me a sandwich" || n === "make me a sandwich") {
    Looscid.LC_EGG_SANDWICH = (Looscid.LC_EGG_SANDWICH || 0) + 1;
    L(n.indexOf("sudo") === 0 ? "Okay. You're a sandwich now. I don't make the rules, sudo does." : "What? Make it yourself. (Psst, try sudo.)", "ok");
    return out;
  }
  const hlp = Looscid.lcHelpIntent ? Looscid.lcHelpIntent(n) : null;
  if (hlp) {
    if (hlp.place) return goTo(hlp.place);
    if (hlp.fn) { setTimeout(hlp.fn, 0); out.leave = true; L(hlp.say, "ok"); out.earcon = null; return out; }
    if (hlp.full) {
      L("Commands:", "hi"); LC_COMMANDS.forEach(function (c) { L(c[0] + ": " + c[1]); });
      L("Anything else goes to Noctis, the Looscid assistant. Ctrl+K or Cmd+K opens Commandbar anywhere. Type commands for the Commands page, where every command is a button.", "info");
      out.say = "Commands: " + LC_COMMANDS.map(function (c) { return c[0]; }).join(", ") + ". Anything else goes to Noctis. Type commands for the Commands page.";
      out.earcon = "help"; return out;
    }
    hlp.lines.forEach(function (l) { L(l[0], l[1]); }); out.say = hlp.say; out.earcon = "help"; return out;
  }
  if (LC_EXACT[n]) return goTo(LC_EXACT[n]);
  // Round 6.5.3: path style (fil > Cherry pinned), and spaces optional (opencherry, pinnedchats).
  const pth = lcPathIntent(text);
  if (pth) { if (pth.err) return err(pth.err); return goTo(pth.id, pth.prefix); }
  if (n.indexOf(" ") < 0 && LC_EXACT_SQ[n]) return goTo(LC_EXACT_SQ[n]);
  switch (n) {
    case "help":
      L("Commands:", "hi"); LC_COMMANDS.forEach(function (c) { L(c[0] + ": " + c[1]); });
      L("Anything else goes to Noctis, the Looscid assistant. Ctrl+K or Cmd+K opens Commandbar anywhere. Type commands for the Commands page, where every command is a button.", "info");
      out.say = "Commands: " + LC_COMMANDS.map(function (c) { return c[0]; }).join(", ") + ". Anything else goes to Noctis. Type commands for the Commands page.";
      out.earcon = "help"; return out;
    case "terminal": return goTo("terminal");
    case "status": case "health": {
      const p = api.profile || {};
      L((navigator.onLine === false ? "Offline" : "Online") + ". Looscid " + LOOSCID_VERSION + " is local-first, so your data stays on this device." + (Looscid.lcNostr && Looscid.lcNostr.state().canDream ? " Your Dreams with Audience Everyone also go to your Nostr relays." : ""), "ok");
      L("LooscidID: " + (p.displayName || "Dreamor") + (p.handle ? " (" + p.handle + ")" : "") + ", saved on this device.");
      L("Earcons: " + (a.visualCue ? "replaced by the visual cue" : a.earcons ? "on, volume " + a.earconVolume + " percent" : "off") + ". Captions: " + (a.captions ? "on" : "off") + ".");
      L("Calm motion: " + (a.calmMode || motionReduced() ? "on" : "off") + (systemReducedMotion() ? ", your device asks for reduced motion" : "") + ". Block flashing and strobes: " + (a.flashSafety ? "on" : "off") + ". Three-flash limit: always enforced.");
      if (Music.playing()) L("Music: " + Music.current().label + ", playing.");
      L("Sense: Screen reader hints " + (a.screenReader ? "on" : "off") + ", Braille output " + (a.brailleOutput ? "on" : "off") + ", Enter = Send " + (a.enterSend ? "on" : "off") + ", Short labels on braille " + (a.closeLabels !== false ? "on" : "off") + ".");
      L("Feed switching: " + LC_FEED_MODES.find(function (x) { return x[0] === lcFeedMode(a.feedSwitch); })[1] + ", in Settings, Customization.");
      return out;
    }
    case "about": case "sysinfo": case "open about":
      return goTo("about");
    case "version": case "ver":
      L(lcCodenameLabel() + ". Released " + lcReleasedText(lcReleased()) + ".", "hi"); return out;
    case "history": {
      const h = lcHistory().slice(-10);
      if (!h.length) { L("No commands yet."); return out; }
      L("Last " + fmt(h.length) + (h.length === 1 ? " command" : " commands") + ", oldest first: " + h.join(", ") + ".");
      return out;
    }
    case "clear": case "cls": out.clear = true; out.earcon = "clear"; out.say = "Output cleared."; return out;
    case "output collapse": case "collapse output": case "output fold": out.output = "collapse"; L("Commandbar output collapsed. Results are still read out.", "ok"); return out;
    case "output expand": case "expand output": case "output unfold": out.output = "expand"; L("Commandbar output expanded.", "ok"); return out;
    case "uptime": L("Looscid has been open for " + lcSpoken(Date.now() - LC_BOOT) + "."); return out;
    case "hi": case "hello": L("Hi" + (api.profile && api.profile.displayName ? ", " + api.profile.displayName : "") + "! Type help to see what I can do."); return out;
    case "exit": case "quit": case "q": out.close = true; L("Closing.", "dimt"); out.earcon = "close"; return out;
  }
  if (w === "echo") { L(text.replace(/^\s*echo\s*/i, "")); return out; }
  if (n === "export settings" || n === "export all settings" || n === "backup settings") { try { lcDownloadSettings(); L("Exported all your settings as looscid-settings.json.", "ok"); } catch (e) { return err("Couldn't export settings here."); } return out; }
  if (n === "shortcuts" || n === "my shortcuts" || n === "keyboard shortcuts" || n === "list shortcuts") {
    L("Built-in: " + LC_BUILTIN_KEYS.map(function (k) { return k[0] + ": " + k[1]; }).join(". ") + ".", "hi");
    const sc = a.shortcuts || []; L(sc.length ? "Yours: " + sc.map(function (s) { return s.keys + " runs " + s.cmd; }).join(". ") + "." : "You have no shortcuts of your own yet. Add them in Settings, General, Keyboard.");
    return out;
  }
  if (n === "read this dream" || n === "read dream" || n === "read aloud" || n === "stop reading" || n === "stop reading aloud") {
    if (/^stop/.test(n)) { LcSpeech.stop(); L("Stopped reading aloud.", "ok"); return out; }
    const d = lcCurrentDream(); if (!d) return err("Move to a Dream in the feed first, then say read this dream.");
    LcSpeech.speak(lcDreamSpeechParts(d)); L("Reading " + ((d.user && d.user.name) || "this") + "'s Dream aloud.", "ok"); out.earcon = null; return out;
  }
  if ((w === "sound" || w === "mute" || w === "unmute" || w === "volume" || w === "beep") && !(w === "sound" && /^(pack|packs)\b/.test(arg)) && !(w === "mute" && /^words?\b/.test(arg)) && !(w === "unmute" && /^words?\b/.test(arg))) {
    const s = w === "mute" ? "off" : w === "unmute" ? "on" : w === "beep" ? "test" : w === "volume" ? arg : arg;
    if (s === "on") { api.setA11y({ earcons: true }); L("Earcons are now on.", "ok"); out.earcon = "on"; return out; }
    if (s === "off") { api.setA11y({ earcons: false }); L("Earcons are now off.", "ok"); out.earcon = "off"; out.earconForce = true; return out; }
    if (s === "test") { if (!a.earcons && !a.visualCue) return err("Sound is off. Type sound on first."); L("Test sound played at volume " + a.earconVolume + " percent.", "ok"); out.earcon = "run"; return out; }
    const v = parseInt(s, 10);
    if (!isNaN(v)) { const vol = Math.max(0, Math.min(100, Math.round(v / 10) * 10)); api.setA11y({ earconVolume: vol }); L("Earcon volume is now " + vol + " percent.", "ok"); return out; }
    L("Sound is " + (a.earcons ? "on" : "off") + ", volume " + a.earconVolume + " percent. Use sound on, sound off, sound test, or sound 0 to 100.");
    return out;
  }
  if (w === "music" || w === "beat" || w === "beats") {
    if (!arg || arg === "list" || arg === "styles" || arg === "genres") {
      L("Beat styles: " + MUSIC_GENRES.map(function (g) { return g.label; }).join(", ") + ".", "hi");
      L("Type music and a style to play it, like music hyperpop. music pause and music stop stop it." + (Music.playing() ? " Now playing: " + Music.current().label + "." : ""));
      return out;
    }
    if (arg === "stop" || arg === "off") { Music.stop(); L("Music stopped.", "ok"); out.earcon = null; return out; }
    if (arg === "pause") { Music.pause(); L("Music paused.", "ok"); out.earcon = null; return out; }
    if (arg === "play" || arg === "resume" || arg === "on" || arg === "start") { const g0 = Music.play(); L("Now playing: " + g0.label + ".", "ok"); out.earcon = null; return out; }
    const g = musicFind(arg);
    if (!g) return err("No beat style called \u201c" + arg + "\u201d. Type music to hear the list.");
    Music.play(g.id); L("Now playing: " + g.label + ".", "ok"); out.earcon = null; return out;
  }
  const xi = lcExtraIntent(text);
  if (xi) { if (xi.err) return err(xi.err); if (xi.fn) { setTimeout(xi.fn, 0); out.leave = true; } if (xi.go) { out.go = xi.go; out.keepLines = true; } L(xi.say, "ok"); out.earcon = null; return out; }
  const fi = lcFeedIntent(text);
  if (fi) {
    if (fi.miss) return err("No feed called \u201c" + fi.miss + "\u201d. Feeds: " + LC_FEEDS.map(function (f) { return f.label; }).join(", ") + ".");
    L(lcApplyFeedIntent(fi), "ok"); out.earcon = null; return out;
  }
  const it = lcA11yIntent(text);
  if (it) {
    if (it.report) { L("Your accessibility settings:", "hi"); it.report.forEach(function (t) { L(t); }); return out; }
    if (it.patch) { if ("calmMode" in it.patch) lcSetCalmChosen(true); api.setA11y(it.patch); L(it.say, "ok"); return out; }
    L(it.say, "info"); return out;
  }
  // Not an exact command: Cherry answers, or opens the closest match.
  const verb = /^(open|go to|goto|go|show me|show|take me to|switch to|navigate to)\s+(.+)$/.exec(n);
  if (verb) { const p = lcClosestPlace(verb[2]); if (p) return goTo(p, "Closest match: " + LC_PLACES[p].label + ". "); }
  const r = api.cherryCtx && getAIPrefs().cmdAnswers !== false ? Looscid.cherryRespond(text, api.cherryCtx) : null;
  if (r && r.autoFn) { try { r.autoFn(); } catch (e) {} L("Noctis: " + r.result, "info"); return out; }
  if (r && !r.fallback) { L("Noctis: " + r.result, "info"); return out; }
  const p = lcClosestPlace(n);
  if (p) return goTo(p, "Closest match: " + LC_PLACES[p].label + ". ");
  return err("No command or Noctis answer for \u201c" + text + "\u201d. Type help to hear the commands.");
}
/* --- Small shared pieces ------------------------------------------------- */
function lcTrapTab(e, box) {
  if (e.key !== "Tab" || !box) return;
  const f = Array.from(box.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')).filter(function (x) { return x.offsetParent !== null || x === document.activeElement; });
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
// Up and Down arrows recall earlier commands (shared history).
function useCmdHistory(setVal) {
  const idx = useRef(-1);
  return function (e) {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    const h = lcHistory(); if (!h.length) return;
    e.preventDefault();
    if (e.key === "ArrowUp") idx.current = idx.current < 0 ? h.length - 1 : Math.max(0, idx.current - 1);
    else idx.current = idx.current < 0 ? -1 : idx.current + 1;
    if (idx.current >= h.length || idx.current < 0) { idx.current = -1; setVal(""); return; }
    setVal(h[idx.current]);
  };
}
// Keeps a bottom sheet or full-height view above the on-screen keyboard.
function useKeyboardInset(ref, mode) {
  useEffect(function () {
    const vv = window.visualViewport, el = ref.current; if (!vv || !el) return;
    const fit = function () {
      if (mode === "height") { el.style.height = vv.height + "px"; el.style.top = vv.offsetTop + "px"; }
      else { const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); el.style.marginBottom = kb ? kb + "px" : ""; }
    };
    vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); fit();
    return function () { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); };
  }, []);
}
/* --- Commandbar, the bar (Ctrl/Cmd+K) ------------------------------------ */
// Round 6: the bar shows the same output log as the full-screen Commandbar (newest last).
function LcCmdLog({ entries, headings, idp }) {
  return entries.map(function (en) {
    return lh('div', { key: en.id, className: "lc-entry" },
      headings
        ? lh('h3', { className: "lc-entry-h" }, lh('span', { className: "lc-prompt", "aria-hidden": "true" }, "looscid> "), en.cmd)
        : lh('p', { className: "lc-entry-h lc-entry-cmd" }, lh('span', { className: "lc-prompt", "aria-hidden": "true" }, "looscid> "), en.cmd),
      en.lines.map(function (l, i) { const p = lh('p', { key: i, className: "lc-l lc-l-" + l.kind }, l.text); const bw = lcWordHit(l.text); return bw && (" " + lcNorm(en.cmd) + " ").indexOf(" " + lcNorm(bw) + " ") < 0 ? lh(LcBlockedHidden, { key: i, what: "line" }, p) : p; }));
  });
}
function CommandBar({ onClose, exec, onFull }) {
  const [val, setVal] = useState(function () { const v = Looscid.LC_CMD_PREFILL || ""; Looscid.LC_CMD_PREFILL = null; return v; });
  const log = useCmdLog();
  const inRef = useRef(null), boxRef = useRef(null), outRef = useRef(null);
  const hist = useCmdHistory(setVal);
  const a = Looscid.A11Y_NOW, brl = !!a.brailleOutput;
  useKeyboardInset(boxRef, "sheet");
  useEffect(function () { if (inRef.current) inRef.current.focus(); Earcon.play("open"); }, []);
  useEffect(function () { const o = outRef.current; if (o) o.scrollTop = o.scrollHeight; }, [log]);
  const submit = function (e) {
    e.preventDefault();
    const r = exec(val, "bar"); if (!r || r.closed) return;
    setVal("");
  };
  const onKey = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(true); return; }
    lcTrapTab(e, boxRef.current);
  };
  const recent = log.slice(-8);
  return lh('div', { className: "lc-cmd-ov", onMouseDown: function (e) { if (e.target === e.currentTarget) onClose(true); } },
    lh('div', { className: "lc-cmd", role: "dialog", "aria-modal": "true", "aria-labelledby": "lc-cmd-title", ref: boxRef, onKeyDown: onKey },
      lh('div', { className: "lc-cmd-top" },
        lh('h2', { id: "lc-cmd-title", className: "lc-cmd-title" }, "Commandbar"),
        lh('button', { type: "button", id: "lc-cmd-full", className: "btn bgb lc-btn", onClick: function () { if (onFull) onFull(); } }, "Full screen"),
        lh('button', Object.assign({ type: "button", className: "lc-icon-btn", onClick: function () { onClose(true); } }, lcCloseProps("Commandbar")), "Close")),
      lh('form', { className: "lc-cmd-form", onSubmit: submit, autoComplete: "off" },
        lh('label', { htmlFor: "lc-cmd-input", className: "lc-cmd-label" }, "Command or question"),
        lh('div', { className: "lc-cmd-row" },
          lh('input', { id: "lc-cmd-input", ref: inRef, type: "text", value: val, onChange: function (e) { setVal(e.target.value); }, onKeyDown: hist,
            autoComplete: "off", autoCapitalize: "none", spellCheck: false, enterKeyHint: "go",
            "aria-braillelabel": brl ? "cmd" : undefined }),
          lh('button', { type: "submit", className: "btn bp lc-run", "aria-braillelabel": brl ? "run" : undefined }, "Run")),
        lh('p', { id: "lc-cmd-hint", className: "lc-desc" }, lcHints()
          ? "Type a command like open alerts, or ask Noctis anything. Type help for the list. Enter runs, Up and Down arrows recall earlier commands, Escape closes."
          : "Try open alerts, or ask Noctis anything. Type help for the list.")),
      recent.length ? lh('div', { className: "lc-cmd-out", ref: outRef, tabIndex: 0, role: "region", "aria-labelledby": "lc-cmd-out-h" },
        lh('h3', { className: "lc-cmd-out-h", id: "lc-cmd-out-h" }, "Output" + (log.length > recent.length ? ", latest " + recent.length + " of " + log.length : "")),
        lh('div', { id: "lc-cmd-log", role: "log", "aria-live": "off", "aria-labelledby": "lc-cmd-out-h" }, lh(LcCmdLog, { entries: recent, headings: false }))) : null));
}
/* Round 6: Commandbar is ONE thing. The bar (Ctrl/Cmd+K) and the full-screen view share one output log
   (looscid_cmd_log, newest last, 60 entries, on this device) and one command history (Up and Down arrows).
   The log is never a live region; execCommand announces each result once through #looscid-live. */
const LC_CMD_LOG_KEY = "looscid_cmd_log";
Looscid.LC_CMD_LOG_KEY = LC_CMD_LOG_KEY;
Looscid.LC_TERM_LOG = (function () { try { const v = JSON.parse(localStorage.getItem(LC_CMD_LOG_KEY) || "[]"); return Array.isArray(v) ? v.filter(function (e) { return e && e.cmd && Array.isArray(e.lines); }).slice(-60) : []; } catch (e) { return []; } })();
function lcLogSave() { try { localStorage.setItem(LC_CMD_LOG_KEY, JSON.stringify(Looscid.LC_TERM_LOG)); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:cmdlog")); }
function lcLogAdd(cmd, lines) {
  const ls = (lines || []).map(function (l) { return { text: String(l.text), kind: l.kind || "out" }; });
  Looscid.LC_TERM_LOG = Looscid.LC_TERM_LOG.concat([{ id: Date.now() + Math.random(), cmd: String(cmd).trim() || "(empty)", lines: ls }]).slice(-60); lcLogSave();
}
function lcLogClear() { Looscid.LC_TERM_LOG = []; lcLogSave(); }
function useCmdLog() {
  const [log, setLog] = useState(Looscid.LC_TERM_LOG);
  useEffect(function () { const f = function () { setLog(Looscid.LC_TERM_LOG); }; window.addEventListener("looscid:cmdlog", f); return function () { window.removeEventListener("looscid:cmdlog", f); }; }, []);
  return log;
}
/* --- About Looscid (ported from NexOS Web's "About this NexOS") ---------------- */
function lcBrowserName() {
  const u = navigator.userAgent || "";
  const plat = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Mac OS X|Macintosh/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : /CrOS/.test(u) ? "ChromeOS" : /Linux/.test(u) ? "Linux" : "an unknown system";
  const v = function (re) { const m = u.match(re); return m ? " " + m[1] : ""; };
  const b = /Edg\//.test(u) ? "Edge" + v(/Edg\/(\d+)/) : /OPR\//.test(u) ? "Opera" + v(/OPR\/(\d+)/) : /FxiOS/.test(u) ? "Firefox" + v(/FxiOS\/(\d+)/)
    : /Firefox\//.test(u) ? "Firefox" + v(/Firefox\/(\d+)/) : /CriOS/.test(u) ? "Chrome" + v(/CriOS\/(\d+)/) : /Chrome\//.test(u) ? "Chrome" + v(/Chrome\/(\d+)/)
    : /Safari\//.test(u) ? "Safari" + v(/Version\/(\d+(?:\.\d+)?)/) : "an unknown browser";
  return b + " on " + plat;
}
function lcStorageKB(prefix) { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (prefix && k.indexOf(prefix) !== 0) continue; n += k.length + (localStorage.getItem(k) || "").length; } } catch (e) {} return Math.max(prefix ? 0 : 1, Math.round(n * 2 / 1024)); }
/* --- Looscid OS apps (round 5): the copies in os/ (same site, /Looscid/os/; the old /Looscid/nexos/ redirects). ----
   Every app opens inside Looscid, in the same tab, with a Back button. The apps that only
   live inside the NexOS Web shell open the desktop here; then you type the app's name. */
const NEXOS_BASE = "os/"; // Looscid OS, same site: /Looscid/os/ (was /Looscid/nexos/, which redirects here)
Looscid.NEXOS_BASE = NEXOS_BASE;
const LC_NEXOS_APPS = [
  // Round 6: Looscid's own apps (they came from NexOS; About credits it). Ids and files unchanged.
  { id: "insomnia", name: "Insomnia", sub: "Soundscape mixer, Sheep.exe, the 4am notepad and more", url: NEXOS_BASE + "apps/insomnia/?in=nexos", embed: true },
  { id: "memes", name: "Memeprojects", sub: "The Memeprojects chaos tool suite", url: NEXOS_BASE + "apps/memeprojects/?in=nexos", embed: true },
  { id: "easyconvert", name: "Easyconvert", sub: "Convert text files to TXT, DOCX, JSON and more. Nothing is uploaded", url: NEXOS_BASE + "apps/easyconvert/", embed: true },
  { id: "web", name: "Desktop", sub: "The full desktop: Looscid App Store, Files, Notes, Piano and more", url: NEXOS_BASE + "web/", embed: true },
  { id: "real", name: "Kernel", sub: "The real kernel in an emulated PC, right here. A big download, about 3.5 MB", url: NEXOS_BASE + "real/", embed: true },
];
Looscid.LC_NEXOS_APPS = LC_NEXOS_APPS;
const LC_NEXOS_SHELL = [["store", "Looscid App Store"], ["notes", "Notes"], ["calc", "Calculator"], ["clock", "Clock"], ["sysinfo", "System info"], ["piano", "Piano"], ["guess", "Guess the Number"], ["morse", "Morse Code"], ["hello", "Hello"]];
Looscid.LC_NEXOS_SHELL = LC_NEXOS_SHELL;
Looscid.LC_NEXOS_OPEN = null;
/* Deep integration (round 5): the Looscid OS pages load os/looscid-bridge.js. Looscid sends them its
   settings on load and on every change; they send back focus, typing and interface sounds, which
   Looscid plays with its own earcons, pitch cues and keyboard clicks. Same site only. */
const LC_NX_FRAMES = new Set();
Looscid.LC_NX_FRAMES = LC_NX_FRAMES;
function lcNexosSettings() {
  const a = Looscid.A11Y_NOW;
  return { sound: !!a.earcons && !a.visualCue && !lcQuietNow(), volume: +a.earconVolume || 0, calm: !!a.calmMode, reduceMotion: motionReduced(), flashSafety: a.flashSafety !== false,
    theme: getSavedTheme() || "dark", highContrast: !!a.highContrast, textSize: +a.textSize || 0, keyClicks: a.keyClicks !== false };
}
function lcNexosSend(w) {
  const win = w instanceof HTMLIFrameElement ? w.contentWindow : w; if (!win) return; // w may be a sandboxed frame's window: reading .contentWindow from it would throw
  LC_NX_FRAMES.add(win);
  // Security pass: the apps run sandboxed (no origin of their own), so the target is "*"; this goes only to Looscid's own app frames, and it is just display and sound settings.
  try { win.postMessage({ looscid: "settings", settings: lcNexosSettings() }, "*"); } catch (e) {}
}
// Security pass (Oct 2026): Looscid OS apps and Projects open sandboxed, without allow-same-origin (js/apphost.js).
const LC_APP_SANDBOX = window.LooscidAppHost ? window.LooscidAppHost.SANDBOX : "allow-scripts allow-forms allow-modals";
function lcAppStoreName() { try { return window.LooscidAppHost ? window.LooscidAppHost.storeName() : ""; } catch (e) { return ""; } }
Looscid.LC_APP_SANDBOX = LC_APP_SANDBOX; Looscid.lcAppStoreName = lcAppStoreName;
function lcNexosBroadcast() { LC_NX_FRAMES.forEach(function (w) { if (!w || w.closed) { LC_NX_FRAMES.delete(w); return; } lcNexosSend(w); }); }
window.addEventListener("looscid:a11y", function () { setTimeout(lcNexosBroadcast, 0); });
window.addEventListener("looscid:theme", lcNexosBroadcast);
window.addEventListener("message", function (e) {
  if (!e.data || typeof e.data.nexos !== "string" || e.source === window) return;
  // Same site (an older copy), or one of Looscid's own sandboxed app frames, at any depth (js/apphost.js).
  if (e.origin !== location.origin && !(window.LooscidAppHost && window.LooscidAppHost.fromApp(e))) return;
  const t = e.data.nexos;
  if (t === "hello") { lcNexosSend(e.source); return; }
  if (t === "earcon") { const n = String(e.data.name || ""); if (/^(focus|open|close|send|error|run|like|alerts|link)$/.test(n)) { window.__lcNxEarcons = (window.__lcNxEarcons || []).concat([n]).slice(-40); Earcon.play(n); } return; }
  if (t === "key") { Looscid.LC_PC_QUIET_UNTIL = Date.now() + 450; Earcon.key(); return; }
  if (t === "cue") { if (LC_PC[e.data.kind]) lcPitchCue(e.data.kind, e.data.detail, e.data.force ? { force: true } : null); return; }
});
Looscid.LC_BOOT_SET = null; // set by App: shows the NexOS boot text
/* #79 (build 151): Cherry's own actions. The Cherry page sets Looscid.LC_CHERRY_SINK while it runs one of Cherry's actions;
   each action reports here what it did, so Cherry can say it once through #looscid-live and show it as an output in the chat.
   verb ("Liked"), noun/plural ("Dream"/"Dreams"), what (for the spoken line), detail (for the expanded output), sum (an exact summary). */
function lcCherryDid(verb, noun, plural, what, detail, sum) {
  const sink = Looscid.LC_CHERRY_SINK; if (typeof sink !== "function") return;
  try { sink({ verb: verb, noun: noun, plural: plural, what: what, detail: detail, sum: sum || null }); } catch (e) {}
}
Looscid.lcCherryDid = lcCherryDid;
const LC_APP_KEYS = ["insomnia-os:volume", "insomnia-os:muted", "insomnia-os:mix", "looscid:volume", "looscid:muted", "looscid:key_sounds", "looscid:beat_genre", "nexos-real-sound"];
Looscid.LC_APP_KEYS = LC_APP_KEYS;
// The NexOS boot text: the real kernel's "[ ok ]" boot lines (kernel/src/main.rs), told about
// this Looscid instead of a PC. Text only: no flashing; Reduce Motion or Calm mode shows it all at once.
function lcBootLines() {
  let mem = null; try { mem = navigator.deviceMemory ? navigator.deviceMemory + " GB" : null; } catch (e) {}
  return [
    ["cy", "Looscid OS boot, Looscid " + LOOSCID_VERSION],
    ["ok", "boot loader: Looscid in " + lcBrowserName()],
    ["ok", "console: this screen, mirrored to your screen reader"],
    mem ? ["ok", "memory: about " + mem + " on this device"] : ["ok", "memory: managed by your browser"],
    ["ok", "storage: " + lcStorageKB() + " KB of Looscid data, on this device only"],
    ["ok", "input: keyboard, touch and braille display"],
    ["ok", "sound: Looscid OS classic earcons, boot chime ready"],
    ["ok", "Looscid App Store: " + (LC_NEXOS_APPS.length + LC_NEXOS_SHELL.length) + " apps built in"],
    ["cy", "Welcome to Looscid OS."],
  ];
}
function LcBoot({ onDone }) {
  const lines = useRef(lcBootLines()).current;
  const still = motionReduced() || !!Looscid.A11Y_NOW.calmMode;
  const [n, setN] = useState(still ? lines.length : 1);
  const skipRef = useRef(null), bootRef = useRef(null);
  useInertBehind(bootRef);
  useEffect(function () {
    Earcon.play("boot", { pack: "nexos" });
    announce("Looscid OS boot. " + lines.map(function (l) { return l[1]; }).join(". "));
    if (skipRef.current) skipRef.current.focus();
  }, []);
  useEffect(function () {
    if (n < lines.length) { const t = setTimeout(function () { setN(n + 1); }, 260); return function () { clearTimeout(t); }; }
    const t = setTimeout(onDone, 2600); return function () { clearTimeout(t); };
  }, [n]);
  return lh('div', { className: "lc-boot", ref: bootRef, role: "dialog", "aria-modal": "true", "aria-labelledby": "lc-boot-h",
      onKeyDown: function (e) { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); onDone(); } } },
    lh('h1', { id: "lc-boot-h" }, "Looscid OS boot"),
    lh('ol', { "aria-hidden": "true" }, lines.slice(0, n).map(function (l, i) {
      return lh('li', { key: i, className: l[0] }, l[0] === "ok" ? lh(React.Fragment, null, lh('span', { className: "ok" }, "[ ok ] "), lh('span', { style: { color: "#dde" } }, l[1])) : l[1]);
    })),
    lh('button', { type: "button", ref: skipRef, className: "lc-boot-skip", onClick: onDone }, "Skip"));
}
// While a full-screen step is open, everything behind it is inert, so VoiceOver can't swipe out of it.
function useInertBehind(ref) {
  React.useLayoutEffect(function () {
    const me = ref.current; if (!me || !me.parentElement) return;
    const sibs = Array.prototype.filter.call(me.parentElement.children, function (el) { return el !== me && !el.inert; });
    sibs.forEach(function (el) { el.inert = true; el.setAttribute("data-lc-inert", "1"); });
    return function () { sibs.forEach(function (el) { el.inert = false; el.removeAttribute("data-lc-inert"); }); };
  }, []);
}
/* Build 150 (#62, 2three1y: "after the last item VoiceOver reads Home and the status page behind it"):
   ONE modal manager for every menu, sheet, dialog and pop-up in the app. Whatever is open on top
   (a role=dialog or alertdialog, anything aria-modal, or an open pop-up menu list) is the only thing
   VoiceOver, a braille display or the keyboard can reach: everything outside it, at every level up to
   <body>, gets inert and aria-hidden="true" (the #looscid-live announcer always stays reachable).
   Tab and Shift+Tab wrap inside a dialog; a pop-up menu keeps its own keys (Tab closes it).
   When it closes, focus goes back where it came from (or wherever the closing code asked for it). */
const LC_MODAL_SEL = '[role="dialog"],[role="alertdialog"],[aria-modal="true"],.lmenu-list,.msh';
const LC_MODAL_KEEP = { "looscid-live": 1, "lc-cue": 1, "lc-caption": 1, "lc-hints": 1 };
const LcModal = { stack: [], applied: [], pending: null, last: null, busy: false };
function lcModalShown(el) {
  if (!el.isConnected) return false;
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    if (e.hidden) return false;
    if (e.getAttribute("aria-hidden") === "true" && !e.hasAttribute("data-lc-modal-hid")) return false;
  }
  const cs = getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden";
}
function lcModalState() { return { open: LcModal.stack.length, top: LcModal.stack.length ? LcModal.stack[LcModal.stack.length - 1].el : null, hidden: LcModal.applied.length }; }
function lcModalRelease() {
  LcModal.applied.forEach(function (r) {
    if (r.inert) { r.el.inert = false; r.el.removeAttribute("data-lc-modal-inert"); }
    if (r.hid) { r.el.removeAttribute("aria-hidden"); r.el.removeAttribute("data-lc-modal-hid"); }
  });
  LcModal.applied = [];
}
// Build 150, part 14 (2three1y, Oct 11 7:05 PM: "VoiceOver keeps saying description on every single item"): menus,
// sheets and dialogs carry NO aria-describedby. VoiceOver on iPhone reads a container's description as "description"
// and repeats it on every move inside it (the same thing the Oct 10 note on the device question records), so the
// container hints from part 6 are gone. A hint, when one is needed, goes on the one control that needs it.
function lcModalApply(top) {
  for (let me = top; me && me.parentElement && me !== document.body; me = me.parentElement) {
    Array.prototype.forEach.call(me.parentElement.children, function (el) {
      if (el === me || LC_MODAL_KEEP[el.id] || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(el.tagName)) return;
      const r = { el: el, inert: false, hid: false };
      if (!el.inert) { el.inert = true; el.setAttribute("data-lc-modal-inert", "1"); r.inert = true; }
      if (el.getAttribute("aria-hidden") !== "true") { el.setAttribute("aria-hidden", "true"); el.setAttribute("data-lc-modal-hid", "1"); r.hid = true; }
      if (r.inert || r.hid) LcModal.applied.push(r);
    });
  }
}
function lcModalFirst(top) {
  const auto = top.querySelector("[data-lc-autofocus]"); if (auto) return auto;
  // #76 (build 151, like Spring): a menu, sheet or dialog that opens says only its name. Focus lands on its heading
  // (VoiceOver: "Settings, heading") or, with no heading, on the dialog itself, which is named by its aria-label.
  // Nothing inside is read until you move. Pop-up menus (LcMenu) put focus on the menu itself the same way.
  if (!top.classList.contains("lmenu-list") && top.getAttribute("role") !== "alertdialog") {
    const lb = top.getAttribute("aria-labelledby"), byId = lb ? document.getElementById(lb.split(" ")[0]) : null;
    const isH = function (el) { return el && /^H[1-3]$/.test(el.tagName) && el.getClientRects().length > 0 && !el.closest("[inert]"); };
    const hd = isH(byId) ? byId : Array.prototype.find.call(top.querySelectorAll("h1,h2,h3"), function (el) { return isH(el) && !el.closest(".lmenu-list"); });
    if (hd) { if (!hd.hasAttribute("tabindex")) hd.setAttribute("tabindex", "-1"); return hd; }
    if (Looscid.lcAL(top)) { if (!top.hasAttribute("tabindex")) top.setAttribute("tabindex", "-1"); return top; }
  }
  const want = top.querySelector('[role="menu"][tabindex="-1"][data-lc-name-focus],[role="menuitem"][tabindex="0"],[role="menuitemradio"][tabindex="0"]');
  if (want) return want;
  const list = lcModalFocusables(top); return list[0] || null;
}
function lcModalFocusables(top) {
  return Array.prototype.filter.call(top.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]'), function (el) {
    return !el.disabled && el.getAttribute("tabindex") !== "-1" && el.type !== "hidden" && !el.closest("[inert]") && el.getClientRects().length > 0;
  });
}
function lcModalSync() {
  if (LcModal.busy) return; LcModal.busy = true;
  try {
    const found = Array.prototype.filter.call(document.querySelectorAll(LC_MODAL_SEL), function (el) {
      // A dialog role on an element inside a pop-up list (or the list's own menu) is the same modal.
      return !(el.parentElement && el.parentElement.closest(".lmenu-list")) && lcModalShown(el);
    });
    const before = LcModal.stack[LcModal.stack.length - 1] || null;
    const kept = LcModal.stack.filter(function (m) { return found.indexOf(m.el) >= 0; });
    let fresh = false;
    found.forEach(function (el) {
      if (kept.some(function (m) { return m.el === el; })) return;
      fresh = true; LcModal.pending = null;
      // An open modal remembers where focus was (or the control last pressed: Safari doesn't focus buttons on tap).
      let from = document.activeElement;
      if (!from || from === document.body || el.contains(from)) from = LcModal.last;
      kept.push({ el: el, from: from && !el.contains(from) ? from : null });
    });
    LcModal.stack = kept;
    const top = kept[kept.length - 1] || null;
    if ((top && top.el) === (before && before.el)) return;
    lcModalRelease();
    if (top) {
      if (!top.el.hasAttribute("data-lc-no-focus-trap")) lcModalApply(top.el);
      const a = document.activeElement;
      if (!a || a === document.body || !top.el.contains(a)) {
        setTimeout(function () {
          const cur = LcModal.stack[LcModal.stack.length - 1];
          if (!cur || cur.el !== top.el) return;
          const a2 = document.activeElement;
          if (a2 && a2 !== document.body && top.el.contains(a2)) return;
          const f = lcModalFirst(top.el); if (f) f.focus();
        }, 60);
      }
    }
    // Closed (or a nested one closed): focus goes where the closing code asked, else back where it came from.
    if (before && kept.indexOf(before) < 0 && !fresh) {
      const ask = LcModal.pending; LcModal.pending = null;
      const a = document.activeElement;
      const lost = !a || a === document.body || !a.isConnected || !!a.closest("[inert]");
      /* Round 7 fixes (QA round 6): More reopened by a page's Back remembered that Back button, which is gone (or belongs to
         the page under More), so Escape dropped focus to the page body (or onto a Dream card the page under More had asked
         for). Closing More goes back to the More tab; a page opened from More then moves focus to its heading as before. */
      const moreTab = before.el.classList && before.el.classList.contains("menu-ov") ? document.querySelector(".bnav .nb-menu") : null;
      const go = (moreTab ? [moreTab, ask, before.from] : [ask, before.from]).find(function (x) { return x && x.isConnected && !x.closest("[inert]"); });
      if (go && (lost || (ask && a !== ask))) { try { go.focus(); } catch (e) {} }
    }
  } finally { LcModal.busy = false; }
}
(function lcModalBoot() {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return;
  // A focus() call aimed at something behind the open modal (closing code moving focus back to its button)
  // can't land while that part is inert; remember it and honour it the moment the modal is gone.
  const realFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () {
    if (LcModal.stack.length && this.closest && this.closest("[data-lc-modal-inert]")) LcModal.pending = this;
    return realFocus.apply(this, arguments);
  };
  document.addEventListener("pointerdown", function (e) { const t = e.target && e.target.closest && e.target.closest('button,a[href],[role="button"],[role="tab"],[tabindex]'); if (t) LcModal.last = t; }, true);
  document.addEventListener("click", function (e) { const t = e.target && e.target.closest && e.target.closest('button,a[href],[role="button"],[role="tab"],[tabindex]'); if (t && !t.closest(LC_MODAL_SEL)) LcModal.last = t; }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab" || !LcModal.stack.length) return;
    const top = LcModal.stack[LcModal.stack.length - 1].el;
    if (top.hasAttribute("data-lc-no-focus-trap") || top.classList.contains("lmenu-list")) return; // pop-up menus: Tab closes them (their own key handler)
    const list = lcModalFocusables(top); if (!list.length) { e.preventDefault(); return; }
    const first = list[0], lastEl = list[list.length - 1], a = document.activeElement;
    if (!top.contains(a)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && (a === first || a === top || list.indexOf(a) < 0 && a.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING)) { e.preventDefault(); lastEl.focus(); }
    else if (e.shiftKey && a === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && a === lastEl) { e.preventDefault(); first.focus(); }
  }, true);
  const start = function () {
    new MutationObserver(function () { lcModalSync(); }).observe(document.body, { childList: true, subtree: true });
    lcModalSync();
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
function DeviceQuestion({ onDone }) {
  const [sel, setSel] = useState({});
  const hRef = useRef(null), boxRef = useRef(null), ovRef = useRef(null);
  useInertBehind(ovRef);
  useEffect(function () { if (hRef.current) hRef.current.focus(); }, []);
  const apply = function () {
    const picked = DEVICE_PRESETS.filter(function (p) { return sel[p.id]; });
    const patch = {}; picked.forEach(function (p) { Object.assign(patch, p.set); });
    onDone(picked.length ? patch : null, picked.map(function (p) { return p.label.toLowerCase(); }));
  };
  const onKey = function (e) { if (e.key === "Escape") { e.preventDefault(); onDone(null, []); return; } lcTrapTab(e, boxRef.current); };
  return lh('div', { className: "lc-q-ov", ref: ovRef },
    // The intro is ordinary content, read once: focus lands on the heading, the intro follows it.
    // No aria-describedby here: VoiceOver read it as "description" and repeated it on every move.
    lh('div', { className: "lc-q", role: "dialog", "aria-modal": "true", "aria-labelledby": "lc-q-t", ref: boxRef, onKeyDown: onKey },
      lh('h2', { id: "lc-q-t", tabIndex: -1, ref: hRef, className: "lc-q-h lc-q-t" }, "Setting up Looscid"),
      lh('div', { id: "lc-q-intro", className: "lc-q-intro" }, LC_INTRO.map(function (t, i) { return lh('p', { key: i }, t); }), lh('p', null, "First, one quick question.")),
      lh('h3', { id: "lc-q-h", className: "lc-q-h" }, "How do you use your device?"),
      lh('p', { id: "lc-q-d", className: "lc-desc" }, "Pick any that fit and Looscid sets up your accessibility options to match. You can change each one later in Settings, Accessibility."),
      lh('fieldset', { className: "lc-q-set" },
        lh('legend', { className: "sr-pause" }, "I use my device"),
        DEVICE_PRESETS.map(function (p) {
          return lh('label', { key: p.id, className: "lc-q-opt" + (sel[p.id] ? " on" : "") },
            lh('input', { type: "checkbox", checked: !!sel[p.id], onChange: function (e) { const v = e.target.checked; setSel(function (s) { return Object.assign({}, s, { [p.id]: v }); }); } }),
            lh('span', { className: "lc-q-txt" }, lh('span', { className: "lc-q-l" }, p.label), lh('span', { className: "lc-q-s" }, p.sub)));
        })),
      lh('div', { className: "lc-q-btns" },
        lh('button', { type: "button", className: "btn bp lc-big", onClick: apply }, "Set up Looscid"),
        lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { onDone(null, []); } }, "Skip, I'm just browsing"))));
}
/* --- Settings > Accessibility ---------------------------------------------- */

/* --- Round 4 settings screens -------------------------------------------- */
// Re-render on any settings change made outside React state (lcSet from a deep component).
function useA11yNow() { const [, f] = useState(0); useEffect(function () { const h = function () { f(function (x) { return x + 1; }); }; window.addEventListener("looscid:a11y", h); return function () { window.removeEventListener("looscid:a11y", h); }; }, []); return Looscid.A11Y_NOW; }
function lcResetSection(sec) { lcSet(lcSectionDefaults(sec)); announce(lcSectionTitle(sec) + " is back to its defaults."); }
/* --- Button style on braille (round 5, queue 4 to 4g) -----------------------
   Buttons get aria-roledescription="button" (speech keeps the full role) plus
   aria-brailleroledescription with a short word: iPhone (btn), Android (edbt)
   or a custom word the person saves. Custom entries keep a history of past
   names. Stored in looscid_braille_styles (in the settings export). Untested on a
   real iPhone with a braille display: WebKit decides whether it uses the word. */
const LC_BR_KEY = "looscid_braille_styles";
Looscid.LC_BR_KEY = LC_BR_KEY;
// Build 150 (#63, 2three1y 11:01 AM Oct 11): BrailleNote, like KeySoft: buttons edbt, radio buttons w + a full or dash cell + r,
// checkboxes dots 4-5-6 + a full or dash cell + l. The default now. Braille only: speech is unchanged.
const LC_BR_BUILTIN = [["braillenote", "BrailleNote", "edbt"], ["iphone", "iPhone", "btn"], ["android", "Android", "edbt"]];
const LC_BR_STATE = { radio: ["\u283a\u283f\u2817", "\u283a\u2824\u2817"], checkbox: ["\u2838\u283f\u2807", "\u2838\u2824\u2807"] }; // [on, off]: ⠺⠿⠗ ⠺⠤⠗, ⠸⠿⠇ ⠸⠤⠇
Looscid.LC_BR_STATE = LC_BR_STATE;
Looscid.LC_BR_BUILTIN = LC_BR_BUILTIN;
const LC_BR_MAX = 10, LC_BR_LEN = 8;
Looscid.LC_BR_MAX = LC_BR_MAX; Looscid.LC_BR_LEN = LC_BR_LEN;
function lcBrList() { try { const v = JSON.parse(localStorage.getItem(LC_BR_KEY) || "[]"); return Array.isArray(v) ? v.filter(function (x) { return x && x.id && x.name; }) : []; } catch (e) { return []; } }
function lcBrSave(list) { try { localStorage.setItem(LC_BR_KEY, JSON.stringify(list)); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:braillestyles")); lcBrStamp(); }
function lcBrWord(style) {
  const s = style || Looscid.A11Y_NOW.brailleStyle || "braillenote";
  const b = LC_BR_BUILTIN.find(function (x) { return x[0] === s; }); if (b) return b[2];
  const c = lcBrList().find(function (x) { return "c:" + x.id === s; }); return c ? c.name : "edbt";
}
function lcBrStyleLabel(s) {
  const b = LC_BR_BUILTIN.find(function (x) { return x[0] === s; }); if (b) return b[1] + " (" + b[2] + ")";
  const c = lcBrList().find(function (x) { return "c:" + x.id === s; }); return c ? "Custom (" + c.name + ")" : "BrailleNote (edbt)";
}
function lcBrDate(t) { try { return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); } catch (e) { return ""; } }
function lcBrFind(name) { const n = String(name || "").trim().toLowerCase(); return lcBrList().find(function (x) { return x.name.toLowerCase() === n; }) || null; }
// The checks every save goes through: trimmed, 1 to 8 characters, no duplicates, at most 10.
function lcBrCheck(name, exceptId) {
  const n = String(name || "").trim();
  if (!n) return "Type a label first.";
  if (n.length > LC_BR_LEN) return "Labels can be up to " + LC_BR_LEN + " characters. \u201c" + n + "\u201d has " + n.length + ".";
  if (/\s/.test(n)) return "Labels can't have spaces, so they fit on one braille cell group.";
  if (LC_BR_BUILTIN.some(function (b) { return b[2] === n.toLowerCase(); })) return "\u201c" + n + "\u201d is already a built-in style. Pick iPhone or Android instead.";
  const dup = lcBrList().find(function (x) { return x.name.toLowerCase() === n.toLowerCase() && x.id !== exceptId; });
  if (dup) return "You already have \u201c" + n + "\u201d.";
  return null;
}
Looscid.LC_BR_NOTICE = null; // { kind: "saved"|"deleted"|"restored"|"error", text, undo }
function lcBrNotice(n) { Looscid.LC_BR_NOTICE = n; window.dispatchEvent(new CustomEvent("looscid:brnotice")); }
function lcBrSelect(style, quiet) {
  lcSet({ brailleStyle: style });
  const say = "Button style on braille: " + lcBrStyleLabel(style) + ".";
  if (!quiet) announce(say);
  lcBrStamp();
  return say;
}
function lcBrCreate(name) {
  const err = lcBrCheck(name); if (err) return { err: err };
  const list = lcBrList(); if (list.length >= LC_BR_MAX) return { err: "You can save up to " + LC_BR_MAX + " custom styles. Delete one first." };
  const e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: String(name).trim(), at: Date.now(), history: [] };
  list.push(e); lcBrSave(list); lcSet({ brailleStyle: "c:" + e.id }); lcBrStamp();
  lcBrNotice({ kind: "saved", text: "Saved " + e.name });
  return { ok: "Saved " + e.name, entry: e };
}
function lcBrRename(id, name) {
  const list = lcBrList(), e = list.find(function (x) { return x.id === id; }); if (!e) return { err: "That custom style is gone." };
  const n = String(name || "").trim();
  if (n === e.name) { lcBrNotice({ kind: "saved", text: "Saved " + e.name }); return { ok: "Saved " + e.name, entry: e }; }
  const err = lcBrCheck(n, id); if (err) return { err: err };
  e.history = (e.history || []).concat([{ name: e.name, at: e.at || Date.now() }]); e.name = n; e.at = Date.now();
  lcBrSave(list); lcSet({ brailleStyle: "c:" + id });
  lcBrNotice({ kind: "saved", text: "Saved " + n });
  return { ok: "Saved " + n, entry: e };
}
function lcBrDelete(id) {
  const list = lcBrList(), i = list.findIndex(function (x) { return x.id === id; }); if (i < 0) return { err: "That custom style is gone." };
  const e = list[i], wasSel = Looscid.A11Y_NOW.brailleStyle === "c:" + id;
  list.splice(i, 1); lcBrSave(list);
  if (wasSel) lcSet({ brailleStyle: "braillenote" });
  lcBrStamp();
  lcBrNotice({ kind: "deleted", text: "Deleted " + e.name, undo: { entry: e, index: i, wasSel: wasSel } });
  return { ok: "Deleted " + e.name + ". Undo is available.", entry: e };
}
function lcBrUndo() {
  const n = Looscid.LC_BR_NOTICE; if (!n || !n.undo) return { err: "Nothing to undo." };
  const list = lcBrList(); const u = n.undo; list.splice(Math.min(u.index, list.length), 0, u.entry); lcBrSave(list);
  lcSet({ brailleStyle: "c:" + u.entry.id }); lcBrStamp();
  lcBrNotice({ kind: "restored", text: "Restored " + u.entry.name });
  return { ok: "Restored " + u.entry.name, entry: u.entry };
}
function lcBrUsePast(id, idx) {
  const list = lcBrList(), e = list.find(function (x) { return x.id === id; }); if (!e || !e.history || !e.history[idx]) return { err: "That past name is gone." };
  const past = e.history[idx];
  const dup = list.find(function (x) { return x.id !== id && x.name.toLowerCase() === past.name.toLowerCase(); });
  if (dup) return { err: "Another custom style is already called \u201c" + past.name + "\u201d." };
  e.history.splice(idx, 1); e.history.push({ name: e.name, at: e.at || Date.now() }); e.name = past.name; e.at = past.at;
  lcBrSave(list); lcSet({ brailleStyle: "c:" + id });
  lcBrNotice({ kind: "saved", text: "Now using " + e.name });
  return { ok: "Now using " + e.name, entry: e };
}
function lcBrForget(id, idx) {
  const list = lcBrList(), e = list.find(function (x) { return x.id === id; }); if (!e || !e.history || !e.history[idx]) return { err: "That past name is gone." };
  const past = e.history.splice(idx, 1)[0]; lcBrSave(list);
  return { ok: "Removed " + past.name + " from history." };
}
// Stamps every button with the two attributes (and takes them off when the switch is off).
Looscid.LC_BR_MO = null; Looscid.LC_BR_RAF = 0;
function lcBrStamp() {
  if (typeof document === "undefined") return;
  const on = Looscid.A11Y_NOW.brailleRoles !== false, w = on ? lcBrWord() : null;
  document.querySelectorAll('button, [role="button"]').forEach(function (b) {
    const r = b.getAttribute("role"); if (r && r !== "button") return;
    if (!w) { if (b.hasAttribute("data-lcbr")) { b.removeAttribute("aria-roledescription"); b.removeAttribute("aria-brailleroledescription"); b.removeAttribute("data-lcbr"); } return; }
    if (b.getAttribute("aria-brailleroledescription") !== w) { b.setAttribute("aria-roledescription", "button"); b.setAttribute("aria-brailleroledescription", w); b.setAttribute("data-lcbr", "1"); }
  });
  // Build 150 (#63): BrailleNote radio buttons and checkboxes, one braille role for on and one for off.
  // Only aria-brailleroledescription: nothing on screen, and speech keeps "radio button" / "checkbox" and the state.
  const bn = on && (Looscid.A11Y_NOW.brailleStyle || "braillenote") === "braillenote";
  document.querySelectorAll('input[type="radio"], [role="radio"], input[type="checkbox"], [role="checkbox"]').forEach(function (el) {
    const r = el.getAttribute("role");
    if (r && r !== "radio" && r !== "checkbox") { if (el.hasAttribute("data-lcbr")) { el.removeAttribute("aria-brailleroledescription"); el.removeAttribute("data-lcbr"); } return; } // a switch keeps its own role
    if (!bn) { if (el.hasAttribute("data-lcbr")) { el.removeAttribute("aria-brailleroledescription"); el.removeAttribute("data-lcbr"); } return; }
    const kind = (r || el.type) === "radio" ? "radio" : "checkbox";
    const checked = el.tagName === "INPUT" && !r ? el.checked : el.getAttribute("aria-checked") === "true";
    const word = LC_BR_STATE[kind][checked ? 0 : 1];
    if (el.getAttribute("aria-brailleroledescription") !== word) { el.setAttribute("aria-brailleroledescription", word); el.setAttribute("data-lcbr", "1"); }
  });
}
function lcBrSoon() { if (Looscid.LC_BR_RAF) return; Looscid.LC_BR_RAF = requestAnimationFrame(function () { Looscid.LC_BR_RAF = 0; lcBrStamp(); }); }
function lcBrWatch() {
  if (Looscid.LC_BR_MO || typeof MutationObserver === "undefined") return;
  Looscid.LC_BR_MO = new MutationObserver(lcBrSoon);
  Looscid.LC_BR_MO.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-checked", "role", "type"] });
  window.addEventListener("looscid:a11y", lcBrStamp);
  // A checkbox or radio that changes (a tap, a key, or React setting .checked) gets its new braille role right away.
  document.addEventListener("change", lcBrSoon, true); document.addEventListener("click", lcBrSoon, true);
  try {
    const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked");
    if (d && d.set && !d.set.__lcbr) { const set = function (v) { d.set.call(this, v); if (this.type === "radio" || this.type === "checkbox") lcBrSoon(); }; set.__lcbr = true; Object.defineProperty(HTMLInputElement.prototype, "checked", { configurable: true, enumerable: d.enumerable, get: d.get, set: set }); }
  } catch (e) {}
  // Build 150 (2three1y: "every button shows edbt"): iPhone (btn) was the old default, so it moves to BrailleNote once.
  try { if (!localStorage.getItem("looscid_br_bn150")) { localStorage.setItem("looscid_br_bn150", "1"); if (Looscid.A11Y_NOW.brailleStyle === "iphone") lcSet({ brailleStyle: "braillenote" }); } } catch (e) {}
  lcBrStamp();
}
/* --- Hints on buttons, tabs and outside links (Carter, Nov 1 2026, 2:43 and 2:45 PM) -------------------------
   Ableton's footer does it this way: the link's name comes from its label, and its title says something different
   ("Go to Facebook"), so VoiceOver on iPhone reads the title as a hint after a short pause. Carter: "Add that hint
   that they do not the description", then "Can you apply that hint style on Buttons and Tabs".
   So every button, tab and link to another site gets a title hint here, the same way the braille stamp above works
   (one pass over the page, again whenever the page changes):
   - a link that leaves Looscid: "Go to X", "Go to Discord", "Go to GitHub", "Go to YouTube";
   - a tab: where it goes or what it shows ("Goes to Home", "Shows Replies");
   - a button: a short sentence, starting with a verb, saying what happens ("Saves your changes", "Closes this window").
   Rules: the title is never the same as the name (VoiceOver would drop it), nothing is renamed, nothing shows on
   screen, and there is still no aria-describedby or aria-description anywhere (the "Description" ban stands; title
   hints are the one kind of hint Carter allowed). A title someone wrote in the code is kept. Never the word "account":
   it is LooscidID. Internal links stay as they are. Switches, checkboxes and radio buttons keep VoiceOver's own words.
   The marker data-lctip says the title came from here, so it is updated when the name changes. */
Looscid.LC_TIP_MO = null; Looscid.LC_TIP_RAF = 0;
// Places a link can go, by address. Anything else is named by its address (example.org).
const LC_TIP_SITES = [
  [/(^|\.)(x|twitter)\.com$/, "X"], [/(^|\.)discord\.(gg|com)$/, "Discord"], [/(^|\.)github\.com$/, "GitHub"], [/(^|\.)github\.io$/, ""],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"], [/(^|\.)tiktok\.com$/, "TikTok"], [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)reddit\.com$/, "Reddit"], [/(^|\.)bsky\.app$/, "Bluesky"], [/(^|\.)facebook\.com$/, "Facebook"], [/(^|\.)threads\.net$/, "Threads"],
  [/(^|\.)twitch\.tv$/, "Twitch"], [/(^|\.)spotify\.com$/, "Spotify"], [/(^|\.)soundcloud\.com$/, "SoundCloud"], [/(^|\.)apple\.com$/, "Apple"],
  [/(^|\.)fonts\.google\.com$/, "Google Fonts"], [/(^|\.)fontawesome\.com$/, "Font Awesome"], [/(^|\.)cybertip\.org$/, "the CyberTipline"],
  [/(^|\.)openfontlicense\.org$/, "the Open Font License site"], [/(^|\.)seabios\.org$/, "SeaBIOS"], [/(^|\.)njump\.me$/, "njump"],
  [/(^|\.)primal\.net$/, "Primal"], [/(^|\.)nostr\.(com|how)$/, "Nostr"], [/(^|\.)wikipedia\.org$/, "Wikipedia"],
  [/mastodon|mstdn|fosstodon|hachyderm|mas\.to$/, "Mastodon"], [/(^|\.)mail\.tab\.bot$/, "email"],
];
/* Nov 1 2026 (Carter, 3:23 PM: "no hints on the some Links"): links that stay inside Looscid get a short hint too, never the
   same words as the link: "Goes to Settings", "Opens this article", "Goes back to Help Center". The same rules are in
   .github/scripts/link-hints.mjs, which writes them into the Help Center, changelog, status and link card pages. */
const LC_TIP_PAGES = { "": "Home", dev: "the Dev Menu", help: "Help Center", "help-center": "Help Center", looscidid: "LooscidID", theme: "Appearance" };
function lcTipInside(u, here, name, raw, help) {
  if (/^#./.test(raw || "")) return "Jumps to that part of this page";
  const strip = function (p) { return p.replace(/^\/looscid(?=\/|$)/i, "").replace(/\/index\.html?$/i, "/").replace(/\.html?$/i, ""); };
  let p = strip(u.pathname); const q = u.searchParams.get("p");
  if (q && (p === "/" || p === "")) p = q;
  const segs = p.split("/").filter(Boolean).map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } });
  const hp = strip(here.pathname).split("/").filter(Boolean), inHelp = hp.length && /^help(-center)?$/.test(hp[0]);
  if (!segs.length) {
    if (u.searchParams.get("u")) return "Opens their profile";
    let other = false; u.searchParams.forEach(function (v, k) { if (!/^(v|p|utm_.*)$/.test(k)) other = true; });
    return other ? "Opens it in Looscid" : "Goes to Home";
  }
  const s0 = segs[0].toLowerCase(), last = segs[segs.length - 1], lk = last.toLowerCase();
  if (s0 === "help" || s0 === "help-center") {
    if (segs.length === 1) return !inHelp ? "Goes to Help Center" : hp.length === 1 ? "Goes to the top of Help Center" : "Goes back to Help Center";
    const slug = segs[1].toLowerCase(), h = help || {};
    if (slug === "contact") return "Goes to Contact Us";
    if (u.searchParams.get("course")) return /^start\b/i.test(name || "") ? "Starts the course" : "Opens this lesson";
    if ((h.topics || []).indexOf(slug) >= 0) return "Opens this topic";
    if ((h.courses || []).indexOf(slug) >= 0) return "Opens this course";
    return "Opens this article";
  }
  if (s0 === "changelog") return "Goes to the changelog";
  if (s0 === "status") return "Goes to the status page";
  if (s0 === "os" || s0 === "projects") return segs.length === 1 && s0 === "os" ? "Goes to Looscid OS" : "Opens this app";
  if (s0 === "open") return "Goes to Home";
  const label = segs.length === 1 && lk === "alerts" ? "Inbox" : Object.prototype.hasOwnProperty.call(LC_TIP_PAGES, lk) ? LC_TIP_PAGES[lk] : last.replace(/[-_]+/g, " ");
  return "Goes to " + label + (s0 === "settings" && segs.length > 1 ? " settings" : "");
}
function lcTipHelp() {
  const H = Looscid.LC_HELP || {};
  return { topics: (H.collections || []).map(function (x) { return String(x.id); }), courses: (H.courses || []).map(function (x) { return String(x.id); }) };
}
function lcTipPlace(a) {
  let u; try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return null; }
  if (u.protocol === "mailto:") return "Writes an email";
  if (u.protocol === "tel:") return "Calls this number";
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  // Looscid's own pages (the app, the Help Center, the changelog) are internal: a "Goes to" hint of their own (lcTipInside).
  if ((u.origin === location.origin && /^\/looscid(\/|$)/i.test(u.pathname)) || (host === "looscid.github.io" && /^\/looscid(\/|$)/i.test(u.pathname)) ||
      (u.origin === location.origin && location.hostname !== "looscid.github.io")) return lcTipInside(u, new URL(location.href), lcTipName(a), a.getAttribute("href"), lcTipHelp());
  for (let i = 0; i < LC_TIP_SITES.length; i++) {
    if (LC_TIP_SITES[i][0].test(host)) {
      if (LC_TIP_SITES[i][1]) return "Go to " + LC_TIP_SITES[i][1];
      // A GitHub Pages site: Carter's own site, or someone's project page.
      return host === "2three1y.github.io" ? "Go to Carter's website" : "Go to " + host;
    }
  }
  return "Go to " + host;
}
// The name VoiceOver reads, worked out the same way: aria-label, then aria-labelledby, then the text and image names inside.
function lcTipText(el) {
  let s = "";
  el.childNodes.forEach(function (n) {
    if (n.nodeType === 3) s += n.nodeValue;
    else if (n.nodeType === 1) {
      if (n.getAttribute("aria-hidden") === "true" || n.hidden) return;
      const t = n.tagName.toLowerCase();
      if (t === "img") s += " " + (n.getAttribute("alt") || "") + " ";
      else if (t === "svg") s += " " + (n.getAttribute("aria-label") || "") + " ";
      else if (t !== "script" && t !== "style") s += " " + lcTipText(n) + " ";
    }
  });
  return s;
}
function lcTipName(el) {
  const al = el.getAttribute("aria-label"); if (al && al.replace(/[\ue000-\uf8ff]/g, "").trim()) return al.replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const lb = el.getAttribute("aria-labelledby");
  if (lb) { const t = lb.split(/\s+/).map(function (i) { const e = document.getElementById(i); return e ? e.textContent : ""; }).join(" ").replace(/\s+/g, " ").trim(); if (t) return t; }
  return lcTipText(el).replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
}
// Exact names (lower case, counts and "▾" taken off) and what pressing them does.
const LC_TIP_NAMES = {
  "create": "Makes a Dream, Circle or List", "home": "Goes to Home", "discover": "Goes to Discover", "inbox": "Goes to your Inbox",
  "profile": "Goes to your profile", "more": "Shows more options", "menu": "Opens the menu settings",
  "back": "Goes to the previous screen", "cancel": "Closes without saving", "close": "Closes this window", "\u2715": "Closes this window",
  "done": "Finishes and closes this", "save": "Saves your changes", "send": "Sends it now", "undo": "Takes back the last change",
  "reset": "Puts these settings back to default", "skip": "Skips this step", "later": "Asks you again later", "dismiss": "Hides this notice",
  "dismiss notice": "Hides this notice", "discard": "Throws away your changes", "continue editing": "Goes back to your changes",
  "add": "Adds it to the list", "delete": "Deletes it for good", "recover": "Brings it back", "view": "Opens your profile",
  "update": "Loads the newest Looscid", "reload app": "Restarts Looscid", "run": "Runs the command", "stop": "Stops it",
  "unlock": "Opens it with your passcode", "block": "Hides them from you everywhere", "no thanks": "Closes this and keeps going",
  "yes, help improve": "Shares anonymous usage info", "keep my keys": "Keeps your keys on this device",
  "yes, remove my keys too": "Deletes your keys from this device", "keep list": "Closes this and keeps it",
  "make list": "Makes a new List", "manage lists": "Opens your Lists", "delete list": "Deletes this List",
  "rename list": "Gives this List a new name", "edit profile": "Changes your name, bio and links",
  "view your profile": "Opens your profile", "invite friends": "Shares your invite link", "copy looscidid": "Copies your LooscidID",
  "copy nostr public key": "Copies your public key", "copy key": "Copies the key", "copy npub": "Copies your public key",
  "show key": "Shows the key on screen", "save key": "Keeps this key on this device", "create key": "Makes a new key",
  "create a new key on this device": "Makes a new key here", "i already have a key (last resort)": "Lets you paste your key",
  "i saved my key": "Goes on to the next step", "remove key from this device": "Deletes the key from this device",
  "create a looscidid": "Starts making your LooscidID", "login to your looscidid": "Signs you in", "log in": "Signs you in",
  "login with my nostr signer extension": "Signs in with your extension", "use my nostr signer extension": "Signs in with your extension",
  "use my signer": "Signs in with your signer", "logout": "Signs you out of Looscid", "log out": "Signs you out of Looscid",
  "learn more about rem": "Shows what Rem is and what got synced",
  "set up looscid": "Starts the setup", "continue to setup": "Goes on to setup", "skip intro": "Goes straight to setup",
  "skip, i'm just browsing": "Looks around without signing in", "welcome intro": "Plays the welcome again",
  "change passcode": "Picks a new passcode", "remove passcode": "Turns the passcode off", "lock with passcode": "Locks Looscid with a passcode",
  "lock the dev menu": "Hides the Dev menu again", "dev menu": "Opens tools for developers", "check for updates": "Looks for a newer Looscid",
  "export all settings": "Saves your settings to a file", "export my data": "Saves your data to a file",
  "clear local cache": "Frees space on this device", "delete local data": "Erases Looscid data on this device",
  "reset local profile": "Starts your profile over", "delete all chats": "Erases every chat on this device",
  "clear learned habits": "Forgets what Looscid learned", "forget what cherry knows about my media": "Clears Noctis's media memory",
  "refresh system info": "Reads the system info again", "show version.json": "Shows the build file",
  "play a test sound": "Plays a sound to check volume", "test earcons": "Plays every earcon once", "preview boot chime": "Plays the start sound",
  "preview every pitch cue": "Plays each pitch cue", "preview a keyboard click": "Plays the key sound",
  "preview a command earcon": "Plays the command sound", "preview the delete key": "Plays the Delete key sound",
  "preview the enter key": "Plays the Enter key sound", "preview the space key": "Plays the Space key sound",
  "remove your soundpack": "Goes back to the built-in sounds", "add photo": "Picks a photo to add", "add poll": "Adds a poll to this Dream",
  "add poll to dream": "Adds the poll to your Dream", "add option": "Adds another choice", "add rule": "Adds another rule",
  "remove rule": "Takes this rule off", "add link": "Adds a new link", "attach link": "Adds a link to this Dream",
  "attach: link, location and more": "Shows things you can attach", "insert symbol": "Opens the symbol list",
  "add relay": "Adds this relay", "use default relays": "Goes back to the usual relays", "add shortcut": "Adds a new shortcut",
  "approve dream": "Lets this Dream show", "reject dream": "Keeps this Dream hidden", "delete dream": "Deletes this Dream for good",
  "open deleted dream": "Shows the deleted Dream", "next dream": "Goes to the next Dream", "previous dream": "Goes to the previous Dream",
  "hear dream": "Reads the Dream aloud", "hear thread": "Reads the whole thread aloud", "stop reading aloud": "Stops the voice",
  "show dream": "Shows the hidden Dream", "hide dream": "Hides this Dream again", "show reply": "Shows the hidden reply", "hide reply": "Hides this reply again",
  "show preview": "Shows how it will look", "remove preview": "Takes the link preview off", "full screen": "Fills the screen with it",
  "follow thread": "Alerts you about new replies", "manage followed threads": "Opens your Followed Threads",
  "direct message": "Starts a private chat", "send a message": "Starts a private chat", "new chat": "Starts a new chat",
  "new chat with cherry": "Starts a new Noctis chat", "mark all as read": "Clears every unread mark", "mark all read": "Clears every unread mark",
  "clear all filters": "Shows everything again", "find people in discover": "Goes to Discover to find people",
  "create circle": "Makes the Circle", "share circle": "Shares a link to this Circle", "open circle": "Goes into this Circle",
  "circle settings": "Opens this Circle's settings", "circle admin settings": "Opens admin tools for this Circle",
  "save circle settings": "Saves this Circle's changes", "next: circle rules": "Goes on to the rules", "next: settings": "Goes on to settings",
  "message settings": "Opens chat settings", "accessibility settings": "Opens Accessibility settings",
  "cherry settings: memory, tools and what cherry did": "Opens Noctis's settings", "turn on cherry in intelligence": "Opens Noctis's settings",
  "credits and open source": "Opens the credits", "privacy policy": "Opens the Privacy Policy", "terms": "Opens the Terms",
  "pin as a tab": "Adds it to your tab bar", "unpin this tab": "Takes it off your tab bar", "pin to home": "Shows it on your Home",
  "unpin from home": "Takes it off your Home", "move up": "Moves it one spot up", "move down": "Moves it one spot down",
  "back to the usual order": "Puts the order back", "reset to default order": "Puts the order back", "reset names to default": "Puts the names back",
  "no limit": "Takes the limit off", "screen reader tips (optional)": "Shows tips for screen readers",
  "ask me again: how do you use your device?": "Asks the setup question again", "start the course over": "Clears your course progress",
  "finish the course": "Marks the course as done", "next lesson": "Goes to the next lesson", "previous lesson": "Goes to the previous lesson",
  "all lessons": "Shows every lesson", "try again now": "Tries to connect again", "open the commands page": "Shows every command",
  "open it on github": "Go to GitHub", "source code on github": "Go to GitHub", "looscid on x": "Go to X",
  "report a bug": "Tells Looscid what went wrong", "search": "Finds articles that match", "subscribe to status updates": "Gets alerts when Looscid has problems",
  "showing alerts": "Switches between Alerts and Chats", "showing chats": "Switches between Alerts and Chats",
  "done viewing as others": "Goes back to your own view", "back to links": "Goes back to your links", "invite": "Shares an invite",
  "like": "Adds it to your likes", "unlike": "Takes it off your likes", "follow": "Shows their Dreams in Following",
  "following": "Stops following them", "reply": "Writes a reply", "dream": "Writes a new Dream", "circle": "Makes a new Circle",
  "list": "Makes a new List", "settings": "Opens Settings", "help": "Opens the Help Center", "help center": "Opens the Help Center",
  "send feedback": "Shares what you think", "drafts": "Opens your saved drafts", "looscidid": "Opens your LooscidID settings",
  "collapse thread": "Hides the replies", "expand thread": "Shows the replies", "leave group": "Leaves this group chat", "join group": "Joins this group chat",
  "chats settings": "Opens chat settings", "alerts settings": "Opens alert settings", "chat options": "Shows options for this chat",
  "alert options": "Shows options for this alert", "close menu": "Closes this menu", "dreamor options": "Shows options for this person",
  "read back my reply": "Reads your reply aloud", "read back my dream": "Reads your Dream aloud",
  "ask cherry to write this reply": "Lets Noctis draft it", "ask cherry to write this dream": "Lets Noctis draft it",
  "test the read-aloud voice": "Plays a sample of the voice", "use this pack": "Switches to these sounds", "using your pack": "Keeps these sounds on",
  "go over lesson 1 again": "Starts the course again", "continue to your server": "Opens your server", "opening your server\u2026": "Opens your server",
  "link bluesky": "Connects your Bluesky", "logging in\u2026": "Connects your Bluesky", "checking\u2026": "Checks the ID",
  "suggest alt text": "Lets Noctis describe the photo", "open legal": "Opens the legal pages", "open contact us": "Shows ways to get in touch",
  "status": "Shows if Looscid is working", "clear screen": "Clears the Commandbar output", "sort: latest": "Changes how Dreams are sorted",
};
// Patterns: the first that matches wins. Names with a person, a Circle or a number in them land here.
const LC_TIP_RULES = [
  // Nov 8 2026: Report a problem (js/issues.js), Looscid's own issue tracker.
  [/^report a problem$/, "Shows the report form and the list"], [/^send report$/, "Sends your report"], [/^(agree|agree instead)$/, "Agrees with this report"],
  [/^(disagree|disagree instead)$/, "Disagrees with this report"], [/^take back (agree|disagree)$/, "Takes your vote back"], [/^mod tools$/, "Shows the mod tools for this report"],
  [/^send as looscid mods$/, "Sends it as Looscid mods"], [/^try again$/, "Loads the report list again"],
  [/^move up, /, "Moves this link up the list"], [/^move down, /, "Moves this link down the list"], [/^no limit, /, "Takes the limit off"],
  [/, looscidid, security\b/, "Opens your LooscidID settings"], [/^test the read-aloud voice/, "Plays a sample of the voice"],
  [/, [\d,]+ followers?$/, "Opens their profile"], [/, collapse$/, "Hides the replies"], [/, expand$/, "Shows the replies"],
  [/^[\d,]+ repl(y|ies)$/, "Opens the replies"], [/^[\d,]+ likes?$/, "Shows who liked it"], [/^close .*menu$/, "Closes this menu"],
  [/^(start|continue with) lesson\b/, "Opens this lesson"], [/^link .+ id$/, "Connects it to your LooscidID"], [/^commandbar output\b/, "Shows or hides the output"],
  [/^back to (.+)$/, "Goes to the previous screen"], [/^back\b/, "Goes to the previous screen"],
  [/^close\b/, "Closes this window"], [/^cancel\b/, "Closes without saving"],
  [/^save name for /, "Saves the new name"], [/^save\b/, "Saves your changes"],
  [/^move .+ to top$/, "Moves it to the top"], [/^move .+ up$/, "Moves it one spot up"], [/^move .+ down$/, "Moves it one spot down"],
  [/^preview the .+ pack$/, "Plays a sample of these sounds"], [/^preview .+ from your pack$/, "Plays the sound from your pack"],
  [/^preview /, "Plays the sound once"], [/^play a test sound/, "Plays a sound to check volume"],
  [/^(play|pause) .+ player$|^stop .+ player$/, "Starts or stops the music"], [/^play\b/, "Starts playing"], [/^pause\b/, "Pauses it"],
  [/^copy\b/, "Copies it"], [/^remove .+ login$/, "Takes this sign-in method off"], [/^remove .+ link$/, "Takes this link off your profile"],
  [/^remove relay\b/, "Stops using this relay"], [/^remove shortcut\b/, "Deletes this shortcut"], [/^remove option\b/, "Takes this choice off"],
  [/^remove photo\b/, "Takes this photo off"], [/^permanently remove .+ from history$/, "Deletes it from your history"],
  [/^remove @/, "Takes this person off"], [/^remove .+ from /, "Takes them out"], [/^remove\b/, "Takes it off"],
  [/^delete\b/, "Deletes it for good"], [/^reset all .+ settings$/, "Puts these settings back to default"], [/^reset selected/, "Puts the picked ones back"],
  [/^reset\b/, "Puts it back to default"], [/^undo\b/, "Takes back the last change"],
  [/^unfollow thread\b/, "Stops alerts about new replies"], [/^follow thread\b/, "Alerts you about new replies"],
  [/^unfollow\b/, "Stops following them"], [/^follow\b/, "Shows their Dreams in Following"], [/^following\b/, "Stops following them"],
  [/^unblock\b/, "Lets them reach you again"], [/^block\b/, "Hides them from you everywhere"],
  [/^unlike search\b/, "Takes this search off your likes"], [/^like search\b/, "Saves this search to your likes"],
  [/^unlike\b/, "Takes it off your likes"], [/^like\b/, "Adds it to your likes"],
  [/^approve\b/, "Lets them in"], [/^decline\b/, "Turns down the request"], [/^invite\b/, "Sends them an invite"],
  [/^join the .+ circle$/, "Joins this Circle"], [/^join\b/, "Joins it"], [/^leave\b/, "Leaves it"],
  [/^reply to\b/, "Writes a reply"], [/^tag\b/, "Adds this tag"], [/^insert\b/, "Types it in"], [/^use\b/, "Picks this one"],
  [/^add another\b/, "Adds one more"], [/^add\b/, "Adds it"],
  [/^view .+'s profile$/, "Opens their profile"], [/^member options for /, "Shows options for this member"], [/^admin actions for /, "Shows admin tools for them"],
  [/^more in\b/, "Shows more articles like this"], [/^more, /, "Shows more options"], [/ options$|^options\b/, "Shows more options"],
  [/^open (.+)$/, function (m) { return /^(chats|dreams|settings|getting started)/.test(m[1]) ? "Shows these settings" : "Goes there now"; }],
  [/^show all\b/, "Shows the whole list"], [/^show\b/, "Shows it"], [/^hide\b/, "Hides it"],
  [/^links: /, "Shows all their links"], [/^\d+ followers?$/, "Shows who follows them"], [/^\d+ following$/, "Shows who they follow"],
  [/^lesson \d+/, "Opens this lesson"], [/^suggest alt text/, "Lets Noctis describe the photo"], [/^recipe card: /, "Shows the build details"],
  [/^check(ing)?\b/, "Checks it now"], [/^next\b/, "Goes to the next step"], [/^previous\b/, "Goes to the previous step"],
  [/^skip\b/, "Skips this step"], [/^continue\b/, "Goes on to the next step"], [/^start\b/, "Starts it"], [/^stop\b/, "Stops it"],
  [/^turn (on|off)\b/, "Changes this setting"], [/^find\b/, "Searches for it"], [/^report\b/, "Sends a report"],
  [/^send\b/, "Sends it now"], [/^share\b/, "Shares a link to it"], [/^pin: /, "Changes what to pin"], [/^pin\b/, "Pins it"], [/^unpin\b/, "Unpins it"],
];
const LC_TIP_TABLISTS = [ // what a tab does, by the name of its tab list
  [/main navigation/, function (n, k) { return LC_TIP_NAMES[k] || "Goes to " + n; }],
  [/filter/, function (n, k) { return k === "all" ? "Shows every alert" : "Shows only " + n; }],
  [/feeds/, function (n) { return "Shows the " + n + " feed"; }],
];
function lcTipKey(name) {
  return name.toLowerCase().replace(/[\u25be\ue000-\uf8ff]/g, "").replace(/\s*\(\d[\d,]*\)\s*/g, " ").replace(/\s*,\s*(selected|done|pinned to home|shown on your profile|only you|verified)\b.*$/, "").replace(/\s+/g, " ").trim();
}
/* Toggle buttons (aria-pressed): the hint says what the NEXT tap does, so it flips on every tap (Carter, Nov 1 2026,
   2:46 PM: "The like button Likes this Dream Liked, Unlike this Dream"). The name and VoiceOver's own pressed state
   stay as they are; only the title changes. aria-pressed is watched (lcTipWatch), so the flip lands right after the tap. */
function lcTipToggle(k, cls, on) {
  if (/\bcbx-wrap\b/.test(cls) && /\blikes?\b/.test(k)) return on ? "Unlike this Dream" : "Likes this Dream";
  if (/\bcm-act\b/.test(cls) && /\blikes?\b/.test(k)) return on ? "Unlike this reply" : "Likes this reply";
  if (/^follow(ing)?\b/.test(k) && !/\bthread\b/.test(k)) return on ? "Unfollows them" : "Shows their Dreams in Following";
  if (/^join the .+ circle$/.test(k)) return on ? "Leaves this Circle" : "Joins this Circle";
  if (k === "show key") return on ? "Hides the key again" : "Shows the key as text";
  if (/^(play|stop) .+/.test(k)) return on ? "Stops the player" : "Plays it right here";
  if (/\blid-chip\b/.test(cls)) return on ? "Takes this topic off" : "Adds this topic";
  if (/^\d+ (hour|hours|day|days)$/.test(k)) return "Sets how long the poll runs";
  return null;
}
function lcTipFor(el, name) {
  const tag = el.tagName.toLowerCase(), role = el.getAttribute("role") || "";
  if (tag === "a" && role !== "button" && role !== "tab") {
    const raw = (el.getAttribute("href") || "").trim();
    // A link that only runs code ("#"): the policy links go to that page; any other acts like a button, so it gets a button's hint.
    if (el.hasAttribute("data-policy-link") && (raw === "#" || /^javascript:/i.test(raw))) return "Goes to " + name;
    if (raw !== "#" && !/^javascript:/i.test(raw)) return lcTipPlace(el);
  }
  const k = lcTipKey(name); if (!k) return null;
  const cls = String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || "");
  if (role === "tab") {
    const tl = el.closest('[role="tablist"]'), tln = tl ? lcTipKey(tl.getAttribute("aria-label") || "") : "";
    for (let i = 0; i < LC_TIP_TABLISTS.length; i++) if (LC_TIP_TABLISTS[i][0].test(tln)) return LC_TIP_TABLISTS[i][1](name.replace(/\s*\(\d[\d,]*\)\s*/g, " ").trim(), k);
    return k === "all" ? "Shows everything" : "Shows " + name.replace(/\s*\(\d[\d,]*\)\s*/g, " ").trim();
  }
  const pressed = el.getAttribute("aria-pressed");
  if (pressed === "true" || pressed === "false") { const t = lcTipToggle(k, cls, pressed === "true"); if (t) return t; }
  if (/\blc-cmds-run\b/.test(cls)) return "Runs this command";
  if (/\blc-pick\b/.test(cls)) return "Shows the choices";
  if (Object.prototype.hasOwnProperty.call(LC_TIP_NAMES, k)) return LC_TIP_NAMES[k];
  for (let i = 0; i < LC_TIP_RULES.length; i++) {
    const m = LC_TIP_RULES[i][0].exec(k);
    if (m) return typeof LC_TIP_RULES[i][1] === "function" ? LC_TIP_RULES[i][1](m) : LC_TIP_RULES[i][1];
  }
  const first = name.replace(/[\ue000-\uf8ff]/g, "").split(/\s*,\s+|\s*\u25be|\.\s/)[0].replace(/\s*\([^)]*\)\s*$/, "").trim();
  if (/\blmenu-btn\b/.test(cls) || el.getAttribute("aria-haspopup") === "menu" || el.getAttribute("aria-haspopup") === "listbox") return "Shows the choices";
  if (/\blc-reset\b/.test(cls)) return "Puts these settings back to default";
  if (/\blc-create-opt\b/.test(cls)) return "Makes a new " + first;
  if (el.hasAttribute("aria-expanded")) return el.getAttribute("aria-expanded") === "true" ? "Hides what's inside" : "Shows what's inside";
  if (/\b(mitem|lc-i27-row|lc-ios-row|lc-cat)\b/.test(cls)) return first;
  if (el.getAttribute("aria-haspopup") === "dialog" || el.getAttribute("aria-haspopup") === "true") return "Opens " + first;
  return "Opens " + first;
}
function lcTipStamp() {
  if (typeof document === "undefined" || !document.body) return;
  document.querySelectorAll('button, [role="button"], [role="tab"], a[href]').forEach(function (el) {
    const role = el.getAttribute("role");
    if (role && role !== "button" && role !== "tab") return; // switches, checkboxes, radios, menu items keep VoiceOver's own words
    if (el.hasAttribute("title") && !el.hasAttribute("data-lctip")) return; // a title written in the code stays
    if (el.getAttribute("data-lctip") === "off") return;
    const name = lcTipName(el);
    let tip = name ? lcTipFor(el, name) : null; // with no name, a title would become the name, so none
    if (tip && tip.replace(/[^a-z0-9]/gi, "").toLowerCase() === name.replace(/[^a-z0-9]/gi, "").toLowerCase()) tip = null;
    if (!tip) { if (el.hasAttribute("data-lctip")) { el.removeAttribute("title"); el.removeAttribute("data-lctip"); } return; }
    if (el.getAttribute("title") !== tip) { el.setAttribute("title", tip); el.setAttribute("data-lctip", "1"); }
  });
}
function lcTipSoon() { if (Looscid.LC_TIP_RAF) return; Looscid.LC_TIP_RAF = requestAnimationFrame(function () { Looscid.LC_TIP_RAF = 0; lcTipStamp(); }); }
function lcTipWatch() {
  if (Looscid.LC_TIP_MO || typeof MutationObserver === "undefined") return;
  Looscid.LC_TIP_MO = new MutationObserver(lcTipSoon);
  // Names change ("Follow" to "Following", counts), so text and labels are watched too, and aria-pressed, so a toggle's hint
  // flips on every tap (Like / Unlike this Dream). Not title itself: that would loop.
  Looscid.LC_TIP_MO.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-label", "aria-labelledby", "href", "role", "aria-expanded", "aria-pressed"] });
  lcTipStamp();
}
Object.assign(Looscid, { lcTipStamp, lcTipFor, lcTipName, lcTipPlace, lcTipToggle });
// Commands and Cherry: every braille-style action (queue 4g).
function lcBrIntent(raw) {
  const n = lcNorm(raw); let m;
  const T = "(?:braille style|button style|button style on braille|braille button style|braille label|custom braille label|custom label)";
  const sel = function (style) { return { say: lcBrSelect(style, true), go: "braille" }; };
  const res = function (r, go) { return r.err ? { err: r.err } : { say: r.ok + ".", go: go || "braille" }; };
  if (n === "undo") { if (!Looscid.LC_BR_NOTICE || !Looscid.LC_BR_NOTICE.undo) return null; return res(lcBrUndo()); }
  if (new RegExp("^(?:list )?" + T + "s?$|^braille styles$|^button styles$").test(n)) {
    const list = lcBrList();
    return { say: "Button style on braille: " + lcBrStyleLabel(Looscid.A11Y_NOW.brailleStyle) + ". Styles: BrailleNote (edbt), iPhone (btn), Android (edbt)" + list.map(function (x) { return ", Custom (" + x.name + ")"; }).join("") + ". Short roles on braille is " + (Looscid.A11Y_NOW.brailleRoles !== false ? "on" : "off") + "." };
  }
  if ((m = new RegExp("^(?:new|add|create|save) " + T + " (.+)$").exec(n))) return res(lcBrCreate(m[1]));
  if ((m = new RegExp("^rename " + T + " (.+?) to (.+)$").exec(n)) || (m = /^rename (\S+) to (\S+)$/.exec(n))) { const e = lcBrFind(m[1]); if (!e) return { err: "No custom style called \u201c" + m[1] + "\u201d." }; return res(lcBrRename(e.id, m[2])); }
  if ((m = new RegExp("^(?:delete|remove) " + T + " (.+)$").exec(n))) { const e = lcBrFind(m[1]); if (!e) return { err: "No custom style called \u201c" + m[1] + "\u201d." }; const r = lcBrDelete(e.id); return r.err ? { err: r.err } : { say: "Deleted " + e.name + ". Say undo to bring it back.", go: "braille" }; }
  if ((m = new RegExp("^edit " + T + "(?: (.+))?$").exec(n))) {
    const e = m[1] ? lcBrFind(m[1]) : lcBrList().find(function (x) { return "c:" + x.id === Looscid.A11Y_NOW.brailleStyle; });
    if (!e) return { err: m[1] ? "No custom style called \u201c" + m[1] + "\u201d." : "Pick a custom style first." };
    lcSet({ brailleStyle: "c:" + e.id }); try { sessionStorage.setItem("looscid_br_focus", "field"); } catch (x) {}
    return { say: "Editing " + e.name + ". Type the new name and press Enter to save, or clear it to delete.", go: "braille" };
  }
  if ((m = /^(?:view |show |list )?past names(?: (?:for|of))?(?: (.+))?$/.exec(n))) {
    const e = m[1] ? lcBrFind(m[1]) : lcBrList().find(function (x) { return "c:" + x.id === Looscid.A11Y_NOW.brailleStyle; });
    if (!e) return { err: m[1] ? "No custom style called \u201c" + m[1] + "\u201d." : "Pick a custom style first, or say past names and its name." };
    try { sessionStorage.setItem("looscid_br_past", e.id); } catch (x) {}
    const h = e.history || [];
    return { say: h.length ? "Past names for " + e.name + ": " + h.map(function (p) { return p.name + ", added on " + lcBrDate(p.at); }).join("; ") + "." : e.name + " has no past names yet.", go: "braille" };
  }
  if ((m = /^use past name (.+?) (?:for|on) (.+)$/.exec(n))) { const e = lcBrFind(m[2]); if (!e) return { err: "No custom style called \u201c" + m[2] + "\u201d." }; const i = (e.history || []).findIndex(function (p) { return p.name.toLowerCase() === m[1].trim(); }); if (i < 0) return { err: e.name + " has no past name \u201c" + m[1] + "\u201d." }; return res(lcBrUsePast(e.id, i)); }
  if ((m = /^(?:remove|forget|permanently remove) past name (.+?) (?:from|for) (.+?)(?: history)?$/.exec(n))) { const e = lcBrFind(m[2]); if (!e) return { err: "No custom style called \u201c" + m[2] + "\u201d." }; const i = (e.history || []).findIndex(function (p) { return p.name.toLowerCase() === m[1].trim(); }); if (i < 0) return { err: e.name + " has no past name \u201c" + m[1] + "\u201d." }; return res(lcBrForget(e.id, i)); }
  if ((m = new RegExp("^(?:set |use |select |choose |pick )?" + T + "(?: to)? (.+)$").exec(n))) {
    const v = m[1].trim();
    if (/^(braillenote|braille note|keysoft|humanware)$/.test(v)) return sel("braillenote");
    if (/^(iphone|ios|btn|apple)$/.test(v)) return sel("iphone");
    if (/^(android|edbt|talkback)$/.test(v)) return sel("android");
    const e = lcBrFind(v.replace(/^custom /, "")); if (e) return sel("c:" + e.id);
    return { err: "No style called \u201c" + v + "\u201d. Say new braille style " + v + " to save it." };
  }
  return null;
}
// Settings > Sounds (was Audio; storage keys and page ids unchanged). Pitch cues live in Verbosity.
const LC_AUDIO_CATS = [
  { id: "volume", page: "settings_audio_volume", l: "Volume, focus, keyboard and command earcons", sub: "Earcons on or off, master volume, a sound on every swipe, a click per key, a sound per command", keys: ["earcons", "earconVolume", "earconFocus", "keyClicks", "cmdSounds", "earconsOnSilent"] },
  { id: "pack", page: "settings_audio_pack", l: "Soundpacks", sub: "Looscid, Looscid OS classic, Insomnia, Hyper Synth, Soft Blips, Soundvault or your own", keys: ["soundPack", "nexosBoot"] },
  { id: "events", page: "settings_audio_events", l: "Event earcons", sub: "Send, like, new Dream, error, feed switch, with previews", keys: ["ev_send", "ev_like", "ev_newDream", "ev_error", "ev_feed"] },
  // Nov 9 2026 (Carter, 9:36 PM: "alerts should also have their own settings and alert ear cons ... you should also be able to
  // manage them from another screen too"): Alerts, the alert sound and each kind of alert's sound. It's the same switches as
  // Alerts' own Alert sounds section (LcAlertSounds), so a change on one screen shows on the other.
  { id: "alerts", page: "settings_audio_alerts", l: "Alerts", sub: "The alert sound and a sound for each kind of alert, the same switches as in Alerts", keys: ["ev_alert"] },
  { id: "haptics", page: "settings_audio_haptics", l: "Music and haptics", sub: "Ducking, haptics", keys: ["ducking", "haptics"] },
];
Looscid.LC_AUDIO_CATS = LC_AUDIO_CATS;
const LC_AUDIO_KEYPAGE = {};
Looscid.LC_AUDIO_KEYPAGE = LC_AUDIO_KEYPAGE;
 LC_AUDIO_CATS.forEach(function (c) { c.keys.forEach(function (k) { LC_AUDIO_KEYPAGE[k] = c.page; }); });
// Settings > Keyboard shortcuts: the built-in list, plus your own.
const LC_BUILTIN_KEYS = [
  ["Control+K or Command+K", "Open Commandbar, anywhere"], ["Escape", "Close Commandbar, a menu or a dialog"],
  ["Left and Right arrows, Home, End", "Move between tabs, like feeds, Alerts tabs and Screen reader sections"], ["Page Up and Page Down", "Previous and next feed"],
  ["Up and Down arrows in Commandbar", "Your earlier commands"], ["Enter", "Run a command, or send when Enter = Send is on"],
  ["Left and Right arrows in Reading mode", "Previous and next Dream"],
];
Looscid.LC_BUILTIN_KEYS = LC_BUILTIN_KEYS;
function lcKeyName(e) {
  const k = e.key; if (!k || /^(Control|Shift|Alt|Meta|Dead|Unidentified)$/.test(k)) return null;
  const parts = []; if (e.ctrlKey) parts.push("Control"); if (e.altKey) parts.push("Alt"); if (e.shiftKey) parts.push("Shift"); if (e.metaKey) parts.push("Command");
  const key = k.length === 1 ? k.toUpperCase() : k; parts.push(key === " " ? "Space" : key); return parts.join("+");
}
// Settings > Settings backup: export and import every setting as one JSON file; reset all.
/* Build 151 (#75, 2three1y Oct 11 5:16 PM "Yes"; Spring's Tab Bar page as a layout idea only): Settings > Tab Bar.
   Each tab can be shown or hidden and moved up or down; tabs you pinned on the feed (#54) can be added as custom tabs.
   More is always last, so Settings is always one tap away. Stored as looscid_tabbar: { order, hide, show }. */
const LC_TABBAR_KEY = "looscid_tabbar";
const LC_TABBAR_BASE = [{ id: "feed", l: "Home" }, { id: "discover", l: "Discover" }, { id: "create", l: "Create" }, { id: "alerts", l: "Inbox" }]; // Round 7.17 (#149): Alerts is Inbox
function lcTabBarCfg() { const v = lcJsonLs(LC_TABBAR_KEY, {}) || {}; return { order: Array.isArray(v.order) ? v.order.map(String) : [], hide: Array.isArray(v.hide) ? v.hide.map(String) : [], show: Array.isArray(v.show) ? v.show.map(String) : [] }; }
function lcTabBarAll() {
  const cfg = lcTabBarCfg();
  const all = LC_TABBAR_BASE.map(function (t) { return { id: t.id, l: t.l, custom: false }; }).concat(lcPins().map(function (p) { return { id: lcPinId(p), l: p.label, custom: true, pin: p }; }));
  const byId = {}; all.forEach(function (t) { byId[t.id] = t; });
  const out = []; cfg.order.forEach(function (id) { if (byId[id] && out.indexOf(byId[id]) < 0) out.push(byId[id]); });
  all.forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); });
  out.forEach(function (t) { t.on = t.custom ? cfg.show.indexOf(t.id) >= 0 : cfg.hide.indexOf(t.id) < 0; });
  return out;
}
function lcTabBarVisible() { return lcTabBarAll().filter(function (t) { return t.on; }); }
function lcTabBarSave(list) {
  const v = { order: list.map(function (t) { return t.id; }), hide: list.filter(function (t) { return !t.custom && !t.on; }).map(function (t) { return t.id; }), show: list.filter(function (t) { return t.custom && t.on; }).map(function (t) { return t.id; }) };
  try { localStorage.setItem(LC_TABBAR_KEY, JSON.stringify(v)); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:tabbar"));
}
// Show or hide one tab. At least one tab besides More stays on. Returns what to say.
function lcTabBarToggle(id) {
  const list = lcTabBarAll(), t = list.find(function (x) { return x.id === id; }); if (!t) return "";
  if (t.on && list.filter(function (x) { return x.on; }).length <= 1) return "Keep at least one tab on besides Profile.";
  t.on = !t.on; lcTabBarSave(list); return t.l + (t.on ? " shows in the tab bar." : " is hidden from the tab bar.");
}
// Move one tab up (-1) or down (+1). Returns the new position (1 is first), or 0 when it can't move.
function lcTabBarMove(id, d) {
  const list = lcTabBarAll(), i = list.findIndex(function (x) { return x.id === id; }), j = i + d;
  if (i < 0 || j < 0 || j >= list.length) return 0;
  const t = list[i]; list[i] = list[j]; list[j] = t; lcTabBarSave(list); return j + 1;
}
function useTabBarTick() { const [, f] = useState(0); useEffect(function () { const h = function () { f(function (x) { return x + 1; }); };
  const ev = ["looscid:tabbar", "looscid:pins", "looscid:feed", "looscid:pms"]; ev.forEach(function (e) { window.addEventListener(e, h); });
  return function () { ev.forEach(function (e) { window.removeEventListener(e, h); }); }; }, []); }
Object.assign(Looscid, { LC_TABBAR_KEY, lcTabBarAll, lcTabBarVisible, lcTabBarToggle, lcTabBarMove, useTabBarTick });
/* Build 152 prep (#98): the order of the tabs on profiles (yours and everyone's), set in Settings, Profile Tabs with plain
   Move up and Move down buttons like the Tab Bar. Stored as looscid_profile_tabs: { order } and in the settings backup.
   Liked: on yours everything you liked, on others' only the Dreams of yours they liked. Round 7.2: Mutual likes is gone
   (it was a smaller copy of Liked); a saved order or a backup that still lists "mutual" loads, and that id is skipped. */
const LC_PROFILE_TABS_KEY = "looscid_profile_tabs";
const LC_PROFILE_TABS = [{ id: "dreams", l: "Dreams" }, { id: "replies", l: "Replies" }, { id: "circles", l: "Circles", sub: "The Circles you own and are a member of; on others' only the ones they show" }, { id: "redreams", l: "Redreams" }, { id: "media", l: "Media" },
  { id: "liked", l: "Liked", sub: "On your profile everything you liked; on others' only the Dreams of yours they liked" },
  { id: "lists", l: "Lists", sub: "Your Lists on your profile; on others' only the ones they show" },
  // Round 7.33: Followed Threads, after Lists.
  { id: "threads", l: "Followed Threads", sub: "The threads you follow; others see them only when Show followed threads on my profile is on, in Privacy & Security, What's on my profile" }, { id: "about", l: "About" }];
function lcProfileTabsAll() {
  const v = lcJsonLs(LC_PROFILE_TABS_KEY, {}) || {}, order = Array.isArray(v.order) ? v.order.map(String) : [], out = [];
  order.forEach(function (id) { const t = LC_PROFILE_TABS.find(function (x) { return x.id === id; }); if (t && out.indexOf(t) < 0) out.push(t); });
  // Round 13 (QA round 12): a tab newer than your saved order (Circles, build 152) goes in its usual place, right after the
  // tab it follows in the usual order (Circles after Replies), not at the end; your other tabs keep your order.
  LC_PROFILE_TABS.forEach(function (t, i) { if (out.indexOf(t) >= 0) return; let at = 0;
    for (let k = i - 1; k >= 0; k--) { const j = out.indexOf(LC_PROFILE_TABS[k]); if (j >= 0) { at = j + 1; break; } }
    out.splice(at, 0, t); });
  return out;
}
// Sort a profile's [id, label] tabs by your order.
function lcProfileTabsSort(tabs) { const ids = lcProfileTabsAll().map(function (t) { return t.id; }); return tabs.slice().sort(function (a, b) { return ids.indexOf(a[0]) - ids.indexOf(b[0]); }); }
// Move one profile tab up (-1) or down (+1). Returns the new position (1 is first), or 0 when it can't move.
function lcProfileTabsMove(id, d) {
  const list = lcProfileTabsAll(), i = list.findIndex(function (x) { return x.id === id; }), j = i + d;
  if (i < 0 || j < 0 || j >= list.length) return 0;
  const t = list[i]; list[i] = list[j]; list[j] = t;
  try { localStorage.setItem(LC_PROFILE_TABS_KEY, JSON.stringify({ order: list.map(function (x) { return x.id; }) })); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:profiletabs")); return j + 1;
}
function lcProfileTabsReset() { try { localStorage.removeItem(LC_PROFILE_TABS_KEY); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:profiletabs")); }
function useProfileTabsTick() { const [, f] = useState(0); useEffect(function () { const h = function () { f(function (x) { return x + 1; }); };
  window.addEventListener("looscid:profiletabs", h); return function () { window.removeEventListener("looscid:profiletabs", h); }; }, []); }
Object.assign(Looscid, { LC_PROFILE_TABS_KEY, lcProfileTabsAll, lcProfileTabsSort, lcProfileTabsMove, lcProfileTabsReset, useProfileTabsTick });
const LC_EXPORT_KEYS = [A11Y_KEY, LC_SETTINGS_KEY, "looscid_braille_styles", "looscid_theme", "looscid_ai_prefs", "looscid_cherry_attrib", "looscid_music", "looscid_alerts_tab", "looscid_show_friends", "looscid_term_output_open", "looscid_topics",
  // Round 6.5.2: Cherry's Your History (chats and which are pinned). Added at the end, so older backups still import.
  "looscid_cherry_chats",
  // Round 6.6: whether the More menu's Projects section is open. Added at the end, so older backups still import.
  "looscid_more_projects_open",
  // Build 147: whether a profile's More is open and the Redreams tab's Show choice. Added at the end, so older backups still import.
  // What you liked (looscid_liked) is your data, like looscid_dreams, so it isn't here. Round 7.6: "looscid_liked_public" (the
  // removed Privacy "Liked tab" switches) is no longer exported or imported; an old backup that has it imports without it.
  "looscid_profile_more_open", "looscid_profile_rd_show", "looscid_circles_shown", "looscid_circles_highlight",
  // Build 149: the profile Media tab's Show choice (Images, Videos or Both). Added at the end, so older backups still import.
  "looscid_profile_media_show",
  // Build 150: the Circles you made (looscid_circles). Added at the end, so older backups still import; a backup without it changes none.
  "looscid_circles",
  // Build 151 (#54): pinned feed tabs, Federated's tab and networks, Sort on For You and Following, For You's Show following,
  // and whether Dreams from around you is on (with its rough area). Added at the end, so older backups still import.
  "looscid_feed_pins", "looscid_fed_sub", "looscid_fed_networks", "looscid_feed_sort", "looscid_foryou_following", "looscid_fed_local",
  // Build 151 (#75): Settings > Tab Bar (which tabs show and their order). Added at the end, so older backups still import.
  "looscid_tabbar",
  // Build 151 (#74): threads you follow (Subscribe to thread). Added at the end, so older backups still import.
  "looscid_thread_subs",
  // Build 152 prep (#98): the order of profile tabs. Added at the end, so older backups still import.
  "looscid_profile_tabs",
  // Build 152 prep (#99): pinned Dreams, muted conversations and Not interested. Added at the end, so older backups still import.
  "looscid_pinned_dreams", "looscid_muted_threads", "looscid_not_interested",
  // Build 152 prep (#99, part 4b): your Lists. Added at the end, so older backups still import; an import adds to yours.
  "looscid_lists",
  // Round 7.33: Show followed threads on my profile. Added at the end, so older backups still import.
  "looscid_show_threads",
  // Round 7.37 (#176): Settings Order (Default, Alphabetical or Custom) and your own order. Added at the end, so older backups still import.
  "looscid_settings_order_mode", "looscid_settings_order",
  // Nov 1 2026: Custom character limits (Customization, Dreaming). Added at the end, so older backups still import.
  "looscid_char_limits",
  // Nov 8 2026: For You topics (and Only my topics). Added at the end, so older backups still import.
  "looscid_foryou_topics",
  // Nov 9 2026: what Not interested learned (same Dreamor, hashtags, words). Added at the end, so older backups still import.
  "looscid_not_interested_info"];
Looscid.LC_EXPORT_KEYS = LC_EXPORT_KEYS;
function lcExportSettings() {
  const o = { app: "Looscid", kind: "settings", version: LOOSCID_VERSION, exported: new Date().toISOString(), settings: {} };
  LC_EXPORT_KEYS.forEach(function (k) { try { const v = localStorage.getItem(k); if (v !== null) o.settings[k] = v; } catch (e) {} });
  return o;
}
function lcDownloadSettings() {
  const o = lcExportSettings(), blob = new Blob([JSON.stringify(o, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob), el = document.createElement("a"); el.href = url; el.download = "looscid-settings.json"; document.body.appendChild(el); el.click(); el.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  window.__lcLastExport = o; return o;
}
// LooscidID link flow + Privacy > Permissions share this switch ("Let people find me by this").
const LC_FIND_KEY = { nostr: "findNostr", activitypub: "findMastodon", atproto: "findBluesky", pubky: "findPubky" };
Looscid.LC_FIND_KEY = LC_FIND_KEY;
/* Nov 9 2026 (Carter approved item 1): in Login methods, "find me by this" is one line now, with a real link to its one home,
   Privacy & Security, Permissions, Discoverability. The same saved setting (findNostr...), so it never disagrees. */
function LcFindMeLine({ provider }) {
  useA11yNow();
  const k = LC_FIND_KEY[provider]; if (!k) return null;
  const on = !!Looscid.A11Y_NOW[k];
  return lh('p', { className: "lid-help lc-findme-line", id: "findme-line-" + provider }, "People can find you by it: " + (on ? "On" : "Off") + ". ",
    lh('a', { className: "lc-link", id: "findme-link-" + provider, href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_privacy") : "#") + "/Permissions",
      onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); if (Looscid.lcOpenPrivSec) Looscid.lcOpenPrivSec("perm"); Looscid.LC_SETTINGS_BACK = null;
        if (Looscid.LC_NAV) Looscid.LC_NAV("settings_privacy");
        let n = 0; const t = setInterval(function () { n++; const el = document.getElementById("set-" + k); if (el && el.offsetParent !== null) { clearInterval(t); el.focus(); } else if (n > 30) clearInterval(t); }, 80); } }, "Change who can find me"));
}
function LcFindMeSwitch({ provider }) {
  useA11yNow();
  const k = LC_FIND_KEY[provider]; if (!k) return null;
  const what = { nostr: "this npub", activitypub: "this fediverse username", atproto: "this Bluesky handle", pubky: "this Pubky key" }[provider];
  return lh('div', { className: "lc-findme" },
    lh(A11ySwitch, { id: "findme-" + provider, label: "Let people find me by this", on: !!Looscid.A11Y_NOW[k], onToggle: function () { const p = {}; p[k] = !Looscid.A11Y_NOW[k]; lcSet(p); announce("Find me by " + what + ": " + (p[k] ? "on" : "off") + "."); },
      desc: "People can find your Looscid profile by searching " + what + ". Off by default. You can change this anytime in Settings, Privacy & Security, Permissions." }));
}
function LcUndoBar({ undo }) {
  const ref = useRef(null);
  useEffect(function () { if (ref.current) ref.current.focus(); }, [undo.id]);
  return lh('div', { className: "lc-undo", role: "region", "aria-label": "Undo send" },
    lh('p', { className: "lc-undo-t" }, undo.what + " sends in " + undo.secs + " seconds."),
    lh('button', { ref: ref, type: "button", className: "btn bp lc-btn", onClick: function () { undo.cancel(); } }, "Undo"));
}
/* Touch-style settings (Carter, Oct 30 2026 7:42 PM, "Yea to all"): every on/off setting is a real checkbox, read
   "Haptics, checkbox, checked" like a braille notetaker's options, not a switch. Same id, same saved key, same onToggle.
   Enter flips it too (Space already does). A checkbox that can't be used stays focusable, is aria-disabled and says why.
   Its new state is said by the checkbox itself, so announce() skips a matching "X on." for it (LC_FOCUS_SAYS). */
function A11ySwitch({ id, label, desc, on, onToggle, soon, locked }) {
  const off = soon || locked;
  return lh('div', { className: "lc-row lc-cbrow" + (soon ? " lc-soon" : "") },
    lh('label', { className: "lc-sw lc-cb", htmlFor: id },
      lh('span', { className: "lc-sw-l" }, label),
      soon ? lh('span', { className: "lc-sw-v", "aria-hidden": "true" }, "Soon") : null,
      lh('input', { id: id, type: "checkbox", className: "lc-cb-in", checked: !!on, "aria-disabled": off ? "true" : undefined,
        onClick: function (e) { if (off) e.preventDefault(); },
        onChange: function () { if (off) return; Looscid.LC_FOCUS_SAYS = { at: Date.now(), id: id }; if (onToggle) onToggle(); },
        onKeyDown: function (e) { if (e.key === "Enter" && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); if (!off) e.currentTarget.click(); } } })),
    // Round 6 (2three1y): no line after each switch. Only a switch that can't be used says why, as plain text.
    desc && off ? lh('p', { id: id + "-d", className: "lc-desc" }, desc) : null);
}

/* Touch-style settings (Carter, Oct 30 2026 7:42 PM, "Yea to all", on for everyone): on every Settings page the rows are one
   list you can walk with the keyboard, like a braille notetaker's options menu.
   - Down / Up arrow: next / previous row. At the ends nothing moves and "Bottom" or "Top" is said (#looscid-live).
   - Home / End: first / last row. Typing a letter or number jumps to the next row that starts with it (again for the next one).
   - Enter: activates, and flips a checkbox too. Escape or Backspace: Back, to the row you came from.
   A group of radio buttons is one row (Left and Right still pick inside it); a slider keeps Left and Right for its value.
   Tab still moves through every control as before. Nothing happens while you type in a text box, or inside an open menu
   or dialog, and the page's own keys (Search, menus) come first. */
function lcSetNavName(el) {
  let t = "";
  if (el.type === "radio" && !el.closest(".lc-picker")) { const fs = el.closest("fieldset"), lg = fs && fs.querySelector("legend"); if (lg) t = lg.textContent; }
  const lb = el.getAttribute("aria-labelledby");
  if (!t && lb) t = lb.split(/\s+/).map(function (x) { const n = document.getElementById(x); return n ? n.textContent : ""; }).join(" ");
  if (!t) t = el.getAttribute("aria-label") || (el.labels && el.labels[0] ? el.labels[0].textContent : "") || el.textContent || "";
  return lcUsStrip(String(t)).replace(/^[^A-Za-z0-9]+/, "").trim().toLowerCase();
}
function lcSetNavRows(root) {
  const picker = root.classList.contains("lc-picker"), out = [], radios = {};
  root.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, [tabindex="0"]').forEach(function (el) {
    // The page's own rows only: not its header (Back, title), and not the tab bar and site footer that sit at its end.
    if (el.disabled || el.closest('.hdr, .lc-footer-box, [hidden], [role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"]')) return;
    if (!el.getClientRects().length) return;
    if (el.type === "radio" && el.name && !picker) {
      if (radios[el.name] != null) { if (el.checked) out[radios[el.name]] = el; return; }
      radios[el.name] = out.length;
    }
    out.push(el);
  });
  return out;
}
function lcSetNavRoot(a) {
  const pg = Looscid.LC_PAGE_NOW || "";
  if (!(pg === "settings" || pg.indexOf("settings_") === 0) || !a || !a.closest) return null;
  const main = document.getElementById("main-content");
  if (!main || !main.contains(a)) return null;
  return a.closest(".lc-picker") || a.closest(".pg");
}
function lcSetNavKey(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const a = document.activeElement, root = lcSetNavRoot(a);
  if (!root || a.closest('[role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"], [role="tablist"], [role="grid"]')) return;
  const tag = a.tagName, ty = String(a.type || "").toLowerCase(), k = e.key;
  // A one-line text box (Search, a name) keeps every key for typing; only Down and Up leave it for the next or previous row
  // (its own handler, like Search's results, goes first). Number, date and time boxes keep their arrows.
  const oneLine = tag === "INPUT" && ["text", "search", "email", "url", "tel", "password"].indexOf(ty) >= 0;
  if (oneLine && k !== "ArrowDown" && k !== "ArrowUp") return;
  if (!oneLine && (tag === "TEXTAREA" || tag === "SELECT" || a.isContentEditable || (tag === "INPUT" && ["checkbox", "radio", "range", "button", "submit", "reset"].indexOf(ty) < 0))) return;
  const rows = lcSetNavRows(root);
  if (!rows.length) return;
  const inHdr = !!a.closest(".hdr");
  let i = rows.indexOf(a);
  if (i < 0 && ty === "radio" && a.name) i = rows.findIndex(function (r) { return r.type === "radio" && r.name === a.name; });
  const go = function (n) { e.preventDefault(); const r = rows[n]; if (r) { try { r.focus(); } catch (x) {} } };
  if (k === "ArrowDown" || k === "ArrowUp") {
    if (i < 0 && !inHdr) return;
    const n = k === "ArrowDown" ? i + 1 : (i < 0 ? -1 : i - 1);
    if (n >= rows.length) { e.preventDefault(); announce("Bottom", "essential"); return; }
    if (n < 0) { e.preventDefault(); announce("Top", "essential"); return; }
    return go(n);
  }
  if ((k === "Home" || k === "End") && ty !== "range") return go(k === "Home" ? 0 : rows.length - 1);
  if (k === "Enter" && ty === "checkbox") { e.preventDefault(); a.click(); return; }
  if ((k === "Escape" || k === "Backspace") && !root.classList.contains("lc-picker")) {
    const back = root.querySelector('.hdr button[data-lc-al="Back"], .hdr button[aria-label="Back"], .hdr button.bi');
    if (back) { e.preventDefault(); back.click(); }
    return;
  }
  if (k.length === 1 && /[A-Za-z0-9]/.test(k)) {
    const c = k.toLowerCase();
    for (let s = 1; s <= rows.length; s++) {
      const r = rows[((i < 0 ? -1 : i) + s + rows.length) % rows.length];
      if (lcSetNavName(r).charAt(0) === c) { e.preventDefault(); try { r.focus(); } catch (x) {} return; }
    }
  }
}
if (!Looscid.LC_SETNAV_ON) { Looscid.LC_SETNAV_ON = true; document.addEventListener("keydown", lcSetNavKey); }
Object.assign(Looscid, { lcSetNavRows, lcSetNavName, lcSetNavKey });
// Which More-menu item each Settings screen belongs to (Back returns there, focus on that item).
const SETTINGS_MENU_ITEM = {
  settings_account: ["settings", "LooscidID"], settings_notifications: ["settings", "Alerts"], settings_privacy: ["settings", "Privacy & Security"], settings_rem: ["settings", "LooscidID"],
  settings_customizability: ["settings", "Customization"], settings_accessibility: ["settings", "Accessibility"], settings_intelligence: ["settings", "Noctis"], settings_about: ["about", "About Looscid"],
  settings_audio: ["settings", "Earcons"], settings_apps: ["settings", "General"], settings_messages: ["settings", "Privacy & Security"], settings_general: ["settings", "General"],
  settings_a11y_sr: ["settings", "Accessibility"], settings_a11y_vision: ["settings", "Accessibility"], settings_a11y_hearing: ["settings", "Accessibility"],
  settings_a11y_motion: ["settings", "Accessibility"], settings_a11y_motor: ["settings", "Accessibility"], settings_a11y_terminal: ["settings", "Accessibility"],
  terms: ["about", "Terms"], privacy: ["about", "Privacy"], guidelines: ["about", "Community rules"], feedback: ["about", "Send Feedback"],
  // Round 7.14: your profile is a tab and Liked is a tab on it, so neither goes Back into a menu anymore.
  nexos_apps: ["settings", "Apps"],
};
Looscid.SETTINGS_MENU_ITEM = SETTINGS_MENU_ITEM;
/* Round 7.37 (#176): a page one level down (General, Keyboard; Customization, Tab Bar; Accessibility, Vision...) opened
   straight from Search, Commandbar or a link goes Back up one level, like iOS: to its parent page, on the row for it. */
const SETTINGS_PARENT = {
  settings_keyboard: ["settings_general", "set-gen-keyboard"], settings_backup: ["settings_account", "lid-row-backup"], settings_labs: ["settings_general", "set-gen-labs"],
  settings_updates: ["settings_general", "set-gen-updates"], settings_a11y_terminal: ["settings_general", "set-gen-commandbar"],
  // Nov 8 2026: Cherry's settings live in Customization now, so Back from them goes there, onto the Cherry row.
  settings_intelligence: ["settings_customizability", "lc-cz-cats-cherry"],
  settings_tabs: ["settings_customizability", "lc-cz-cats-tabs"], settings_tabbar: ["settings_customizability", "lc-cz-cats-tabs"], settings_profiletabs: ["settings_customizability", "lc-cz-cats-tabs"], settings_cz_order: ["settings_customizability", "lc-cz-cats-order"],
  settings_cz_theme: ["settings_customizability", "lc-cz-cats-theme"], settings_cz_feeds: ["settings_customizability", "lc-cz-cats-feeds"], settings_cz_menu: ["settings_customizability", "lc-cz-cats-menu"],
  settings_cz_posting: ["settings_customizability", "lc-cz-cats-posting"], settings_cz_media: ["settings_customizability", "lc-cz-cats-media"],
  settings_a11y_sr: ["settings_accessibility", "lc-a11y-cats-sr"], settings_a11y_vision: ["settings_accessibility", "lc-a11y-cats-vision"], settings_a11y_hearing: ["settings_accessibility", "lc-a11y-cats-hearing"],
  settings_a11y_motion: ["settings_accessibility", "lc-a11y-cats-motion"], settings_a11y_motor: ["settings_accessibility", "lc-a11y-cats-motor"],
  settings_ai_cherry: ["settings_intelligence", "lc-ai-cats-cherry"], settings_ai_model: ["settings_intelligence", "lc-ai-cats-model"], settings_ai_cmd: ["settings_intelligence", "lc-ai-cats-cmd"],
  settings_ai_memory: ["settings_intelligence", "lc-ai-cats-memory"], settings_ai_tools: ["settings_intelligence", "lc-ai-cats-tools"], settings_ai_audit: ["settings_intelligence", "lc-ai-cats-audit"],
  settings_audio_volume: ["settings_audio", "lc-audio-cats-volume"], settings_audio_pack: ["settings_audio", "lc-audio-cats-pack"], settings_audio_events: ["settings_audio", "lc-audio-cats-events"], settings_audio_haptics: ["settings_audio", "lc-audio-cats-haptics"],
  settings_audio_alerts: ["settings_audio", "lc-audio-cats-alerts"], settings_alert_filters: ["settings_notifications", "al-rows-filters"],
};
Looscid.SETTINGS_PARENT = SETTINGS_PARENT;
/* Round 5 fixes (QA "as 2three1y", Oct 13): after opening a page, focus fell to <body> (only the tab bar moved it to the
   heading), and Back found the row it came from only when the row's whole name matched. The control that opened a page is
   remembered by its id or name; Back puts focus on it again, and a newly opened page puts focus on its heading. */
// iPhone Safari does not focus a button when it is tapped (VoiceOver's double tap included), so the control that opened a
// page is the last one activated, when that was a moment ago; otherwise whatever has focus.
if (typeof document !== "undefined") document.addEventListener("click", function (e) {
  const t = e.target && e.target.closest ? e.target.closest("button, a[href], [role=button], [role=menuitem], [role=tab], [role=link], input, select") : null;
  if (t) Looscid.LC_LAST_ACT = { el: t, at: Date.now() };
}, true);
function lcOpenerEl() { const l = Looscid.LC_LAST_ACT; return l && l.el && l.el.isConnected && Date.now() - l.at < 1500 ? l.el : document.activeElement; }
// Round 7 fixes (QA round 6): two controls with the same name (two Dreams by the same Dreamor, each with "View Ava's
// profile") are told apart by their place among the controls with that name (nth), so Back lands on the right one.
const LC_OPENER_SEL = "button, a[href], [role=button], [role=tab], [role=link], [role=menuitem], input, select, [tabindex]";
function lcOpenerDesc(el) {
  if (!el || el === document.body || el === document.documentElement || !el.getAttribute) return null;
  const d = { id: el.id || "", label: Looscid.lcAL(el) || "", text: lcUsStrip(el.textContent).slice(0, 120) };
  const root = document.getElementById("main-content");
  if (root && root.contains(el) && !d.id) {
    const same = Array.from(root.querySelectorAll(LC_OPENER_SEL)).filter(function (b) { return d.label ? Looscid.lcAL(b) === d.label : lcUsStrip(b.textContent).slice(0, 120) === d.text; });
    const i = same.indexOf(el); if (i > 0) d.nth = i;
  }
  return d;
}
function lcFindOpener(o) {
  if (!o) return null;
  const root = document.getElementById("main-content") || document.body;
  if (o.id) { const e = document.getElementById(o.id); if (e && root.contains(e)) return e; }
  const all = Array.from(root.querySelectorAll(LC_OPENER_SEL));
  const head = function (t) { return String(t || "").split(",")[0].trim(); };
  if (o.nth) { const same = all.filter(function (b) { return o.label ? Looscid.lcAL(b) === o.label : lcUsStrip(b.textContent).slice(0, 120) === o.text; }); if (same[o.nth]) return same[o.nth]; }
  return (o.label && all.find(function (b) { return Looscid.lcAL(b) === o.label; }))
    || (o.label && all.find(function (b) { return head(Looscid.lcAL(b)) === head(o.label); }))
    || (o.text && all.find(function (b) { return lcUsStrip(b.textContent).slice(0, 120) === o.text; })) || null;
}
function lcFocusHeading() {
  const h = document.querySelector("#main-content h1"); if (!h) return false;
  if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus(); return true;
}
function lcFocusOpenerOrHeading(o) { const e = lcFindOpener(o); if (e) { e.focus(); return true; } return lcFocusHeading(); }
Looscid.lcOpenerDesc = lcOpenerDesc; Looscid.lcOpenerEl = lcOpenerEl; Looscid.lcFindOpener = lcFindOpener; Looscid.lcFocusHeading = lcFocusHeading; Looscid.lcFocusOpenerOrHeading = lcFocusOpenerOrHeading;
function App() {
  // Local profile — no login gate. The profile is stored on this device only.
  // Login methods attach to it later and are optional; see the LOCAL PROFILE block.
  const [authStage, setAuthStage] = useState("app");
  const [authUser, setAuthUser]   = useState(() => startProfile()); // Nov 7 2026: a Guest until a LooscidID is made
  Looscid.LC_SET_AUTH_USER = setAuthUser;
  const [loggedOutAsk, setLoggedOutAsk] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  // App state
  const [page, setPage]   = useState("feed");
  const [pageNonce, setPageNonce] = useState(0); // Round 12: a new number opens the same page fresh (Forward to a Replies view, Home tab closing Replies)
  const [pdata, setPdata] = useState(null);
  const [prefs, setPrefs] = useState({charLimitEnabled:false,charLimit:280,accessibility:loadA11y(),menu:{pos:"bottom",hideTopClose:false,hideBotClose:false}});
  const [showCreate, setShowCreate] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const showMenuRef = useRef(false); showMenuRef.current = showMenu;
  const [theme, setTheme] = useState(getSavedTheme() || "dark");
  const [activeAI, setActiveAI] = useState(getActiveAI());
  const [showSymPicker, setShowSymPicker] = useState(false);
  const [symTarget, setSymTarget] = useState(null); // callback fn to insert symbol
  const [showHabitCard, setShowHabitCard] = useState(false);
  const [drafts, setDrafts] = useState([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  // Commandbar (Ctrl/Cmd+K), Commandbar, first-visit question and earcons
  const [cmdOpen, setCmdOpen] = useState(false);
  const [menuInit, setMenuInit] = useState(null); // { open, focus, n } when Back reopens the More menu
  const pageRef = useRef("feed"); pageRef.current = page; Looscid.LC_PAGE_NOW = page; // Touch-style settings: the arrow-key list knows it is on a Settings page
  const pdataRef = useRef(null); pdataRef.current = pdata;
  const mainBack = useRef("feed");   // last page that is not a Settings screen
  const subFrom = useRef({});        // Settings screen -> the Settings screen it was opened from
  const openers = useRef({});        // page -> { page it was opened from, the control that opened it }
  const pageFocus = useRef(null);    // focus to place once the new page has drawn
  const cmdReturn = useRef(null);
  const openCmdRef = useRef(null);
  const termBack = useRef("feed");
  const [askDevice, setAskDevice] = useState(() => !a11yAsked());
  // Looscid OS boot text: with the Looscid OS classic pack, once per visit (Settings, Sounds, Looscid OS boot text).
  const [showBoot, setShowBoot] = useState(() => { try { return Looscid.A11Y_NOW.soundPack === "nexos" && Looscid.A11Y_NOW.nexosBoot !== false && !sessionStorage.getItem("looscid_booted") && a11yAsked(); } catch (e) { return false; } });
  Looscid.LC_BOOT_SET = setShowBoot;
  const [sysRM, setSysRM] = useState(systemReducedMotion());
  useEffect(() => {
    try { performance.mark("looscid-interactive"); } catch (e) {}
    if (!window.__lcLoadedSaid) { window.__lcLoadedSaid = true; announce("Looscid loaded"); }
    lcBrWatch(); lcTipWatch(); lcBnavRoom();
  }, []);
  useEffect(() => {
    let mq; try { mq = window.matchMedia("(prefers-reduced-motion: reduce)"); } catch (e) { return; }
    const f = () => setSysRM(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", f); else if (mq.addListener) mq.addListener(f);
    return () => { if (mq.removeEventListener) mq.removeEventListener("change", f); else if (mq.removeListener) mq.removeListener(f); };
  }, []);
  useEffect(() => {
    const onKey = e => { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) { if (!Looscid.lcCmdOn()) return; e.preventDefault(); if (openCmdRef.current) openCmdRef.current(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    // No consent pop-up: Looscid collects nothing, so there is nothing to ask.
    // (It used to open on top of the setup question and swallowed its taps.)
  }, [authStage]);

  // Show habit insight card occasionally
  useEffect(() => {
    if (authStage === "app") {
      const cs = (prefs && prefs.cherry) || {};
      const preds = getPredictions();
      if (lcAiOn() && preds.length > 0 && cs.habitLearning !== false) {
        const t = setTimeout(() => setShowHabitCard(true), 8000);
        return () => clearTimeout(t);
      }
    }
  }, [authStage]);

useEffect(() => {
    window._openSymPicker = (cb) => { setSymTarget(()=>cb); setShowSymPicker(true); };
    return () => { window._openSymPicker = null; };
  }, []);

    // Apply theme on change
  useEffect(() => { applyTheme(theme); saveTheme(theme); window.dispatchEvent(new CustomEvent("looscid:theme")); }, [theme]);

  // Load drafts from localStorage
  useEffect(() => { setDrafts(getDrafts()); }, []);

  // Show welcome for first-time users; onboarding is now retired (welcome replaced it)
  useEffect(() => {
    if (authStage === "app") {
      // Nov 7 2026: Guests see the welcome too (new people start as Guests now).
      if (!getWelcomeSeen()) {
        const t = setTimeout(() => setShowWelcome(true), 400);
        return () => clearTimeout(t);
      }
    }
  }, [authStage]);

  // "Sign out" now resets the local profile on this device and starts fresh
  const handleSignOut = useCallback(() => {
    setAuthUser(resetLocalProfile()); setAuthStage("app"); setPage("feed"); setPdata(null);
  }, []);
  /* Round 7.14 (Carter, Oct 24 2026): Logout (Round 7.38: one word), from your profile's More button and Settings (it asks first). It is the existing pieces in
     order: every login method is removed the way Remove does it (a Nostr key saved on this device is deleted, and the sign-ins
     sealed to it are released), then the local profile resets like Reset local profile. Dreams and settings stay. */
  // Nov 7 2026: Logout = back to Guest (no new LooscidID), then a plain question: create one, restore a backup, or browse.
  Looscid.LC_LOG_OUT = () => { getMethods().slice().forEach(function (m) { removeMethod(m.id); }); logActivity("Logout on this device");
    try { localStorage.removeItem(LOCAL_PROFILE_KEY); } catch (e) {}
    setAuthUser(applyLocalProfileToMe(makeGuestProfile())); setAuthStage("app"); setPage("feed"); setPdata(null); setLoggedOutAsk(true); };
  const handleRenameProfile = useCallback(name => {
    setAuthUser(cur => updateLocalProfile(cur, { displayName: (sanitizeInput(name) || "Dreamor").slice(0, 40) }));
  }, []);
  // Coming back from a Mastodon login started in Settings > Account: open Security.
  useEffect(() => { if (Looscid.oauthReturn) Looscid.oauthReturn.then(r => { if (r && r.from === "account") { setPage("settings_account"); setPdata({ tab: "methods", from: "privsec" }); } }); }, []);
    const handleUpdateProfile = useCallback(patch => {
    const updated = updateLocalProfile(authUser, patch);
    setAuthUser(updated);
    const nostr = Looscid.lcNostr;
    const publishProfile = nostr && nostr.publishProfile;
    if (updated && publishProfile) {
      publishProfile.call(nostr, updated).catch(function () {});
    }
  }, [authUser]);
  Looscid.LC_UPDATE_PROFILE = handleUpdateProfile; // build 147: Edit profile on any profile page uses the same save path


  // -- Global app state Cherry can read & mutate ------------------------------
  const [appDreams, setAppDreams] = useState(() => lcMergeDreams(lcLoadDreams(), DREAMS_INIT).map(function (d) { d = lcWithLiked(d, true); return !d.redreamed && lcRedreamHas(d.id) ? Object.assign({}, d, { redreamed: true, redreams: (d.redreams || 0) + 1 }) : d; }));
  useSavedDreams(appDreams, setAppDreams);
  // Build 148: Liked Searches with Alerts on are checked when Looscid opens and whenever new Dreams arrive (no server, so never while closed).
  Looscid.LC_APP_DREAMS = appDreams;
  useEffect(() => { const t = setTimeout(function () { if (Looscid.lcLikedSearchCheck) Looscid.lcLikedSearchCheck(appDreams); }, 800); return function () { clearTimeout(t); }; }, [appDreams]);
  // Build 147: Liked is one store; the app's own copy follows it.
  useEffect(() => { const f = function () { setAppDreams(function (ds) { let ch = false; const out = ds.map(function (d) { const n = lcWithLiked(d, false); if (n !== d) ch = true; return n; }); return ch ? out : ds; }); }; window.addEventListener("looscid-liked", f); return function () { window.removeEventListener("looscid-liked", f); }; }, []);
  // Round 6.4: your Dreams read back from Nostr relays (js/nostr.js) join the app quietly: no announcement, no focus move.
  useEffect(() => {
    const f = function (e) {
      const ids = new Set(((e && e.detail && e.detail.ids) || []).map(String));
      const add = lcLoadDreams().filter(function (d) { return ids.has(String(d.id)); });
      if (!add.length) return;
      setAppDreams(function (ds) { const have = new Set(ds.map(function (d) { return String(d.id); })); const nids = new Set(ds.map(function (d) { return d.nid; }).filter(Boolean)); return add.filter(function (d) { return !have.has(String(d.id)) && !nids.has(d.nid); }).concat(ds); });
    };
    window.addEventListener("looscid-dreams-fetched", f);
    return function () { window.removeEventListener("looscid-dreams-fetched", f); };
  }, []);
  // Oct 31 2026: who you follow is kept on this device (looscid_following). It lived only in memory, so every follow was
  // gone after a reload or on the next visit.
  const [appFollowing, setAppFollowing] = useState(function () { const v = lcJsonLs("looscid_following", null); return new Set(Array.isArray(v) ? v : (LC_FIX.following || [])); }); // IDs we follow
  // Nov 9 2026: follows live on Rem now (js/remlists.js). This device's list is a cache; when Rem brings a follow or
  // unfollow from another device, the cache changes and this picks it up.
  useEffect(function () { const f = function () { const v = lcJsonLs("looscid_following", []); setAppFollowing(new Set(Array.isArray(v) ? v : [])); }; window.addEventListener("looscid-following-synced", f); return function () { window.removeEventListener("looscid-following-synced", f); }; }, []);
  useEffect(function () { try { localStorage.setItem("looscid_following", JSON.stringify(Array.from(appFollowing))); } catch (e) {} try { window.dispatchEvent(new CustomEvent("looscid:follow")); } catch (e) {} }, [appFollowing]); // Nov 9 2026: every Follow button and count hears it
  const [appGroups, setAppGroups] = useState(GROUPS);                                     // joined state
  const [appNotifs, setAppNotifs] = useState(NOTIFS_INIT);
  const cherryBack = useRef(null);                              // Round 6.5.2: where Back on the Cherry page goes
  const commandsBack = useRef(null);                            // Round 6.5.3: where Back on the Commands page goes
  const projectBack = useRef(null);                             // Round 6.6: where Back on a project goes
  const reportBack = useRef(null);                              // Nov 8 2026: where Back on the Report Center goes
  const helpBack = useRef(null);                                // Round 6.6: where Back on the Help Center goes
  const legalBack = useRef(null);                               // Round 6.6: where Back on Legal goes
  const cherryOffMenu = useRef(false);                          // Round 6 fixes: Intelligence opened from More > Cherry (Cherry off)
  // Round 6.5: the composer in Reply or Quote mode, opened from anywhere with lcCompose().
  const [composeReq, setComposeReq] = useState(null);
  useEffect(function () { const f = function (e) { setComposeReq(Object.assign({ n: Date.now() }, (e && e.detail) || {})); }; window.addEventListener("looscid-compose", f); return function () { window.removeEventListener("looscid-compose", f); }; }, []);

  // Cherry context object passed everywhere Cherry is accessible
  const [cherryLog, setCherryLog] = useState([]); // action log
  const [cherryOnboarded, setCherryOnboarded] = useState(false);

  const addLog = (ic, text, undoFn=null) => setCherryLog(l => [{id:Date.now(),ic,text,undoFn,...(undoFn?{undone:false}:{})}, ...l].slice(0,20));

  Looscid.LC_FOLLOWING_NOW = appFollowing; Looscid.LC_GROUPS_NOW = appGroups; // round 6: audiences read these
  useEffect(function () { lcVersionAlert(); lcKeyLockAlert(); lcThreadWatch(); }, []); // build 151 (#74): threads you follow
  const cherryCtx = {
    dreams: appDreams,
    following: appFollowing,
    groups: appGroups,
    notifs: lcAlerts(),
    cherryLog,
    cherryOnboarded,
    setCherryOnboarded,
    // Actions Cherry agent can perform - all log their actions
    likeDream:   id => { recordHabit("likeDream", (appDreams.find(x=>x.id===id)||{}).text?(appDreams.find(x=>x.id===id).text.split(" ").slice(0,3).join(" ")):null); const d=appDreams.find(x=>x.id===id); if(!d) return; if (!lcLikedHas("dream", id) && lcKeyGate("like")) return; const flip = function () { const cur = lcLikedHas("dream", id); lcLikedSet("dream", id, !cur, lcDreamSnap(d)); }; const was = lcLikedHas("dream", id); flip(); addLog("❤️",(was?"Unliked ":"Liked ")+d.user.name+"'s Dream", flip); lcCherryDid(was ? "Unliked" : "Liked", "Dream", "Dreams", d.user.name + "'s Dream", d.user.name + ": " + String(d.text || "").slice(0, 140)); },
    // Build 147: liking is saving, so Save is Like.
    saveDream:   id => { cherryCtx.likeDream(id); },
    postDream:   (text, extra) => { const id=lcNewId(); (Looscid.LC_LOCAL_PUB = Looscid.LC_LOCAL_PUB || new Set()).add(String(id)); /* Round 6 fixes: published here */ setAppDreams(ds => [Object.assign({id,user:ME,time:"just now",created:id,text,likes:0,comments:0,redreams:0,quotes:0,liked:false,redreamed:false,quoted:false,bookmarked:false}, extra || {}),...ds]); addLog("✏️","Dreamed: "+text.slice(0,40)+"…", ()=>setAppDreams(ds=>ds.filter(d=>d.id!==id))); lcCherryDid("Published", "Dream", "Dreams", "your Dream", String(text).slice(0, 140)); return id; },
    // Nov 9 2026 (Carter, 5:43 PM): one follow state everywhere. Both ways of saving a Nostr person (npub: and nostr:)
    // are the same follow, the follower count you saw when you pressed is remembered (lcFollowNoteTap), and every screen
    // hears "looscid:follow" so its Follow or Unfollow and its counts change right away.
    followUser:  (id, who) => { const keys = lcFollowAliases(id), was = keys.some(function (k) { return appFollowing.has(k); }); if (!was && lcKeyGate("follow")) return false; const u = (who && typeof who === "object" ? who : null) || USERS.find(x=>x.id===id); lcFollowNoteTap(u || { id: id }, was); if (!was && u) lcFollowRememberPerson(u); const flip = function (on) { setAppFollowing(s => { const n=new Set(s); keys.forEach(function (k) { n.delete(k); }); if (on) n.add(id); return n; }); }; flip(!was); if(u && u.name) { addLog("👥",(was?"Unfollowed ":"Followed ")+u.name, ()=>flip(was)); lcCherryDid(was ? "Unfollowed" : "Followed", "Dreamor", "Dreamors", u.name, u.name + (u.handle ? " (" + u.handle + ")" : "")); } },
    joinGroup:   id => { const was = !!(appGroups.find(x=>x.id===id)||{}).joined; setAppGroups(gs => gs.map(g => g.id===id ? {...g,joined:!g.joined} : g)); const g=GROUPS.find(x=>x.id===id); if(g) { addLog("🏘️",(was?"Left ":"Joined ")+g.name, ()=>setAppGroups(gs=>gs.map(x=>x.id===id?{...x,joined:was}:x))); lcCherryDid(was ? "Left" : "Joined", "Circle", "Circles", g.name, g.name); } },
    markNotifsRead: () => { const n = lcAlerts().filter(x=>x.unread).length; lcAlertsMarkAll(); addLog("🔔","Marked all notifications read"); lcCherryDid("Marked", "notification", "notifications", "all your notifications as read", fmt(n) + (n === 1 ? " notification" : " notifications") + " marked read", "Marked all notifications read"); },
    fillCompose: null, // set by CreateMenu when compose is open
    // Round 6.5.2: Cherry is its own page. "Ask Cherry about this" opens it and asks in a new chat.
    openCherry:  msg => { if (!lcAiOn()) { navigate("cherry"); return; } navigate("cherry", msg ? { ask: msg, n: Date.now() } : null); },
    setA11y:     patch => { Looscid.A11Y_NOW = Object.assign({}, Looscid.A11Y_NOW, patch); setPrefs(p => Object.assign({}, p, { accessibility: Object.assign({}, A11Y_DEFAULTS, p.accessibility || {}, patch) })); },
  };
  Looscid.LC_CHERRY_CTX = cherryCtx; // build 150: the same actions, reachable from Cherry's own page and tests

  const navigate = useCallback((target, data=null) => {
    /* Round 7 fixes (QA round 6): "settings" also means "Back" (to the Settings page or to More). After More > Liked > Back
       (or View your profile > Back), Liked stayed under More, so More's Settings link was read as Back and only reopened
       More. More's Settings link asks for "settings_open": always the Settings page itself, focus on its heading. */
    let openSettings = false;
    if (target === "settings_open") { target = "settings"; openSettings = true; }
    // Round 7.37 (#175): Settings opened from outside Settings starts with an empty Search field; inside Settings (Back) it keeps it.
    if (target === "settings" && (openSettings || !/^settings/.test(pageRef.current))) Looscid.LC_SETFIND_Q = "";
    if (target === "about") target = "settings_about";
    if (target === "more_discover") target = "discover"; // Round 7.16 (#216): the old More, Discover page is the Discover tab
    // Round 7.14 (Carter, Oct 24 2026): Liked is a tab on your profile. The Liked page's name and address open that tab.
    if (target === "liked") { Looscid.LC_PROF_RESTORE = { uid: ME.id, tab: "liked", at: Date.now() }; target = "profile"; data = null; }
    /* Round 7 fixes (QA round 6): Back on a profile goes to where THIS visit came from. Discover hands its way back in
       LC_DP_BACK_NEXT just before it opens the profile; any other way of opening a profile (a Home card's "View <name>'s
       profile", a Dream's menu, the Commandbar) leaves none, so an older one from Discover is never used. */
    if (target === "dp") { Looscid.LC_DP_BACK = Looscid.LC_DP_BACK_NEXT || null; Looscid.LC_DP_BACK_NEXT = null; } // the old separate About page is gone: one About Looscid
    if (target === "settings_a11y_verbosity") { try { sessionStorage.setItem("looscid_sr_tab", "verbosity"); window.dispatchEvent(new CustomEvent("looscid:srtab", { detail: "verbosity" })); } catch (e) {} target = "settings_a11y_sr"; } // round 6: Verbosity is a tab
    if (target === "settings_cherry") target = "settings_ai_cherry"; // round 5: Cherry lives in Settings, Cherry
    // Nov 8 2026 (Carter): Chats' one setting, Who can message me, lives in Privacy & Security now (under Chats).
    if (target === "settings_messages") { lcWhoMessagePrep(); target = "settings_privacy"; data = null; }
    if (target === "settings_cherry_algo") target = "settings_labs";
    // Round 6 fixes: More > Cherry while Cherry is off opens Intelligence; Back from there returns to the More menu on Cherry.
    if (target !== "cherry" && (target !== "settings" || openSettings)) cherryOffMenu.current = false;
    if (target === "cherry" && !lcAiOn()) { cherryOffMenu.current = !!showMenuRef.current; target = "settings_ai_cherry"; setTimeout(function () { announce("Noctis is off. Turn it on here."); }, 400); }
    const cur = pageRef.current;
    // Round 12 (QA round 11): leaving Discover keeps what you typed there, so Back to Discover brings it back.
    if (cur === "discover" && target !== "discover") { const ds = Looscid.LC_DISCOVER_ST; Looscid.lcDiscLeft = ds ? { q: ds.q || "", tab: ds.tab, filters: (ds.filters || []).slice() } : null; }
    /* Round 9 fixes (QA round 8): a Back target meant for one page is forgotten as soon as you go anywhere else, so it can
       never send a later Back somewhere stale (Settings > Alerts > Back landed in the Inbox after Open LooscidID). */
    if (target !== "settings_account") Looscid.LC_LID_RETURN = null;
    Looscid.LC_CV_REOPEN = null;
    /* Round 7.34 (Settings links check, Oct 26 2026): Cherry's "Cherry settings" button opens Settings, Cherry, and Back
       there went to the top of Settings. Back from Intelligence now returns to Cherry, on that button (also after visiting
       Intelligence's own pages), and Noctis's Back still goes where Cherry was opened from. If Cherry was turned off meanwhile,
       Back goes to Settings as before. */
    let keepCherryBack = false;
    if (target === "settings" && !openSettings && cur === "settings_intelligence" && Looscid.LC_SETTINGS_BACK === "cherry") {
      Looscid.LC_SETTINGS_BACK = null; if (lcAiOn()) { target = "cherry"; data = { cmd: "settings", n: Date.now() }; keepCherryBack = true; } }
    if (Looscid.LC_SETTINGS_BACK && !/^settings_(notifications|messages|profiletabs|tabbar|intelligence|ai_[a-z_]+)$/.test(target)
      && !(Looscid.LC_SETTINGS_BACK === "cherry" && target === "settings" && /^settings_ai_/.test(cur))) Looscid.LC_SETTINGS_BACK = null;
    if (target === "settings" && !openSettings && cur === "settings_ai_cherry" && cherryOffMenu.current) { cherryOffMenu.current = false; delete openers.current[cur]; moreBack("cherry"); return; }
    // "settings" means Back to the Settings menu: the screen it came from, or the More menu on that item.
    if (target === "settings" && !openSettings) {
      const from = subFrom.current[cur];
      if (from) { delete subFrom.current[cur]; const op = openers.current[cur]; delete openers.current[cur]; setPage(from); setPdata(null); setTimeout(() => { lcFocusOpenerOrHeading(op && op.page === from ? op : null); }, 60); return; }
      // Part 34a: a page opened from the site footer (About Looscid, Credits, Terms, Child Safety...) goes Back to the page
      // you were reading, not into More.
      // Round 7 fixes (QA round 6): Back lands on the footer link that opened the page (it went to the top of Home).
      if (Looscid.lcFooterFrom === cur) { Looscid.lcFooterFrom = null; const fl = Looscid.lcFooterLink; Looscid.lcFooterLink = null;
        // Round 9 fixes (QA round 8): opened from inside a Dream's Replies, Back opens them again (on a profile, with its Dreamor).
        const op = openers.current[cur]; delete openers.current[cur]; const same = !!(op && op.page && op.page === (mainBack.current || "feed"));
        lcCvReopenLater(Looscid.lcFooterCv); Looscid.lcFooterCv = null;
        setPage(mainBack.current || "feed"); setPdata(same ? op.data || null : null); Earcon.play("settings");
        lcFocusFooterLink(fl); return; }
      const par = SETTINGS_PARENT[cur];
      if (par && par[0] !== cur) {
        setPage(par[0]); setPdata(null); Earcon.play("settings"); delete openers.current[cur];
        setTimeout(() => { const b = document.getElementById(par[1]); if (b) b.focus(); else lcFocusHeading(); }, 90);
        return;
      }
      const m = SETTINGS_MENU_ITEM[cur] || ["settings", null];
      // Part 40 (#67): Settings is its own page now. Back from a Settings screen lands there, on the row it came from.
      if (m[0] === "settings" && cur !== "settings") {
        setPage("settings"); setPdata(null); Earcon.play("settings");
        const op = openers.current[cur]; delete openers.current[cur];
        // Rows say their value after the name ("Alerts, Quiet hours off"), so the row is found by the control that opened
        // this page, else by the name before the first comma.
        setTimeout(() => { const pg = document.getElementById("more-page-settings"); const rows = pg ? Array.from(pg.querySelectorAll(".mitem")) : [];
          const row = (op && op.page === "settings" ? lcFindOpener(op) : null) || (m[1] ? (document.getElementById(lcSetRowId(m[1])) || rows.find(b => String(Looscid.lcAL(b) || "").split(",")[0].trim() === m[1])) : null);
          // Round 7.37: while a search is still showing its results, Back lands on the Search field, like iOS.
          if (row && row.isConnected) row.focus(); else { const sq = document.getElementById("lc-setfind-q"); if (sq && sq.value) sq.focus(); else lcFocusHeading(); } }, 60);
        return;
      }
      backToProfileMore(); // Round 7.14: Back to More is Back to your profile's More button
      return;
    }
    // Round 11 fixes (QA round 10): going anywhere from a footer page except its own Back, another footer link, or About's and
    // Legal's own buttons (whose Back comes back to it) forgets it, so a later Back can't reopen an old Replies thread.
    if (Looscid.lcFooterFrom && target !== cur && target !== "intro" && (showMenuRef.current || (target !== Looscid.lcFooterFrom
      && !((cur === "settings_about" || cur === "legal") && /^(terms|privacy|guidelines|feedback|credits|nexos_apps|legal)$/.test(target))
      && !((cur === "nexos_apps" && target === "nexos_app") || (cur === "nexos_app" && target === "nexos_apps"))))) lcFooterForget(); // round 12: an app opened from About's Apps comes back to it
    if (showMenuRef.current) delete subFrom.current[target]; // opened from the Settings menu: Back returns to the menu
    else if (/^settings_/.test(target) && /^settings_/.test(cur) && target !== cur) {
      if (subFrom.current[cur] === target) delete subFrom.current[cur]; else subFrom.current[target] = cur;
    } else if (/^settings_/.test(target) && !/^settings_/.test(cur)) delete subFrom.current[target];
    // About Looscid's own buttons (Terms, Privacy, Community rules, Send Feedback): Back returns to About.
    if (!showMenuRef.current && cur === "settings_about" && /^(terms|privacy|guidelines|feedback|credits|nexos_apps)$/.test(target)) subFrom.current[target] = cur;
    // Round 7.31: Lists opened from Create, List: Back returns to the page you opened Create on (any other way in forgets it).
    if (target === "lists" && cur !== "lists") { if (data && data.newList) subFrom.current.lists = cur; else delete subFrom.current.lists; }
    // Round 7.29: Settings, Privacy's "Privacy Policy" link: Back returns to Settings, Privacy, on the link.
    if (!showMenuRef.current && cur === "settings_privacy" && target === "privacy") subFrom.current[target] = cur;
    // Round 6.6: Legal's buttons (Terms, Privacy, Community rules, Credits): Back returns to Legal.
    if (!showMenuRef.current && cur === "legal" && /^(terms|privacy|guidelines|credits)$/.test(target)) subFrom.current[target] = cur;
    // Round 6.6: the Help Center's Getting help opens Send Feedback; Back returns to the Help Center.
    if (!showMenuRef.current && cur === "helpcenter" && target === "feedback") subFrom.current[target] = cur;
    // No accounts: old login/signup links open the local profile settings
    if (target === "login" || target === "signup") { setPage("settings_account"); setPdata(null); return; }
    // Round 6.5.2: Cherry is a page. Back returns to where you opened it (the More menu reopens on Open Cherry).
    if (target === "cherry" && cur !== "cherry" && !keepCherryBack) cherryBack.current = { page: cur, data: pdataRef.current, menu: !!showMenuRef.current };
    // Round 6.5.3: the Commands page works the same way (the More menu reopens on Commands).
    if (target === "commands" && cur !== "commands") commandsBack.current = { page: cur, data: pdataRef.current, menu: !!showMenuRef.current };
    // Round 6.6: a project works the same way (the More menu reopens on Projects, on that project).
    if (target === "project" && cur !== "project") projectBack.current = { page: cur, data: pdataRef.current, menu: !!showMenuRef.current };
    // Round 6.6: the Help Center works the same way (the More menu reopens on Help).
    if (target === "helpcenter" && cur !== "helpcenter") helpBack.current = { page: cur, data: pdataRef.current, menu: !!showMenuRef.current };
    if (target === "report_center" && cur !== "report_center") reportBack.current = { page: cur, data: pdataRef.current };
    if (target === "legal" && cur !== "legal") { legalBack.current = { page: cur, data: pdataRef.current, menu: !!showMenuRef.current, footer: Looscid.lcFooterFrom === "legal" ? Looscid.lcFooterLink : null, cv: Looscid.lcFooterFrom === "legal" ? Looscid.lcFooterCv : null };
      if (Looscid.lcFooterFrom === "legal") { Looscid.lcFooterFrom = null; Looscid.lcFooterLink = null; Looscid.lcFooterCv = null; } }
    if (target === "intro") { setShowWelcome(true); return; }
    // A page change that goes back to the page this one was opened from (a Back button that names its page) returns focus
    // to the control that opened it; any other page change remembers its opener and moves focus to the new heading.
    const back = openers.current[cur];
    if (back && back.page === target && target !== cur) { delete openers.current[cur]; pageFocus.current = { op: back, from: document.activeElement }; }
    else if (target !== cur || data !== pdataRef.current) { openers.current[target] = Object.assign({ page: cur, data: pdataRef.current }, lcOpenerDesc(lcOpenerEl())); pageFocus.current = { op: null, from: document.activeElement, menu: !!showMenuRef.current }; }
    // Round 10 fixes: a second footer page (Terms, then Privacy) remembers the page under the first one, so Back returns there.
    if (Looscid.lcFooterHop) { const h0 = openers.current[Looscid.lcFooterHop]; if (Looscid.lcFooterHop === cur && Looscid.lcFooterFrom === target && h0 && openers.current[target]) { openers.current[target].page = h0.page; openers.current[target].data = h0.data; } Looscid.lcFooterHop = null; }
    setPage(target); setPdata(data);
  }, []);
  // Round 6 fixes: Back on a page that knows only "go back" (a Dreamor's profile) returns to the page it was opened from,
  // with that page's data, and focus goes back to the control that opened it. False when there is nowhere to go back to.
  Looscid.LC_GO_BACK = function (from) {
    const cur = pageRef.current; if (from && cur !== from) return false;
    const o = openers.current[cur]; if (!o || !o.page || o.page === cur) return false;
    navigate(o.page, o.data || null); return true;
  };
  useEffect(() => {
    const nf = pageFocus.current; if (!nf) return; pageFocus.current = null;
    setTimeout(() => { const a = document.activeElement;
      // Only when focus was lost: a page that put focus somewhere itself (a search box, the row it came from) keeps it.
      // Round 6 fixes: a page opened from the More menu. Closing the menu put focus back on the More tab, so the page's
      // heading was never reached (Discover, Apps, Create, Alerts, Projects, View your profile).
      const fromMenu = nf.menu && !!(a && a.closest && a.closest(".bnav-wrap"));
      // Round 7 fixes (QA round 6): coming Back, the page may have put focus on the whole Dream card that holds the control
      // you opened from (the second Dream by the same Dreamor); the control itself is where you were.
      const opEl = nf.op ? lcFindOpener(nf.op) : null, inCard = !!(opEl && a && a !== opEl && a.contains && a.contains(opEl));
      if (!a || a === document.body || a === document.documentElement || !a.isConnected || a === nf.from || fromMenu || inCard) lcFocusOpenerOrHeading(nf.op); }, 60);
  }, [page, pdata]);
  const goRoot = id => {
    if(id==="create"){setShowCreate(true);return;}
    // Round 7 fixes (QA round 6): a tab switch starts a new visit, so a profile's old way Back to Discover is forgotten.
    Looscid.LC_DP_BACK = null; Looscid.LC_DP_BACK_NEXT = null; Looscid.LC_LID_RETURN = null; Looscid.LC_SETTINGS_BACK = null; Looscid.LC_SETFIND_Q = ""; Looscid.LC_CV_REOPEN = null; lcFooterForget(); // Round 11: and the footer page you left
    Looscid.lcDiscLeft = null; // Round 12: a tab switch opens Discover fresh
    // Round 12 (QA round 11): the tab you are on, with a Dream's Replies open on it (Home), closes the Replies: that page
    // opens fresh, focus on its heading. For the browser's history it counts as Back, so Forward reopens the Replies.
    if (id === pageRef.current && Looscid.LC_CV_NOW) { if (Looscid.lcHistAsBack) Looscid.lcHistAsBack(); Looscid.LC_FEED_HEADING = id === "feed"; setPageNonce(n => n + 1); focusMainHeading(); }
    if(id==="cherry"){navigate("cherry");return;}
    if(id==="circles"){setPage("groups");setPdata(null);return;}
    setPage(id); setPdata(null);
  };
  const focusMainHeading = () => setTimeout(() => { const h = document.querySelector("#main-content h1"); if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus(); } }, 60);
  // Round 6.5.2: Back (or Close) on the Cherry page. Opened from the More menu: the menu reopens on Open Cherry.
  const cherryGoBack = () => {
    const b = cherryBack.current || { page: "feed", data: null, menu: false }; cherryBack.current = null;
    const to = b.page && b.page !== "cherry" ? b.page : "feed";
    setPage(to); setPdata(b.data || null);
    if (b.menu) { setMenuInit({ open: "cherry", focus: "Open Noctis", n: Date.now() }); setShowMenu(true); }
    else focusMainHeading();
  };
  // Round 6.5.3: Back (or Close) on the Commands page.
  const commandsGoBack = () => {
    const b = commandsBack.current || { page: "feed", data: null, menu: false }; commandsBack.current = null;
    const to = b.page && b.page !== "commands" ? b.page : "feed";
    setPage(to); setPdata(b.data || null);
    if (b.menu) { setMenuInit({ open: "help", focus: null, n: Date.now() }); setShowMenu(true); } // build 150: Commands lives in the Help menu; focus goes back to Help
    else focusMainHeading();
  };
  // Round 6.6: Back (or Close) on the Help Center.
  const helpGoBack = () => {
    const b = helpBack.current || { page: "feed", data: null, menu: false }; helpBack.current = null;
    const to = b.page && b.page !== "helpcenter" ? b.page : "feed";
    setPage(to); setPdata(b.data || null);
    if (b.menu) { setMenuInit({ open: "help", focus: "Help Center", n: Date.now() }); setShowMenu(true); }
    else focusMainHeading();
  };
  // Nov 8 2026: Back on the Report Center goes back where it was opened (Home when it was opened by its address).
  const reportGoBack = () => {
    const b = reportBack.current || { page: "feed", data: null }; reportBack.current = null;
    const to = b.page && b.page !== "report_center" ? b.page : "feed";
    setPage(to); setPdata(b.data || null); focusMainHeading();
  };
  // Round 6.6: Back (or Close) on Legal: back where it was opened (About Looscid, the Help Center, Commandbar).
  const legalGoBack = () => {
    const b = legalBack.current || { page: "settings_about", data: null, menu: false }; legalBack.current = null;
    const to = b.page && b.page !== "legal" ? b.page : "settings_about";
    if (b.cv) lcCvReopenLater(b.cv);
    setPage(to); setPdata(b.data || null);
    // Round 8 fixes (QA round 7): opened from the footer's "License" (was "Legal and license"), Back lands on that link again, like the
    // footer's other links (it went to the top of Home).
    if (b.footer) { lcFocusFooterLink(b.footer); return; }
    if (b.menu) { setMenuInit({ open: "about", focus: null, n: Date.now() }); setShowMenu(true); }
    // Round 9 fixes (QA round 8): Legal opened from About Looscid: Back lands on the Legal row (it went to About's heading).
    else { const op = openers.current.legal; delete openers.current.legal; setTimeout(() => { lcFocusOpenerOrHeading(op && op.page === to ? op : null); }, 60); }
  };
  // Round 6.6: Back (or Close) on a project. Opened from the More menu: the menu reopens on Projects, on that project.
  const projectGoBack = () => {
    const b = projectBack.current || { page: "feed", data: null, menu: false }; projectBack.current = null;
    const was = pdataRef.current;
    const to = b.page && b.page !== "project" ? b.page : "feed";
    setPage(to); setPdata(b.data || null);
    if (b.menu) { setMenuInit({ open: "projects", focus: was && was.name, n: Date.now() }); setShowMenu(true); }
    else focusMainHeading();
  };
  // Round 6.6: Commandbar's projects command opens the More menu on a section (the Projects section).
  // Part 40 (#67): a More section is a page now, so opening "the Projects section" opens the Projects page (on that row).
  Looscid.LC_OPEN_MENU = (sec, focus) => {
    const pg = LC_MORE_PAGE[sec];
    if (pg && sec !== "cherry") { setShowMenu(false); navigate(pg); if (focus) setTimeout(() => { const el = Array.from(document.querySelectorAll("#main-content .mitem")).find(b => Looscid.lcAL(b) === focus); if (el) el.focus(); }, 120); return; }
    setMenuInit({ open: sec, focus: focus || null, n: Date.now() }); setShowMenu(true);
  };
  // Back on a More page: More opens again on the link that opened it.
  /* Round 7.14 (Carter, Oct 24 2026): what More held lives in your profile's More button now, so Back from a page it opens
     (Settings, Discover, Create, Alerts...) goes to your profile with focus on that More button, never to the old More menu. */
  const backToProfileMore = () => { setShowMenu(false); setMenuInit(null); setPage("profile"); setPdata(null); Earcon.play("settings");
    setTimeout(() => { const b = document.getElementById("pf-more-btn"); if (b) b.focus(); else focusMainHeading(); }, 160); };
  const moreBack = (id) => { backToProfileMore(); };
  Looscid.LC_MORE_BACK = moreBack;
  // Part 40 (#69): the address bar follows the page (pushState), Back and Forward in the browser follow the address
  // (popstate), and an address that came through 404.html (?p=/Settings/Sense) or straight in opens its page.
  /* Round 12 (2three1y Oct 13: "browser back and forth should simulate the Back button and a Forward button on the page
     itself", the Android back arrow too): the browser's history now mirrors the app's own Back.
     - Every history entry carries its place in the list (lcN) and a key (lcK). The key points at what that page knew when
       it opened (lcHistSnap: where its Back goes, the footer link and Replies it came from, an open Replies view...),
       kept here in memory because it holds Dreams and functions that history.state can't carry.
     - Browser or Android Back presses the page's own Back button, so it lands exactly where that button lands, with the
       same focus and the same one announcement. With a sheet, the Commandbar or a dialog open, it closes that first, like
       Escape, and stays on the page.
     - Forward reopens the page you backed out of with what it knew, focus on its heading, so its own Back still works.
     - The page's own Back steps the history back too (no extra entry that reopens the page you left), and a Replies view
       has its own entry, so Back from Replies closes Replies instead of leaving Looscid. Back leaves Looscid only from
       the first page, as before. */
  const routeInit = useRef(undefined);
  const hist = useRef(null);
  if (!hist.current) hist.current = { idx: 0, urls: [], keys: [], snaps: new Map(), paths: [], pages: [], pend: 0, after: null, goT: null, mode: null, modeUntil: 0, from: null, backAt: 0, syncT: null, n: 0 };
  const histLoc = () => {
    const H = hist.current, pg = pageRef.current, pd = pdataRef.current;
    let path = lcPathFor(pg, pd);
    if (path === LOOSCID_BASE + "index.html") path = LOOSCID_BASE;
    if (Looscid.lcWelcomeAt && pg === "feed") path = LOOSCID_BASE + "welcome"; // Nov 7 2026: the welcome opened from /welcome keeps its address
    let L = path;
    if (!L) { const k = pd && typeof pd === "object" ? (pd.id != null ? pd.id : pd.circle != null ? pd.circle : pd.list != null ? pd.list : pd.handle || pd.name || pd.tab || "") : ""; L = LOOSCID_BASE + "#pg:" + pg + (k !== "" ? ":" + k : ""); }
    const cv = Looscid.LC_CV_NOW; if (cv && cv.dream) L += "#cv:" + cv.dream.id;
    return { L: L, path: path || location.pathname };
  };
  const histSnap = () => {
    const o = {}; Object.keys(openers.current).forEach(k => { o[k] = Object.assign({}, openers.current[k]); });
    const cv = Looscid.LC_CV_NOW;
    return { page: pageRef.current, pdata: pdataRef.current, cv: cv && cv.dream ? { dream: cv.dream, opener: cv.opener, back: cv.back || null } : null,
      openers: o, subFrom: Object.assign({}, subFrom.current), mainBack: mainBack.current, termBack: termBack.current,
      cherryBack: cherryBack.current, commandsBack: commandsBack.current, projectBack: projectBack.current, helpBack: helpBack.current, legalBack: legalBack.current, cherryOffMenu: cherryOffMenu.current,
      g: { lcFooterFrom: Looscid.lcFooterFrom || null, lcFooterLink: Looscid.lcFooterLink || null, lcFooterCv: Looscid.lcFooterCv || null, lcFooterHop: Looscid.lcFooterHop || null,
        LC_DP_BACK: Looscid.LC_DP_BACK || null, LC_LID_RETURN: Looscid.LC_LID_RETURN || null, LC_SETTINGS_BACK: Looscid.LC_SETTINGS_BACK || null } };
  };
  const histState = (L, key) => ({ lcPage: pageRef.current, lcN: hist.current.idx, lcK: key, lcL: L });
  const histMark = (loc, key) => { const H = hist.current; H.urls[H.idx] = loc.L; H.keys[H.idx] = key; H.paths[H.idx] = loc.path; H.pages[H.idx] = pageRef.current; };
  const histNewKey = () => "k" + Date.now().toString(36) + "-" + (++hist.current.n);
  const histPush = (loc) => { const H = hist.current, key = histNewKey();
    H.idx += 1; histTrim(); histMark(loc, key); H.snaps.set(key, histSnap());
    try { history.pushState(histState(loc.L, key), "", loc.path); } catch (e) {} };
  function histTrim() { const H = hist.current; H.urls.length = H.idx; H.keys.length = H.idx; H.paths.length = H.idx; H.pages.length = H.idx; }
  const histReplace = (loc) => { const H = hist.current, key = histNewKey();
    histMark(loc, key); H.snaps.set(key, histSnap());
    try { history.replaceState(histState(loc.L, key), "", loc.path); } catch (e) {} };
  // The entry under a page opened from a link at start: Home, as if you had opened the link from Home.
  const histBootHome = () => { const H = hist.current, key = histNewKey(), home = LOOSCID_BASE;
    H.urls[H.idx] = home; H.keys[H.idx] = key; H.paths[H.idx] = home; H.pages[H.idx] = "feed";
    H.snaps.set(key, Object.assign(histSnap(), { page: "feed", pdata: null, cv: null, openers: {} }));
    try { history.replaceState({ lcPage: "feed", lcN: H.idx, lcK: key, lcL: home }, "", home); } catch (e) {} };
  // Moves through the history without opening anything: the app is already showing the page that entry stands for.
  const histGo = (delta, then) => { const H = hist.current; if (!delta) { if (then) then(); return; }
    H.pend += 1; H.after = then || null; clearTimeout(H.goT); H.goT = setTimeout(() => { H.pend = 0; H.after = null; }, 1500);
    try { history.go(delta); } catch (e) { H.pend = 0; H.after = null; } };
  // The page you were on (entry B) went Back to loc: step the history to loc's entry and keep B as the Forward page.
  const histSettleBack = (loc, B) => {
    const H = hist.current; let j = -1;
    for (let i = B.idx - 1; i >= 0; i--) if (H.urls[i] === loc.L) { j = i; break; }
    const keepB = () => { if (H.urls[H.idx + 1] === B.L && H.keys[H.idx + 1] === B.key) return;
      H.idx += 1; histTrim(); H.urls[H.idx] = B.L; H.keys[H.idx] = B.key; H.paths[H.idx] = B.path; H.pages[H.idx] = B.page;
      try { history.pushState({ lcPage: B.page, lcN: H.idx, lcK: B.key, lcL: B.L }, "", B.path); } catch (e) {} histGo(-1); };
    if (j >= 0) { histGo(j - H.idx, keepB); return; }
    if (B.idx === 0) { if (H.idx !== 0) { histGo(-H.idx, () => { histReplace(loc); keepB(); }); return; } histReplace(loc); keepB(); return; }
    histGo(B.idx - 1 - H.idx, () => { histReplace(loc); });
  };
  // The entry of the page on screen (read before its Back runs).
  const histEntry = () => { const H = hist.current, loc = histLoc(); let key = H.keys[H.idx];
    if (!key || !H.snaps.has(key) || H.urls[H.idx] !== loc.L) { key = key || histNewKey(); H.snaps.set(key, histSnap()); }
    return { idx: H.idx, L: H.urls[H.idx] || loc.L, key: key, path: H.paths[H.idx] || loc.path, page: H.pages[H.idx] || pageRef.current }; };
  const histSync = () => {
    const H = hist.current; clearTimeout(H.syncT); H.syncT = null;
    if (H.pend > 0) { H.syncT = setTimeout(histSync, 80); return; }
    const loc = histLoc(), now = Date.now(), cur = H.urls[H.idx];
    const linkBoot = !!Looscid.lcLinkBoot; Looscid.lcLinkBoot = false;
    if (H.mode === "restore") {
      if (cur !== loc.L && now < H.modeUntil) { H.syncT = setTimeout(histSync, 120); return; }
      H.mode = null; if (cur !== loc.L) histReplace(loc); return; }
    if (H.mode === "replace") { H.mode = null; if (cur !== loc.L) histReplace(loc); return; }
    if (H.mode === "pop") { const B = H.from; H.mode = null; H.from = null;
      if (!B) { if (cur !== loc.L) histReplace(loc); return; }
      if (B.L === loc.L) { histGo(B.idx - H.idx); return; }        // the page's Back did a step inside the page: stay on its entry
      if (cur === loc.L) return;
      histSettleBack(loc, B); return; }
    if (cur === loc.L) return;
    // Round 13 (QA round 12): Looscid opened in a new tab on a shared #@handle or #c/name link. Home goes under the page
    // it opened, so Back goes Home (as before round 12) and not out of Looscid; Back on Home still leaves as it always has.
    if (cur === undefined) { if (linkBoot && loc.L !== LOOSCID_BASE) { histBootHome(); histPush(loc); return; } histReplace(loc); return; }
    const B = H.lastB; H.lastB = null;
    if (now - H.backAt < 1500 && B && B.idx === H.idx && B.L !== loc.L) { H.backAt = 0; histSettleBack(loc, B); return; }
    histPush(loc);
  };
  const histSyncSoon = (ms) => { const H = hist.current; clearTimeout(H.syncT); H.syncT = setTimeout(histSync, ms || 90); };
  Looscid.lcHistAsBack = () => { const H = hist.current; H.lastB = histEntry(); H.backAt = Date.now(); };
  Looscid.lcBackNow = () => { const H = hist.current; return Date.now() - H.backAt < 1500 || (H.mode === "pop" && Date.now() < H.modeUntil); };
  // True when this page's own Back (navigate("settings")) would only open the More menu over this same page: Liked and your
  // own profile opened from More, while nothing else (a Settings screen, a footer link, open Replies, View as others) decides their Back.
  // Round 15 (QA round 14): nor while your Following or Followers list is open, whose own Back returns to your profile.
  const histBackOpensMenuHere = () => { const cur = pageRef.current, m = SETTINGS_MENU_ITEM[cur];
    return !!m && m[0] === null && (mainBack.current || "feed") === cur && !subFrom.current[cur] && Looscid.lcFooterFrom !== cur
      && !Looscid.LC_CV_NOW && !document.querySelector("#main-content .lc-prof-preview, #main-content .lc-prof-people"); };
  // Puts back what a page knew when it opened, then opens it (Forward, or Back across more than one page).
  const histRestore = (S) => {
    const o = {}; Object.keys(S.openers || {}).forEach(k => { o[k] = Object.assign({}, S.openers[k]); }); openers.current = o;
    subFrom.current = Object.assign({}, S.subFrom || {}); mainBack.current = S.mainBack || "feed"; termBack.current = S.termBack || "feed";
    cherryBack.current = S.cherryBack; commandsBack.current = S.commandsBack; projectBack.current = S.projectBack; helpBack.current = S.helpBack; legalBack.current = S.legalBack; cherryOffMenu.current = !!S.cherryOffMenu;
    Object.keys(S.g || {}).forEach(k => { Looscid[k] = S.g[k]; });
    Looscid.LC_CV_REOPEN = null; Looscid.LC_DP_BACK_NEXT = null;
    if (S.cv) lcCvReopenLater(S.cv);
    const H = hist.current; H.mode = "restore"; H.modeUntil = Date.now() + 1200;
    setShowMenu(false);
    if (S.page === pageRef.current && (!!S.cv || !!Looscid.LC_CV_NOW)) setPageNonce(n => n + 1);
    setPage(S.page); setPdata(S.pdata || null);
    focusMainHeading(); histSyncSoon();
  };
  useEffect(() => {
    let rel = null;
    try { const sp = new URLSearchParams(location.search); if (sp.has("p")) rel = sp.get("p"); } catch (e) {}
    if (rel === null) { const lp = location.pathname; if (lp.toLowerCase().indexOf(LOOSCID_BASE.toLowerCase()) === 0) rel = lp.slice(LOOSCID_BASE.length); }
    // Nov 7 2026 (Carter): /welcome is the one official spot for the welcome screen (and /help/tour sends people there).
    // It opens the first-run welcome over Home any time, even after it's done. Try Looscid goes straight into the tour,
    // same as first run. Nothing is reset: no Dreams, no settings, no LooscidID.
    const wel = rel ? lcWelcomeFor(rel) : false;
    if (wel) { rel = "/"; Looscid.lcWelcomeAt = true; setShowWelcome(true); }
    let r = rel ? lcRouteFor(rel) : null;
    // Nov 8 2026: /Settings/Chats opens Privacy & Security on Who can message me (the Chats row is gone; it's under Chats).
    if (r && r.page === "settings_messages") { lcWhoMessagePrep(); r = { page: "settings_privacy", data: null }; }
    if (r && r.page === "settings_customizability" && /(^|\/)(settings\/mode|settings\/customization\/mode)\/?$/i.test(rel || "")) { try { sessionStorage.setItem("looscid_cat_from_lc-cz-cats", "mode"); } catch (e) {} }
    if (r && r.missing) setTimeout(() => announce(r.missing), 800);
    // Nov 7 2026 (Carter): an address Looscid doesn't know goes to the "Page not found" page (404.html), with Home and Help Center links.
    if (rel && !r && rel !== "/" && !/^\/?(index\.html?)?$/i.test(rel)) { try { location.replace(LOOSCID_BASE + "404.html?nf=" + encodeURIComponent(rel)); return; } catch (e) {} }
    if (rel && !r) setTimeout(() => announce("That page doesn't exist. Maybe I dreamed it? I opened Home for you."), 800);
    const to = r && r.page !== "feed" ? r : null;
    try { const want = to ? lcPathFor(to.page, to.data) : LOOSCID_BASE; if (to || /[?&]p=/.test(location.search) || (rel && !r)) history.replaceState({ lcPage: to ? to.page : "feed" }, "", want + location.hash); } catch (e) {}
    if (wel) { try { history.replaceState({ lcPage: "feed" }, "", LOOSCID_BASE + "welcome" + location.hash); } catch (e) {} }
    if (to) { routeInit.current = to.page; setPage(to.page); setPdata(to.data); } else routeInit.current = null;
    // A reload keeps its place in the list; the pages before it are known again once you pass them.
    try { const s0 = history.state; if (s0 && typeof s0.lcN === "number") hist.current.idx = s0.lcN; } catch (e) {}
    /* Round 15 (QA round 14): after a reload, Back (or Forward) to a Looscid page from before the reload loads that page fresh,
       which left focus on the page body. It lands on the page's heading instead, as Back does everywhere else, unless
       something (a dialog, the page itself) already has focus. */
    try { const nv = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null, s1 = history.state;
      if (nv && nv.type === "back_forward" && s1 && typeof s1.lcN === "number") setTimeout(() => { const a = document.activeElement;
        if ((!a || a === document.body || a === document.documentElement) && !document.querySelector('[role="dialog"], [role="alertdialog"]')) focusMainHeading(); }, 400); } catch (e) {}
    // A press on a page's own Back button (not one pressed for the browser's Back, below).
    const onBackClick = (e) => { const t = e.target && e.target.closest ? e.target.closest('button[aria-label="Back"], button[data-lc-al="Back"]') : null;
      if (!t || !t.closest("#main-content")) return; const H = hist.current; if (H.mode === "pop" && Date.now() < H.modeUntil) return;
      H.lastB = histEntry(); H.backAt = Date.now(); };
    document.addEventListener("click", onBackClick, true);
    const onCv = () => { if (routeInit.current === null) histSyncSoon(); };
    window.addEventListener("looscid-cv", onCv);
    const urlRoute = () => {
      const lp = location.pathname, r2 = (lp.toLowerCase().indexOf(LOOSCID_BASE.toLowerCase()) === 0 ? lcRouteFor(lp.slice(LOOSCID_BASE.length)) : null) || { page: "feed", data: null };
      if (r2.page !== Looscid.lcFooterFrom) lcFooterForget(); // Round 11: browser Back/Forward leaves the footer page too
      const H = hist.current; H.mode = "replace"; H.modeUntil = Date.now() + 1200;
      setShowMenu(false); setPage(r2.page); setPdata(r2.data); focusMainHeading(); histSyncSoon();
    };
    const onPop = () => {
      const H = hist.current; let st = null; try { st = history.state; } catch (e) {}
      const n = st && typeof st.lcN === "number" ? st.lcN : null;
      if (H.pend > 0) { H.pend -= 1; if (n !== null) H.idx = n; if (!H.pend) clearTimeout(H.goT); const f = H.after; H.after = null; if (f) f(); return; }
      // Touch-style settings (Oct 30 2026): the browser's Back while a setting's page of choices is open closes it, like its
      // own Back (nothing changes, focus goes back to the row), and the history steps forward again so you stay on the page.
      if (typeof Looscid.LC_PICK_CLOSE === "function" && !showMenuRef.current && !document.querySelector('[role="dialog"], [role="alertdialog"]')) {
        Looscid.LC_PICK_CLOSE(); histGo(n !== null && n !== H.idx ? H.idx - n : 1); return; }
      if (n === null || n === H.idx) { urlRoute(); return; }
      if (n < H.idx) {
        const B = histEntry(), steps = H.idx - n; H.idx = n;
        // A sheet, the Commandbar or a dialog is open: Back closes it (like Escape) and you stay on the page.
        const dlg = Array.from(document.querySelectorAll('[role="dialog"], [role="alertdialog"]')).find(d => d.getClientRects().length > 0);
        if (steps === 1 && (showMenuRef.current || dlg)) {
          if (showMenuRef.current && !dlg) setShowMenu(false);
          else { const a = document.activeElement, tgt = a && dlg.contains(a) ? a : dlg; tgt.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true, cancelable: true })); }
          histGo(B.idx - n); return; }
        const bb = steps === 1 ? Array.from(document.querySelectorAll('#main-content button[aria-label="Back"], #main-content button[data-lc-al="Back"]')).find(x => x.offsetParent !== null || x.getClientRects().length) : null;
        // Round 14 (QA round 13): the Back of your own profile and of Liked only reopens the More menu over the same page, so
        // pressing it for the browser's Back left you on that page and stepped forward again: Back opened and closed the More
        // menu forever. The browser's Back from there goes to the page below instead (Home after More > View your profile or
        // your own shared link), with focus on that page's heading.
        if (bb && histBackOpensMenuHere()) { const S = st.lcK && H.snaps.get(st.lcK); if (S) { histRestore(S); return; } urlRoute(); return; }
        if (bb) { H.mode = "pop"; H.modeUntil = Date.now() + 1500; H.from = B; bb.click(); histSyncSoon(260); return; }
        const S = st.lcK && H.snaps.get(st.lcK); if (S) { histRestore(S); return; }
        urlRoute(); return;
      }
      H.idx = n; const S = st.lcK && H.snaps.get(st.lcK);
      if (S) { histRestore(S); return; }
      urlRoute();
    };
    window.addEventListener("popstate", onPop);
    return () => { window.removeEventListener("popstate", onPop); document.removeEventListener("click", onBackClick, true); window.removeEventListener("looscid-cv", onCv); };
  }, []);
  useEffect(() => {
    if (routeInit.current === undefined) return;                 // the first effect has not read the address yet
    if (routeInit.current) { if (page !== routeInit.current) return; routeInit.current = null; }
    histSyncSoon();
  }, [page, pdata]);

  const setA11yPatch = patch => { Looscid.A11Y_NOW = Object.assign({}, Looscid.A11Y_NOW, patch); setPrefs(p => Object.assign({}, p, { accessibility: Object.assign({}, A11Y_DEFAULTS, p.accessibility || {}, patch) })); };
  const openCmd = (prefill) => {
    if (showWelcome) return;
    if (!Looscid.lcCmdOn()) return;
    // Round 6.5.3: the Commands page can open Commandbar with a command typed in, ready for its word.
    Looscid.LC_CMD_PREFILL = typeof prefill === "string" ? prefill : null;
    const inp = document.getElementById("lc-cmd-input"); if (inp) { inp.focus(); return; }
    cmdReturn.current = document.activeElement; setCmdOpen(true);
  };
  openCmdRef.current = openCmd; Looscid.LC_OPEN_CMD = openCmd; Looscid.LC_SET_A11Y = setA11yPatch; Looscid.LC_NAV = navigate; Looscid.LC_OPEN_CREATE = function (scr) { setShowCreate(scr || true); }; Looscid.LC_SET_PREFS = setPrefs; Looscid.LC_SET_THEME = setTheme;
  // Build 150, part 16: a LooscidID link (Dreamor options, Share profile) is this page with #@handle. Opening one,
  // or changing the hash to one, opens that profile; the hash is then cleared so Back and reloads behave as before.
  useEffect(function () { lcOpenProfileLink(); window.addEventListener("hashchange", lcOpenProfileLink); return function () { window.removeEventListener("hashchange", lcOpenProfileLink); }; }, []);
  // The one door for Dreams arriving from outside this device (the network layer, later); also used by tests.
  window.lcReceiveDreams = function (list) { const arr = (Array.isArray(list) ? list : [list]).map(function (d) { return Object.assign({ likes: 0, comments: 0, redreams: 0, quotes: 0, liked: false, redreamed: false, quoted: false, bookmarked: false, time: "now" }, d, { id: d.id || Date.now() + Math.random(), user: typeof d.user === "number" ? USERS[d.user] : (d.user || { name: "Someone", handle: "" }) }); }); setAppDreams(function (ds) { return arr.map(function (x) { return lcWithLiked(x, true); }).concat(ds); }); };
  // Undo send bar
  const [undo, setUndo] = useState(null); Looscid.LC_UNDO_SET = setUndo;
  const runRef = useRef(null);
  Looscid.LC_GO_FEED = () => { if (pageRef.current !== "feed") { setPage("feed"); setPdata(null); } };
  const closeCmd = restore => {
    setCmdOpen(false); const el = cmdReturn.current; cmdReturn.current = null;
    if (restore) setTimeout(() => { if (el && el !== document.body && document.contains(el)) el.focus(); else focusMainHeading(); }, 0);
  };
  const closeTerminal = () => { Earcon.play("close"); const back = termBack.current || "feed"; setPage(back === "terminal" ? "feed" : back); setPdata(null); focusMainHeading(); };
  // One command engine for Commandbar; results go to the one live region.
  // Round 6: every command, from the bar or full screen, lands in the one shared Commandbar log.
  const execCommand = (raw, where) => {
    const r = execCommandRun(raw, where), t = String(raw || "").trim();
    if (r && r.clear) lcLogClear();
    else if (r && t && !r.close) lcLogAdd(t, r.lines && r.lines.length ? r.lines : (r.say ? [{ text: r.say, kind: "ok" }] : []));
    return r;
  };
  const execCommandRun = (raw, where) => {
    const t = String(raw || "").trim();
    if (t) lcPushHistory(t);
    const r = lcRun(t, { cherryCtx: cherryCtx, setA11y: setA11yPatch, profile: authUser });
    const full = r.say || r.lines.map(l => l.text).join(" ");
    // Round 5 fixes (QA "as 2three1y"): "settings" spoke one announcement of about 3,000 characters. A long output is said
    // as its count and the first result; all of it stays in the Commandbar output to read line by line.
    const body = r.lines.filter(l => l.kind !== "hi"), head = r.lines.length && r.lines[0].kind === "hi" ? r.lines[0].text + " " : "";
    // Round 6 fixes: a line holding several "Name: value." settings counts as that many results, and First is one of them
    // (it read "Text size: Default. High contrast: off. Bold text: off. Dyslexia-friendly spacing: off." as one result).
    const parts = function (t) { const ps = String(t).split(/\.\s+/).map(function (x, i, a) { return i < a.length - 1 ? x + "." : x; }); return ps.length > 1 && ps.every(function (x) { return /^[^:.]{1,48}: \S/.test(x); }) ? ps : [t]; };
    const items = [].concat.apply([], body.map(function (l) { return parts(l.text); }));
    const say0 = !r.say && body.length > 3 && full.length > 400 ? head + items.length + " results. First: " + items[0] + (/[.!?]$/.test(items[0]) ? "" : ".") + " The rest are in the Commandbar output." : full;
    // Round 6: blocked words stay hidden in Commandbar too, unless you typed them yourself.
    // Round 6.6: Command sounds. The command's own sound plays where the one run sound played (and where none did);
    // errors keep the error sound, and on, off, help, clear and close keep theirs. Off in Settings: the run sound, as before.
    const cmdSound = () => r.earcon === "error" ? false : Earcon.cmd ? (function () { const s = lcCmdSoundSpec(t, r); return Earcon.cmd(s.id, s.area); })() : false;
    const bwHit = lcWordHit(full), say = bwHit && (" " + lcNorm(t) + " ").indexOf(" " + lcNorm(bwHit) + " ") < 0 ? "Hidden: contains a blocked word." : say0;
    if (r.go) {
      if (LC_PLACES[r.go].alertsTab) lcSetAlertsTab(LC_PLACES[r.go].alertsTab, true);
      if (LC_PLACES[r.go].srTab) { try { sessionStorage.setItem("looscid_sr_tab", LC_PLACES[r.go].srTab); window.dispatchEvent(new CustomEvent("looscid:srtab", { detail: LC_PLACES[r.go].srTab })); } catch (e) {} } else if (LC_PLACES[r.go].page === "settings_a11y_sr") { try { sessionStorage.removeItem("looscid_sr_tab"); window.dispatchEvent(new CustomEvent("looscid:srtab", { detail: "" })); } catch (e) {} }
      const pl = LC_PLACES[r.go], target = pl.root ? (pl.root === "circles" ? "groups" : pl.root) : pl.page;
      if (pl.privSec !== undefined && Looscid.lcOpenPrivSec) Looscid.lcOpenPrivSec(pl.privSec); // Nov 9 2026: one page of Privacy & Security
      else if (pl.page === "settings_privacy" && Looscid.lcOpenPrivSec) Looscid.lcOpenPrivSec("");
      if (target !== page || pl.data) {
        const ta = areaOfPage(target);
        if (!cmdSound() && (!ta || ta === areaOfPage(page))) Earcon.play("run");
        if (where === "bar") { setCmdOpen(false); cmdReturn.current = null; }
        if (target === "terminal") termBack.current = page;
        // Round 6.5.3: a Cherry command gets a fresh n each time, so running it again on the Cherry page works again.
        if (pl.root) goRoot(pl.root); else navigate(pl.page, pl.data && pl.data.cmd ? Object.assign({}, pl.data, { n: Date.now() }) : (pl.data || null));
        if (target !== "terminal" && target !== "settings" && !pl.ownFocus) focusMainHeading();
        announce(say + (lcHints() && target !== "terminal" ? " Press Control K or Command K for commands." : ""));
        return Object.assign({}, r, { closed: true });
      }
      if (!cmdSound()) Earcon.play("run");
      if (r.keepLines) { announce(say); return r; }
      if (where === "bar") { closeCmd(true); announce("Already on " + pl.label + "."); return Object.assign({}, r, { closed: true }); }
      r.lines = [{ text: "Already on " + pl.label + ".", kind: "ok" }];
      announce(r.lines[0].text); return r;
    }
    if (r.close) {
      if (where === "terminal") closeTerminal(); else { Earcon.play("close"); closeCmd(true); }
      return Object.assign({}, r, { closed: true });
    }
    if (r.leave) {
      // The command opens another screen itself (Find a setting, a NexOS app, the boot text).
      if (where === "bar") { setCmdOpen(false); cmdReturn.current = null; }
      cmdSound();
      announce(say);
      return Object.assign({}, r, { closed: where === "bar" });
    }
    if (r.earcon && r.earcon !== "run") Earcon.play(r.earcon, r.earconForce ? { test: true } : undefined);
    else if (!cmdSound() && r.earcon) Earcon.play("run");
    announce(say);
    return r;
  };
  const onDeviceDone = (patch, picked) => {
    setA11yAsked(); setAskDevice(false);
    if (patch) { if ("calmMode" in patch) lcSetCalmChosen(true); setA11yPatch(patch); announce("Set up for: " + picked.join(", ") + ". You can change each option in Settings, Accessibility."); }
    else announce("Skipped. Looscid keeps its defaults. Calm motion matches your device's Reduce Motion setting, and flashing stays blocked. You can set this up any time in Settings, Accessibility.");
    focusMainHeading();
  };

  runRef.current = execCommand;
  // Custom keyboard shortcuts (Settings > Keyboard shortcuts) and the focus-move earcon.
  useEffect(() => {
    const onKey = e => {
      const sc = Looscid.A11Y_NOW.shortcuts || []; if (!sc.length || e.defaultPrevented) return;
      const t = e.target; if (t && t.id === "kb-keys") return;
      const k = lcKeyName(e); if (!k) return;
      const hit = sc.find(s => s.keys === k); if (!hit) return;
      e.preventDefault(); if (runRef.current) runRef.current(hit.cmd, "shortcut");
    };
    let last = 0;
    const isLink = el => !!(el && el.closest && el.closest('a[href], [role="link"]'));
    let lastLink = null;
    const onOver = e => { if (!lcPcOn("link") || Date.now() < Looscid.LC_PC_QUIET_UNTIL) return; const l = e.target && e.target.closest && e.target.closest('a[href], [role="link"]'); if (!l || l === lastLink) return; lastLink = l; Earcon.play("link"); };
    const onOut = e => { if (lastLink && !(e.relatedTarget && lastLink.contains(e.relatedTarget))) lastLink = null; };
    document.addEventListener("mouseover", onOver); document.addEventListener("mouseout", onOut);
    const onFocus = e => {
      const a = Looscid.A11Y_NOW;
      // Pitch cues (Verbosity): links, buttons, headings, fields, switches, list position, each at its own pitch.
      // Never on feed switching (lcPcKindOf skips the feed controls; lcSetFeed quiets cues) and never while typing.
      const k = lcPcKindOf(e.target);
      if (k && Date.now() >= Looscid.LC_PC_QUIET_UNTIL) {
        if (k[0] === "link") { if (lcPcOn("link")) { const now = Date.now(); if (now - last < 90) return; last = now; window.__lcCues = (window.__lcCues || []).concat(["link:pack"]).slice(-80); Earcon.play("link"); return; } }
        else if (lcPitchCue(k[0], k[1])) {
          last = Date.now();
          // Round 6.6: with another Soundpack and "Play earcon on every swipe" on, its focus sound plays too (Looscid: as before).
          if (a.earconFocus && a.earcons && lcPackHas(a.soundPack, "focus")) Earcon.play("focus");
          return;
        }
      }
      if (isLink(e.target) && lcPcOn("link")) return;
      if (!a.earconFocus || !a.earcons) return;
      const now = Date.now(); if (now - last < 90) return; last = now; // battery: at most about 11 ticks a second
      Earcon.play("focus");
    };
    // Keyboard clicks (Sounds) and no pitch cues while typing.
    const isEdit = el => !!(el && (el.tagName === "TEXTAREA" || el.isContentEditable || (el.tagName === "INPUT" && !/^(button|submit|reset|range|color|file|hidden|image|checkbox|radio)$/.test(el.type))));
    const onType = e => {
      if (!isEdit(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1 && !/^(Backspace|Delete|Enter)$/.test(e.key)) return;
      Looscid.LC_PC_QUIET_UNTIL = Date.now() + 450;
      Earcon.key(e.key === " " ? { kind: "space" } : e.key === "Backspace" || e.key === "Delete" ? { kind: "delete" } : e.key === "Enter" ? { kind: "enter" } : undefined);
    };
    // Open and close, switches: cues on the change itself (Back and Close fall, opening rises, on up, off down).
    const onTap = e => {
      const t = e.target && e.target.closest && e.target.closest('button, [role="button"], [role="switch"], [role="menuitem"], input[type="checkbox"], input[type="radio"]');
      if (!t || t.closest("#feed-tablist, #feed-menu, #feed-menu-btn")) return;
      const before = t.getAttribute("aria-expanded"), sw = t.getAttribute("role") === "switch" || t.type === "checkbox";
      const lab = (Looscid.lcAL(t) || lcUsStrip(t.textContent) || "").trim();
      if (t.classList.contains("bi") || /^(Back|Close)\b/.test(lab)) { Looscid.LC_PC_BACK_AT = Date.now(); Looscid.LC_CHIME_AT = 0; lcPackChime("close"); }
      setTimeout(() => {
        if (Date.now() < Looscid.LC_PC_QUIET_UNTIL) return;
        if (sw) { const st = (t.getAttribute("aria-checked") === "true" || t.checked) ? "on" : "off"; lcPackChime(st); lcPitchCue("toggle", st, { force: true }); return; }
        const after = t.getAttribute("aria-expanded");
        if (before !== null && after !== null && before !== after) { lcPitchCue(after === "true" ? "open" : "close", null, { force: true }); return; }
        // Round 6.6: a choice in a menu (Dream options, Redream or Quote, feeds, Settings menus) plays the pack's run sound.
        if (/^menuitem/.test(t.getAttribute("role") || "") || t.getAttribute("role") === "option") lcPackChime("run");
        if (t.classList.contains("bi") || /^(Back|Close)\b/.test(lab)) lcPitchCue("close", null, { force: true });
      }, 30);
    };
    // Round 6.6: Back and Close are noted before the page changes (capture), so the page they land on never plays the opening sound.
    const onTapEarly = e => { const t = e.target && e.target.closest && e.target.closest('button, [role="button"]'); if (!t) return; const lab = (Looscid.lcAL(t) || lcUsStrip(t.textContent) || "").trim(); if (t.classList.contains("bi") || /^(Back|Close)\b/.test(lab)) Looscid.LC_PC_BACK_AT = Date.now(); };
    window.addEventListener("keydown", onKey); document.addEventListener("focusin", onFocus);
    document.addEventListener("click", onTapEarly, true);
    document.addEventListener("keydown", onType, true); document.addEventListener("click", onTap);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("focusin", onFocus); document.removeEventListener("mouseover", onOver); document.removeEventListener("mouseout", onOut); document.removeEventListener("keydown", onType, true); document.removeEventListener("click", onTap); document.removeEventListener("click", onTapEarly, true); };
  }, []);
  useEffect(() => {
    const acc = Object.assign({}, A11Y_DEFAULTS, prefs.accessibility || {});
    Looscid.A11Y_NOW = acc; saveA11y(acc);
    window.dispatchEvent(new CustomEvent("looscid:a11y"));
    window.dispatchEvent(new CustomEvent("looscid:feedmode", { detail: lcFeedMode(acc.feedSwitch) }));
    const b = document.body.classList;
    b.toggle("acc-text-1", acc.textSize === 1);
    b.toggle("acc-text-2", acc.textSize === 2);
    b.toggle("acc-high-contrast", !!acc.highContrast);
    b.toggle("acc-bold-text", !!acc.boldText);
    b.toggle("acc-dyslexia", !!acc.dyslexiaFont);
    b.toggle("acc-calm", !!acc.calmMode);
    b.toggle("acc-flash-safe", !!acc.flashSafety);
    b.toggle("acc-reduced-motion", !!acc.reduceMotion || sysRM); // Reduce Motion always wins
    b.toggle("acc-large-btn", !!acc.largeBtns);
    b.toggle("acc-switch", !!acc.switchAccess);
    b.add("lc-has-cmd");
    if (acc.brailleOutput) document.documentElement.setAttribute("data-braille-output", "1"); else document.documentElement.removeAttribute("data-braille-output");
    lcUnspeakableApply(acc.unspeakable !== false && (acc.headingChar || LC_US_DEFAULT) !== "none", acc.headingChar || LC_US_DEFAULT, acc); // Round 7.36 (#179); 7.41: the heading character, where it goes and on what
  }, [prefs.accessibility, sysRM]);
  // Earcon when the area changes (Feed, Alerts, Circles, Settings)
  const lastArea = useRef("feed");
  // Round 7 fixes: a new page drops the old page's waiting announcements (lcAnnRoute).
  const annRouteFirst = useRef(true);
  useEffect(() => { if (annRouteFirst.current) { annRouteFirst.current = false; return; } lcAnnRoute(); }, [page, pdata]);
  useEffect(() => { if (page !== "terminal" && page !== "music") termBack.current = page; if (!/^settings|^more_|^terms$|^privacy$|^guidelines$|^child_safety$|^credits$|^hour_story$|^feedback$|^legal$|^nexos_apps$|^nexos_app$/.test(page)) mainBack.current = page; /* round 10: Legal is never "the page you were reading"; round 12: nor Apps or an app */ const ar = areaOfPage(page); const prev = lastArea.current; lastArea.current = ar; if (ar && ar !== prev) Earcon.play(ar); }, [page]);

  const showFab = ["feed","discover","groups","alerts"].includes(page);

  // Session timeout — warn after 25 min idle, sign out at 30 min
  React.useEffect(() => {
    if (!authUser || authUser.isGuest || authUser.uid==="guest") return;
    var warned = false;
    var timer;
    var reset = function() {
      warned = false;
      clearTimeout(timer);
      timer = setTimeout(function() {
        if (!warned) {
          warned = true;
          // Show warning toast — implement later with toast system
        }
      }, 25*60*1000);
    };
    ["click","keydown","touchstart"].forEach(function(e) { document.addEventListener(e, reset); });
    reset();
    return function() {
      clearTimeout(timer);
      ["click","keydown","touchstart"].forEach(function(e) { document.removeEventListener(e, reset); });
    };
  }, [authUser]);

  // Dynamic page title
  React.useEffect(() => {
    var titles = {
      feed:     "Home",
      discover: "Discover",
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
      settings_customizability: "Customization", settings_cz_order: "Settings Order", settings_general: "General", settings_updates: "Updates",
      settings_cz_theme: "Appearance", settings_cz_feeds: "Feeds", settings_cz_menu: "Menu", settings_cz_posting: "Dreaming", settings_cz_media: "Media and translation",
      settings_audio_volume: "Volume and focus sounds", settings_audio_pack: "Soundpacks", settings_audio_events: "Event earcons", settings_audio_haptics: "Music and haptics", settings_audio_alerts: "Alerts", settings_alert_filters: "Inbox filters order",
      settings_intelligence: "Noctis", settings_ai_model: "Noctis model", settings_ai_cmd: "Commandbar Answers", settings_ai_memory: "Memory", settings_ai_tools: "Tools", settings_ai_audit: "What Noctis did",
      settings_accessibility: "Accessibility",
      settings_a11y_sr: "Sense",
      settings_a11y_vision: "Vision",
      settings_a11y_hearing: "Hearing",
      settings_a11y_motion: "Motion",
      settings_a11y_motor: "Motor",
      settings_a11y_terminal: "Commandbar",
      nexos_app: "App",
      nexos_apps: "Apps",
      credits: "Credits and open source",
      settings_dev: "Dev menu",
      settings_audio: "Earcons",
      settings_keyboard: "Keyboard",
      settings_tabs: "Tabs", settings_tabbar: "Tabs",
      settings_profiletabs: "Tabs",
      settings_apps: "Apps",
      settings_messages: "Chats",
      settings_backup: "Your data",
      settings_cherry: "Noctis",
      settings_about: "About",
      settings_social: "Social",
      feedback: "Send Feedback",
      drafts: "Drafts",
      more: "More",
      about: "About",
      terms: "Terms",
      privacy: "Privacy",
      guidelines: "Community rules",
      child_safety: "Child Safety",
      cherry: "Noctis - DO IT YOUR WAY",
      commands: "Commands",
      project: pdata && pdata.name ? pdata.name : "Project",
      groups: "Circles",
      music: "Music",
      terminal: "Commandbar",
      hour_story: "Our Story",
    };
    // Home: "Looscid - <slogan>"; every other page: just its name (no suffix, no middle dot).
    document.title = page === "feed" ? "Looscid - " + LOOSCID_SLOGAN : (titles[page] || (function () { const h = document.querySelector("#main-content h1"); return h && lcUsStrip(h.textContent) ? lcUsStrip(h.textContent) : "Looscid"; })());
  }, [page, pdata, authUser]);
  // Page changes: the open cue rises (the close cue already fell on Back), and High verbosity says the page name.
  const pcPrev = useRef(null);
  React.useEffect(() => {
    const prev = pcPrev.current; pcPrev.current = page;
    if (prev === null || prev === page) return;
    if (Date.now() - Looscid.LC_PC_BACK_AT > 600) lcPitchCue("open", null, { force: true });
    if (lcVerb() === "high") setTimeout(() => { if (Date.now() - Looscid.LC_ANN_AT > 300) { const h = document.querySelector("#main-content h1"); announce((h && lcUsStrip(h.textContent) ? lcUsStrip(h.textContent) : document.title) + ", page", "nav"); } }, 350);
  }, [page]);

  const renderPage = () => {
    switch(page) {
      case "feed":          return React.createElement(Looscid.FeedPage, { key: "feed" + pageNonce, navigate: navigate, prefs: prefs, cherryCtx: cherryCtx,});
      case "more_discover": // Round 7.16 (#216): an old More/Discover address opens the Discover tab
      case "discover":      return React.createElement(Looscid.DiscoverPage, { navigate: navigate, cherryCtx: cherryCtx,});
      case "alerts":        return React.createElement(Looscid.AlertsPage, { cherryCtx: cherryCtx,});
      case "groups":        return React.createElement(Looscid.GroupsPage, { key: "groups-" + (pdata && pdata.circle != null ? pdata.circle : ""), data: pdata, navigate: navigate, cherryCtx: cherryCtx,});
      case "profile":       return React.createElement(Looscid.ProfilePage, { key: "me" + (pageNonce || ""), navigate: navigate, cherryCtx: cherryCtx, authUser: authUser, onUpdateProfile: handleUpdateProfile,});
      case "liked":         return React.createElement(Looscid.LikedPage, { key: "liked" + pageNonce, navigate: navigate, cherryCtx: cherryCtx,}); // build 148: Liked, in More
      case "lists":         return React.createElement(Looscid.ListsPage, { key: "lists-" + ((pdata && pdata.list) || ""), data: pdata, navigate: navigate, cherryCtx: cherryCtx,}); // build 152 prep (#99, part 4b)
      case "dp":            return pdata ? React.createElement(Looscid.DreamorProfilePage, { key: "dp" + pageNonce, user: pdata, navigate: navigate, cherryCtx: cherryCtx,}) : React.createElement(Looscid.FeedPage, { navigate: navigate, prefs: prefs, cherryCtx: cherryCtx,});
      case "settings_account":        return React.createElement(Looscid.AccountSettings, { key: "acct-" + ((pdata && pdata.tab) || "home"), navigate: navigate, authUser: authUser, onSignOut: handleSignOut, onRenameProfile: handleRenameProfile, onUpdateProfile: handleUpdateProfile, initialTab: pdata && pdata.tab, fromSettings: !!(pdata && pdata.from === "settings"), fromPrivSec: !!(pdata && pdata.from === "privsec"), fromRem: !!(pdata && pdata.from === "rem"), initialFocus: pdata && pdata.focus,});
      case "settings_notifications":  return React.createElement(Looscid.NotificationsSettings, { navigate: navigate, prefs: prefs, setPrefs: setPrefs,});
      case "settings_alert_filters":  return Looscid.AlertFiltersSettings ? React.createElement(Looscid.AlertFiltersSettings, { navigate: navigate,}) : null; // Nov 9 2026
      case "settings_privacy":        return React.createElement(Looscid.PrivacySettings, { navigate: navigate, authUser: authUser, onUpdateProfile: handleUpdateProfile,});
      case "settings_rem":            return React.createElement(Looscid.RemSettings, { navigate: navigate, from: pdata && pdata.from,}); // Nov 8 2026 (js/more.js)
      case "settings_audio": case "settings_audio_volume": case "settings_audio_pack": case "settings_audio_events": case "settings_audio_haptics": case "settings_audio_alerts":
                                      return React.createElement(Looscid.AudioSettings, { key: page, page: page, navigate: navigate,});
      case "settings_keyboard":       return React.createElement(Looscid.KeyboardSettings, { navigate: navigate,});
      case "settings_tabs":           return Looscid.TabsSettings ? React.createElement(Looscid.TabsSettings, { navigate: navigate,}) : null;
      case "settings_tabbar":         return Looscid.TabBarSettings ? React.createElement(Looscid.TabBarSettings, { navigate: navigate,}) : null;
      case "settings_profiletabs":    return Looscid.ProfileTabsSettings ? React.createElement(Looscid.ProfileTabsSettings, { navigate: navigate,}) : null;
      case "settings_apps":           return React.createElement(Looscid.AppsSettings, { navigate: navigate,});
      case "settings_messages":       return React.createElement(Looscid.MessageSettings, { navigate: navigate,});
      case "settings_backup":         return React.createElement(Looscid.BackupSettings, { navigate: navigate, onImported: function () { const acc = loadA11y(); Looscid.A11Y_NOW = acc; setPrefs(function (p) { return Object.assign({}, p, { accessibility: acc }); }); try { setTheme(getSavedTheme() || "dark"); } catch (e) {} },});
      case "settings_customizability": case "settings_cz_theme": case "settings_cz_feeds": case "settings_cz_menu": case "settings_cz_posting": case "settings_cz_media":
                                      return React.createElement(Looscid.CustomizabilitySettings, { key: page, page: page, navigate: navigate, prefs: prefs, setPrefs: setPrefs, theme: theme, setTheme: setTheme,});
      case "settings_accessibility":  return React.createElement(Looscid.AccessibilitySettings, { navigate: navigate, onAskDevice: ()=>setAskDevice(true),});
      case "settings_a11y_sr": case "settings_a11y_vision": case "settings_a11y_hearing": case "settings_a11y_motion": case "settings_a11y_motor": case "settings_a11y_terminal":
                                      return React.createElement(Looscid.A11yCategory, { key: page, page: page, navigate: navigate, prefs: prefs, setPrefs: setPrefs,});
      case "music":         return React.createElement(Looscid.MusicPage, { onBack: ()=>{ const to = termBack.current && termBack.current !== "music" ? termBack.current : "feed"; const op = openers.current.music; delete openers.current.music; setPage(to); setPdata(null);
        // Round 9 fixes (QA round 8): focus fell to the page body (Music opened by its address); now the control that opened it, else the heading.
        setTimeout(() => { lcFocusOpenerOrHeading(op && op.page === to ? op : null); }, 60); },});
      case "terminal":      return React.createElement(Looscid.TerminalPage, { exec: execCommand, onClose: closeTerminal, a11y: prefs.accessibility,});
      case "settings_about":          return React.createElement(Looscid.AboutSettings, { navigate: navigate,});
      case "settings_labs":           return React.createElement(Looscid.LabsSettings, { navigate: navigate,});
      // Round 7.37 (#176): General (About, Updates, Keyboard, Backup, Labs, Commandbar, Reset), Updates, and Settings Order.
      case "settings_general":        return Looscid.GeneralSettings ? React.createElement(Looscid.GeneralSettings, { navigate: navigate,}) : null;
      case "settings_updates":        return Looscid.UpdatesSettings ? React.createElement(Looscid.UpdatesSettings, { navigate: navigate,}) : null;
      case "settings_cz_order":       return Looscid.SettingsOrderSettings ? React.createElement(Looscid.SettingsOrderSettings, { navigate: navigate,}) : null;
      case "nexos_apps":              return React.createElement(Looscid.NexosAppsPage, { navigate: navigate,});
      case "credits":                 return React.createElement(Looscid.CreditsPage, { navigate: navigate,});
      case "settings_dev":            return Looscid.DevMenuPage ? React.createElement(Looscid.DevMenuPage, { navigate: navigate,}) : null;
      case "nexos_app":               return React.createElement(Looscid.NexosAppFrame, { key: (pdata && pdata.id) || "app", app: pdata, navigate: navigate,});
      case "settings_intelligence": case "settings_ai_cherry": case "settings_ai_model": case "settings_ai_cmd": case "settings_ai_memory": case "settings_ai_tools": case "settings_ai_audit":
                                      return React.createElement(Looscid.IntelligenceSettings, { key: page, page: page, navigate: navigate, prefs: prefs, setPrefs: setPrefs, cherryCtx: cherryCtx,});
      case "feedback":                return React.createElement(Looscid.FeedbackPage, { navigate: navigate,});
      case "drafts":        return React.createElement(Looscid.DraftsPage, { navigate: navigate, onLoadDraft: d=>{ Looscid.LC_PENDING_DRAFT = d; setShowCreate("dream"); },}); // Nov 7 2026: opens the draft in New Dream
      case "cherry":        return React.createElement(Looscid.CherryPage, { navigate: navigate, cherryCtx: cherryCtx, data: pdata, onBack: cherryGoBack,});
      case "commands":      return Looscid.CommandsPage ? React.createElement(Looscid.CommandsPage, { exec: execCommand, onBack: commandsGoBack,}) : null;
      case "helpcenter":    return Looscid.HelpCenterPage ? React.createElement(Looscid.HelpCenterPage, { onBack: helpGoBack }) : null;
      case "report_center": return Looscid.ReportCenterPage ? React.createElement(Looscid.ReportCenterPage, { onBack: reportGoBack }) : null;
      case "legal":         return Looscid.LegalPage ? React.createElement(Looscid.LegalPage, { onBack: legalGoBack }) : null;
      case "project":       return Looscid.ProjectPage ? React.createElement(Looscid.ProjectPage, { key: "pj-" + ((pdata && pdata.id) || "x"), data: pdata, onBack: projectGoBack,}) : null;
      case "more":          return React.createElement(Looscid.MorePage, { navigate: navigate, cherryCtx: cherryCtx, authUser: authUser,});
      case "hour_story":    return React.createElement(Looscid.HourStoryPage, { navigate: navigate, back: pdata||"more",});
      case "terms":         return React.createElement(Looscid.PolicyPage, { title: "Terms", content: TERMS_CONTENT, navigate: navigate, back: "settings",});
      case "privacy":       return React.createElement(Looscid.PolicyPage, { title: "Privacy", content: PRIVACY_CONTENT, navigate: navigate, back: "settings",});
      case "guidelines":    return React.createElement(Looscid.PolicyPage, { title: "Community rules", content: GUIDELINES_CONTENT, navigate: navigate, back: "settings",});
      case "child_safety":  return React.createElement(Looscid.PolicyPage, { title: "Child Safety", content: CHILD_SAFETY_CONTENT, navigate: navigate, back: "settings",});
      // Part 40 (#67): Settings and every More item have their own page.
      case "settings": case "more_apps": case "more_create": case "more_alerts": case "more_projects":
                            return React.createElement(Looscid.LcMorePage, { key: page, id: page === "settings" ? "settings" : page.slice(5), navigate: navigate, goRoot: goRoot, unreadNotifs: unreadNotifs, unreadMsgs: unreadMsgs, onBack: function () { moreBack(page === "settings" ? "settings" : page.slice(5)); } });
      default:              return React.createElement(Looscid.FeedPage, { navigate: navigate, prefs: prefs, cherryCtx: cherryCtx,});
    }
  };

  const activeId = ["feed","discover","alerts","more","profile"].includes(page) ? page : null;
  const unreadNotifs = useAlerts().filter(n=>n.unread).length; // round 6: the real alerts
  const unreadMsgs = CONVOS.reduce((a,c)=>a+c.unread, 0) + lcPmUnread(); // build 151 (#72): + private messages (NIP-17)


  // Bottom tab bar: roving tabindex (one Tab stop), arrows/Home/End move, Enter/Space activate,
  // and switching tabs moves focus to the new screen's heading.
  useTabBarTick();
  const tbVis = lcTabBarVisible();
  const tbCustomOn = page === "feed" && tbVis.some(function (t) { return t.custom && t.id === Looscid.LC_FEED; });
  const tbSel = function (t) { return t.custom ? (page === "feed" && Looscid.LC_FEED === t.id) : t.id === "feed" ? (page === "feed" && !tbCustomOn) : (t.id !== "create" && page === t.id); };
  const selIdx = page === "profile" ? tbVis.length : Math.max(0, tbVis.findIndex(tbSel)); // Round 7.14: Profile is the last tab
  const [navFocus, setNavFocus] = useState(selIdx);
  useEffect(() => { setNavFocus(selIdx); }, [selIdx]);
  const headingFocusNext = useRef(false);
  useEffect(() => {
    if (!headingFocusNext.current) return;
    headingFocusNext.current = false;
    setTimeout(() => { const h = document.querySelector("#main-content h1"); if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex","-1"); h.focus(); } }, 0);
  }, [page]);
  const onTabBarKey = e => {
    const tabs = Array.from(e.currentTarget.querySelectorAll('[role="tab"]'));
    const cur = tabs.indexOf(document.activeElement); if (cur < 0) return;
    let n = null;
    if (e.key === "ArrowRight") n = (cur + 1) % tabs.length; else if (e.key === "ArrowLeft") n = (cur - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0; else if (e.key === "End") n = tabs.length - 1;
    if (n === null) return;
    e.preventDefault(); setNavFocus(n); tabs[n].focus();
  };

  // One tab of the tab bar. Same names, sounds and behavior as before; a custom tab opens the feed on that pinned tab.
  // Round 7.12: every tab carries aria-setsize and aria-posinset, counted from the tabs shown now (hidden tabs don't count;
  // More is the last one), so screen readers can say "Home, tab, 1 of 5" even where they don't count tabs themselves.
  const tabBtn = function (t, i) {
    const sel = tbSel(t), ti = navFocus === i ? 0 : -1;
    if (t.id === "create") return React.createElement('button', { key: t.id, className: "nb nb-create", onClick: () => setShowCreate(true), role: "tab", "aria-selected": false, "aria-label": "Create", "aria-haspopup": "dialog", "aria-setsize": tbVis.length + 1, "aria-posinset": i + 1, tabIndex: ti },
      React.createElement(Ic.Pls, {"aria-hidden":"true", style:{width:22,height:22}}), React.createElement('span', {"aria-hidden":"true"}, "Create"));
    if (t.id === "alerts") return React.createElement('button', { key: t.id, className: "nb" + (sel ? " on" : ""), onClick: () => { headingFocusNext.current = page!=="alerts"; goRoot("alerts"); }, role: "tab", "aria-selected": sel, "aria-current": sel ? "page" : undefined,
        "aria-label": "Inbox" + ((unreadNotifs+unreadMsgs)>0 ? " (" + (unreadNotifs+unreadMsgs) + ")" : "") /* Round 7.17 (#149, #150): Alerts plus Chats, count in parens */, "aria-controls": "main-content", "aria-setsize": tbVis.length + 1, "aria-posinset": i + 1, tabIndex: ti },
      React.createElement('div', {style:{position:"relative"}}, React.createElement(Ic.Bell, {"aria-hidden":"true", style:{width:22,height:22}}),
        (unreadNotifs+unreadMsgs) > 0 && React.createElement('span', { className: "nbdg", "aria-hidden": "true" }, unreadNotifs+unreadMsgs)),
      React.createElement('span', {"aria-hidden":"true"}, "Inbox"));
    const go = t.custom ? function () { headingFocusNext.current = !sel; goRoot("feed"); if (Looscid.LC_FEED !== t.id) lcSetFeed(t.id, true); }
      : function () { headingFocusNext.current = page !== t.id || tbCustomOn; if (t.id === "feed" && tbCustomOn) lcSetFeed("for you", true); goRoot(t.id); };
    return React.createElement('button', { key: t.id, className: "nb" + (sel ? " on" : "") + (t.custom ? " nb-custom" : ""), onClick: go, role: "tab", "aria-selected": sel, "aria-current": sel ? "page" : undefined, "aria-label": String(t.l||"").replace(/[\uE000-\uF8FF]/g, "").trim(), "aria-controls": "main-content", "aria-setsize": tbVis.length + 1, "aria-posinset": i + 1, tabIndex: ti },
      t.custom ? React.createElement('span', {"aria-hidden":"true", className:"nb-cust-ic"}, t.pin && t.pin.kind === "tag" ? "#" : t.pin && t.pin.kind === "person" ? "@" : t.pin && t.pin.kind === "list" ? "\u2630" : "\u2605") : React.createElement('div', {"aria-hidden":"true", className:"nb-check"}),
      React.createElement('span', {"aria-hidden":"true", className: t.custom ? "nb-cust-l" : undefined}, t.l));
  };

  // First run: the onboarding is the whole screen, so nothing behind it is reachable.
  // (Nov 8 2026: so below this line showWelcome is always false, and the checks under it don't test it again.)
  if (showWelcome) return React.createElement(LooscidOnboarding, { onDone: ()=>{ setShowWelcome(false);
    // Nov 7 2026: leaving the welcome opened from /welcome puts Home's address back.
    if (Looscid.lcWelcomeAt) { Looscid.lcWelcomeAt = false; const H = hist.current; H.mode = "replace"; H.modeUntil = Date.now() + 1200; histSyncSoon(); } },});

  return (
    React.createElement('div', { className: "app",}
      , lh(LcUpdateBanner, null)
      /* Part 35 (2three1y, Oct 12 4:50 PM): Commandbar is a More feature only. The floating Commandbar button is gone (it sat
         over page headers and caught taps meant for Edit profile); More has "Open Commandbar", and Control+K or Command+K still work. */
      , Looscid.A11Y_NOW.skipLinks !== false && lh('a', { href: "#main-content", className: "skip-link", onClick: e => { e.preventDefault(); const h = document.querySelector("#main-content h1"); if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus(); } } }, "Skip to content")
      /* Build 194 (Carter, Oct 26 2026 8:24 and 8:31 PM: "All Looscid stuff should have the Looscid logo. It should also be on
         the Site", "The logo on the page"): the top bar shows the Looscid logo on every page, left of Create. No word Looscid
         sits next to it here, so the picture itself is named Looscid logo (one stop). It is not a link and not in
         a heading, so every page still has exactly one h1 and its spoken text is unchanged.
         Build 195 (Carter, Oct 28 2026): its alt text is just "Looscid". */
      , lh('div', { className: "lc-topbar" },
        lh(LcLogo, { size: 40, alt: LC_LOGO_ALT, className: "lc-topbar-logo" }),
        React.createElement('button', { type: "button", className: "btn", onClick: () => setShowCreate(true), "aria-label": "Create", "aria-haspopup": "dialog" }, "Create"))
      , React.createElement('main', {id:"main-content", style:{display:"contents"}}, renderPage())
      , lh(LcResetHost, null)
      , lh(LcLogoutHost, null)
      , lh(LcKeyGateHost, null)
      , loggedOutAsk && lh(LcLoggedOutAsk, { navigate: navigate, onDone: function () { setLoggedOutAsk(false); } })
      , lh(LcThreadNudge, null)
      , lh(LcFooterHost, { page: page, navigate: navigate }
      , undo && lh(LcUndoBar, { undo: undo })
      /* Tab bar: Home | Discover | Create | Alerts | More by default; Settings > Tab Bar changes it (build 151, #75) */
      , React.createElement('div', { role: Looscid.A11Y_NOW.skipLinks !== false ? "navigation" : undefined, 'aria-label': Looscid.A11Y_NOW.skipLinks !== false ? "Main" : undefined, className: "bnav-wrap",}, React.createElement('nav', {
          className: "bnav",
          role: "tablist",
          "aria-label": "Main navigation",
          onKeyDown: onTabBarKey,
        }
        // Build 151 (#75): the tabs come from Settings > Tab Bar (shown or hidden, in your order, plus custom tabs). More is always last.
        , tbVis.map(function (t, i) { return tabBtn(t, i); })
        /* Round 7.14 (Carter, Oct 24 2026): the last tab is Profile, your own profile, and its More button holds what the More
           menu held. The tab keeps its class and its place (always last, always shown); only its name and what it opens changed. */
        , React.createElement('button', {
            className: "nb-menu" + (page === "profile" ? " on" : ""),
            onClick: () => { setShowMenu(false); headingFocusNext.current = page !== "profile"; goRoot("profile"); },
            role: "tab",
            "aria-selected": page === "profile",
            // Carter, Nov 7 2026 8:07 PM: like the June Dream Board tabs, VoiceOver says "current page" on the tab you're on.
            "aria-current": page === "profile" ? "page" : undefined,
            "aria-label": "Profile",
            "aria-controls": "main-content",
            // Round 7.12: position for screen readers ("Profile, tab, 5 of 5"); Profile is always last and always shown.
            "aria-setsize": tbVis.length + 1,
            "aria-posinset": tbVis.length + 1,
            tabIndex: navFocus===tbVis.length ? 0 : -1,
          },
          React.createElement('div', {"aria-hidden":"true", className:"nb-menu-ic"},
            React.createElement(Ic.Usr, {style:{width:18,height:18}})
          ),
          React.createElement('span', {"aria-hidden":"true"}, "Profile")
        )
      )))
      , composeReq && Looscid.LcComposer && React.createElement(Looscid.LcComposer, Object.assign({ key: "cmp-" + composeReq.n }, composeReq, { prefs: prefs, navigate: navigate, cherryCtx: cherryCtx, onClose: function () { setComposeReq(null); } }))
      , showCreate && React.createElement(Looscid.CreateMenu, { start: typeof showCreate === "string" ? showCreate : undefined, onClose: ()=>setShowCreate(false), onCircleCreate: c=>setAppGroups(gs=>gs.some(x=>x.id===c.id)?gs:[...gs,c]), prefs: prefs, navigate: navigate, cherryCtx: cherryCtx, drafts: drafts, onDraftSave: ()=>setDrafts(getDrafts()),})
      , showMenu && React.createElement(MainMenu, { key: menuInit ? "m-" + menuInit.n : "m", initOpen: menuInit && menuInit.open, initFocus: menuInit && menuInit.focus, onClose: ()=>{ setShowMenu(false); setMenuInit(null); }, navigate: navigate, goRoot: goRoot, prefs: prefs, unreadNotifs: unreadNotifs, unreadMsgs: unreadMsgs, appDreams: appDreams,})
      , showAnalytics && React.createElement(AnalyticsBanner, { onDone: () => setShowAnalytics(false),})
      , showHabitCard && React.createElement(HabitInsightCard, { onDismiss: ()=>setShowHabitCard(false),})
      , cmdOpen && Looscid.lcCmdOn() && lh(CommandBar, { onClose: closeCmd, exec: execCommand, onFull: function () { setCmdOpen(false); cmdReturn.current = null; if (page !== "terminal") termBack.current = page; navigate("terminal"); } })
      , askDevice && getWelcomeSeen() && lh(DeviceQuestion, { onDone: onDeviceDone })
      // Nov 9 2026 (Carter): Local mode is gone, and so is its "Switch to the Looscid server?" question. In its place: "Your
      // Dreams were synced to Rem", once, when older Dreams go up (js/remsync.js). Always on the page so its live region is ready.
      , Looscid.LcRemSynced && lh(Looscid.LcRemSynced, { navigate: navigate })
      , showBoot && !askDevice && lh(LcBoot, { onDone: function () { try { sessionStorage.setItem("looscid_booted", "1"); } catch (e) {} setShowBoot(false); focusMainHeading(); } })
      , showSymPicker && React.createElement(Looscid.SymbolPicker, { onInsert: s=>{ if(symTarget)symTarget(s); setShowSymPicker(false); setSymTarget(null); }, onClose:()=>setShowSymPicker(false),})
    )
  );
}

/* --- Plain DOM helpers (no framework) ------------------------------------
   Tabs written in plain JavaScript build their screens with lcEl(tag, props, ...children),
   which returns real DOM nodes, and redraw with lcPatch(), which updates the screen in place:
   nodes that stay keep their focus, their caret and what a screen reader is on.
   Props follow the HTML/ARIA names (className, htmlFor and tabIndex are accepted, as in the
   React code these tabs came from), style takes an object, and onX names a listener. */
const LC_SVG_TAGS = new Set(["svg", "path", "line", "polyline", "polygon", "circle", "rect", "g", "ellipse", "defs", "use"]);
const LC_UNITLESS = new Set(["flex", "flexGrow", "flexShrink", "fontWeight", "lineHeight", "opacity", "order", "zIndex", "zoom", "gridRow", "gridColumn", "aspectRatio"]);
const LC_ATTR_NAMES = { className: "class", htmlFor: "for", tabIndex: "tabindex", strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin", viewBox: "viewBox", readOnly: "readonly", maxLength: "maxlength", autoComplete: "autocomplete", spellCheck: "spellcheck", autoFocus: "autofocus", colSpan: "colspan" };
const LC_BOOL_ATTRS = new Set(["disabled", "checked", "readonly", "required", "hidden", "multiple", "selected", "open", "autofocus"]);
function lcListen(e) { const f = this.__lcOn && this.__lcOn[e.type]; if (f) return f.call(this, e); }
function lcEventName(el, k) {
  const n = k.slice(2).toLowerCase();
  if (n === "change" && /^(INPUT|TEXTAREA)$/.test(el.tagName) && !/^(checkbox|radio|file)$/.test(el.type)) return "input"; // as React's onChange: every keystroke
  if (n === "focus") return "focusin"; if (n === "blur") return "focusout"; // as React: they bubble
  if (n === "doubleclick") return "dblclick";
  return n;
}
/* Styles are set one property at a time, in order, as React did (a CSS text would drop some var() longhands). */
function lcApplyStyle(el, st) {
  Object.keys(st).forEach(function (k) {
    const v = st[k]; if (v == null || typeof v === "boolean" || v === "") return;
    const val = typeof v === "number" && v !== 0 && !LC_UNITLESS.has(k) ? v + "px" : String(v).trim();
    if (k.indexOf("--") === 0) el.style.setProperty(k, val); else el.style[k] = val;
  });
}
function lcAppend(el, kids) {
  kids.forEach(function (c) {
    if (c == null || c === false || c === true || c === "") return;
    if (Array.isArray(c)) return lcAppend(el, c);
    el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  });
}
function lcEl(tag, props) {
  const kids = Array.prototype.slice.call(arguments, 2);
  const el = LC_SVG_TAGS.has(tag) ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
  const p = props || {};
  Object.keys(p).forEach(function (k) {
    const v = p[k];
    if (k === "key") { el.__lcKey = v; return; }
    if (k === "ref") { el.__lcRef = v; return; }
    if (k === "style") { if (v && typeof v === "object") { el.__lcStyle = v; lcApplyStyle(el, v); } else if (v) el.setAttribute("style", v); return; }
    if (/^on[A-Z]/.test(k)) { if (typeof v === "function") { el.__lcOn = el.__lcOn || {}; el.__lcOn[lcEventName(el, k)] = v; } return; }
    if (k === "value" && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) { el.__lcValue = v == null ? "" : String(v); return; }
    if (k === "checked" && el.tagName === "INPUT") { el.__lcChecked = !!v; if (v) el.setAttribute("checked", ""); return; }
    if (k === "defaultValue") { el.__lcValue0 = v == null ? "" : String(v); return; }
    const a = LC_ATTR_NAMES[k] || k;
    if (v == null || v === false && !/^aria-/.test(a)) return;
    if (LC_BOOL_ATTRS.has(a)) { if (v) el.setAttribute(a, ""); return; }
    el.setAttribute(a, v === true ? "true" : String(v));
  });
  el.__lcAttrs = Array.prototype.map.call(el.attributes, function (a) { return a.name; });
  lcAppend(el, kids);
  return el;
}
/* Finish a node that is new on screen: listeners, input values, refs. */
function lcWire(el) {
  if (el.nodeType !== 1) return;
  if (el.__lcOn) Object.keys(el.__lcOn).forEach(function (t) { if (!el.__lcBound) el.__lcBound = {}; if (!el.__lcBound[t]) { el.addEventListener(t, lcListen); el.__lcBound[t] = true; } });
  if (el.__lcValue != null) { if (el.value !== el.__lcValue) el.value = el.__lcValue; el.setAttribute("value", el.__lcValue); }
  else if (el.__lcValue0 != null && !el.__lcValueSet) { el.value = el.__lcValue0; el.__lcValueSet = true; }
  if (el.__lcChecked != null) el.checked = el.__lcChecked;
  if (el.__lcRef) { if (typeof el.__lcRef === "function") el.__lcRef(el); else el.__lcRef.current = el; }
  for (let c = el.firstChild; c; c = c.nextSibling) lcWire(c);
}
function lcSame(a, b) { return a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.tagName === b.tagName && (a.id || "") === (b.id || "") && a.__lcKey === b.__lcKey && (a.tagName !== "INPUT" || a.type === b.type))); }
/* Make node a look like node b, keeping a (and its focus). */
function lcMorph(a, b) {
  if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  // Only attributes this code set are removed; ones added by others (the braille labels) stay, as with React.
  (a.__lcAttrs || []).forEach(function (n) { if (!b.hasAttribute(n)) a.removeAttribute(n); });
  for (let i = 0; i < b.attributes.length; i++) { const at = b.attributes[i]; if (a.getAttribute(at.name) === at.value) continue;
    if (at.name === "style" && b.__lcStyle) { a.removeAttribute("style"); lcApplyStyle(a, b.__lcStyle); } else a.setAttribute(at.name, at.value); }
  a.__lcAttrs = b.__lcAttrs; a.__lcStyle = b.__lcStyle;
  a.__lcOn = b.__lcOn; a.__lcRef = b.__lcRef; a.__lcValue = b.__lcValue; a.__lcChecked = b.__lcChecked; if (a.__lcValue0 == null) a.__lcValue0 = b.__lcValue0;
  if (a.__lcOn) Object.keys(a.__lcOn).forEach(function (t) { if (!a.__lcBound) a.__lcBound = {}; if (!a.__lcBound[t]) { a.addEventListener(t, lcListen); a.__lcBound[t] = true; } });
  if (a.__lcValue != null) { if (a.value !== a.__lcValue) a.value = a.__lcValue; if (a.getAttribute("value") !== a.__lcValue) a.setAttribute("value", a.__lcValue); }
  if (a.__lcChecked != null && a.checked !== a.__lcChecked) a.checked = a.__lcChecked;
  if ("disabled" in a && a.disabled !== b.hasAttribute("disabled")) a.disabled = b.hasAttribute("disabled");
  if (a.__lcRef) { if (typeof a.__lcRef === "function") a.__lcRef(a); else a.__lcRef.current = a; }
  lcMorphKids(a, Array.prototype.slice.call(b.childNodes));
}
function lcMorphKids(a, want) {
  // A node marked __lcKeep (the page's end box: tab bar, then footer) is not this screen's; it is left where it is.
  const old = Array.prototype.slice.call(a.childNodes).filter(function (o) { return !o.__lcKeep; }), used = new Set(), keyed = new Map();
  old.forEach(function (o) { if (o.__lcKey != null) keyed.set(o.__lcKey, o); });
  let oi = 0;
  want.forEach(function (w, i) {
    let m = null;
    if (w.__lcKey != null) { m = keyed.get(w.__lcKey) || null; if (m && (used.has(m) || !lcSame(m, w))) m = null; }
    else { while (oi < old.length && (old[oi].__lcKey != null || used.has(old[oi]))) oi++; if (oi < old.length && lcSame(old[oi], w)) { m = old[oi]; oi++; } }
    const at = a.childNodes[i] || null;
    if (m) { used.add(m); lcMorph(m, w); if (m !== at) a.insertBefore(m, at); }
    else { a.insertBefore(w, at); used.add(w); lcWire(w); }
  });
  Array.prototype.slice.call(a.childNodes).forEach(function (c) { if (!used.has(c) && !c.__lcKeep) a.removeChild(c); });
}
/* Draw view() into host: the first time it builds, later it patches. view returns one element;
   its attributes go on host itself, so the screen has no extra wrapper element. */
function lcPatch(host, node) {
  if (!host.__lcDrawn) { for (let i = 0; i < node.attributes.length; i++) host.setAttribute(node.attributes[i].name, node.attributes[i].value); if (node.__lcStyle) { host.removeAttribute("style"); lcApplyStyle(host, node.__lcStyle); } host.__lcStyle = node.__lcStyle; host.__lcAttrs = node.__lcAttrs; host.__lcOn = node.__lcOn; lcMorphKids(host, Array.prototype.slice.call(node.childNodes)); lcWire(host); host.__lcDrawn = true; return; }
  lcMorph(host, node);
}
/* A screen written in plain JavaScript, shown inside the frame. start(host, props) draws it and
   returns { update(props), stop() }. The frame gives it one element and never touches it again. */
function lcPlainScreen(name, start) {
  const C = function (props) {
    const ref = useRef(null), it = useRef(null);
    React.useLayoutEffect(function () { it.current = start(ref.current, props); return function () { if (it.current && it.current.stop) it.current.stop(); it.current = null; }; }, []);
    React.useLayoutEffect(function () { if (it.current && it.current.update) it.current.update(props); });
    return lh('div', { ref: ref });
  };
  C.displayName = name;
  return C;
}
/* Plain versions of the shared pieces the plain tabs use (same markup as the React ones). */
function lcAvEl(user, size) {
  size = size || 40;
  return lcEl('div', { className: "av", role: "img", "aria-label": (user.name || user.initials) + "'s profile picture",
    style: { width: size, height: size, fontSize: size * 0.35, background: "linear-gradient(135deg," + (user.color || "#6d28d9") + ",#a855f7)" } },
    lcEl('span', { "aria-hidden": "true" }, user.initials));
}
const LC_ICON_PATHS = {
  Snd: [["line", { x1: "22", y1: "2", x2: "11", y2: "13" }], ["polygon", { points: "22 2 15 22 11 13 2 9 22 2" }]],
  Bck: [["polyline", { points: "15 18 9 12 15 6" }]],
  Chv: [["polyline", { points: "9 18 15 12 9 6" }]],
};
function lcIconEl(name, props) {
  const parts = LC_ICON_PATHS[name] || [];
  return lcEl.apply(null, ['svg', Object.assign({ "aria-hidden": "true", focusable: "false" }, props || {}, { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.9" })].concat(parts.map(function (p) { return lcEl(p[0], p[1]); })));
}
function lcBackHeaderEl(title, onBack, right) {
  return lcEl('div', { className: "hdr" },
    lcEl('div', { className: "hdr-row" },
      lcEl('button', { className: "bi", onClick: onBack, "aria-label": "Back" }, lcIconEl("Bck", { style: { width: 21, height: 21 } })),
      lcEl('h1', { className: "hdr-title", tabIndex: -1 }, title),
      right));
}
function lcBlockedHiddenEl(what, shown, onShow, child) {
  if (shown) return child;
  return lcEl('div', { className: "lc-cw lc-bw", role: "group", "aria-label": "Hidden: contains a blocked word" },
    lcEl('p', { className: "lc-cw-t" }, "Hidden: contains a blocked word"),
    lcEl('button', { type: "button", className: "btn bgb lc-btn", onClick: onShow }, "Show " + (what || "it")));
}
Object.assign(Looscid, { lcEl, lcPatch, lcMorph, lcPlainScreen, lcAvEl, lcIconEl, lcBackHeaderEl, lcBlockedHiddenEl, LC_ICON_PATHS });

/* DreamText as plain DOM: paragraphs with <br>, hashtags in <span class="dc-tag">. */
function lcDreamTextEl(text, style) {
  const kids = [];
  (text || "").split("\n").forEach(function (para, pi) {
    if (pi > 0) kids.push(lcEl('br', { key: "b" + pi }));
    para.split(/(#\w+)/g).forEach(function (part, i) {
      if (!part) return;
      kids.push(part.startsWith('#') ? lcEl('span', { key: pi + "_" + i, className: "dc-tag" }, part) : part);
    });
  });
  return lcEl('span', { style: Object.assign({ whiteSpace: "pre-wrap" }, style || {}) }, kids);
}
Looscid.lcDreamTextEl = lcDreamTextEl;
})(window.Looscid = window.Looscid || {});

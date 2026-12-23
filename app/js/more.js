/* Looscid more.js: the More tab: Settings, LooscidID pages, About, Apps and the other pages it opens.
   Plain script (not a module). Everything it shares goes on window.Looscid; see docs/dev/FILES.md for the load order. */
(function (Looscid) {
const { A11Y_DEFAULTS, A11Y_KEY, A11ySwitch, AlertDialog, Av, BackHeader, Cbx, CommentView, DREAMS_INIT, DreamCard, Earcon, GROUPS, ID_PROVIDERS, Ic, LC_A11Y_CATS, LC_A11Y_PAGE, LC_ALERT_PREFS_KEY, LC_ALERT_TYPES, LC_AUDIO_CATS, LC_BOOT, LC_BR_BUILTIN, LC_BR_MAX, LC_BUILTIN_KEYS, LC_EXPORT_KEYS, LC_FEED_MODES, LC_FIND_KEY, LC_MSG_CATS, LC_NEXOS_APPS, LC_NEXOS_SHELL, LC_SECTIONS, LC_SET, LC_SETTINGS_KEY, LC_SET_BY, LC_SR_NAMES_DEF, LC_UPDATE_AUTO_KEY, LID_NOSTR_SK_KEY, LOOSCID_BUILD, LOOSCID_RELEASED, LOOSCID_SLOGAN, LOOSCID_VERSION, LcCmdLog, LcFindMeSwitch, LcFindMeLine, LcMenu, LcSpeech, ME, MUSIC_GENRES, MenuPopupButton, Music, PROVIDER_NAMES, SecretField, TRENDING, USERS, announce, getAIPrefs, getActivity, getDrafts, getIdentity, getLocalProfile, getMethods, getTopics, hexToBytes, lcAiOn, lcAlertCats, lcAlertPrefs, lcAlerts, lcAlertsMarkAll, lcAppItems, lcAudCustom, lcBlocked, lcBlockedSet, lcBrCreate, lcBrDate, lcBrDelete, lcBrForget, lcBrList, lcBrNotice, lcBrRename, lcBrSelect, lcBrStamp, lcBrUndo, lcBrUsePast, lcBrowserName, lcCatState, lcCheckUpdate, lcCloseProps, lcDownloadSettings, lcFeedMode, lcHandle, lcHapticsSupported, lcHints, lcIdbDo, lcKeyName, lcLoadCustomPack, lcNexosSend, lcOpenReset, lcPitchCue, lcQuietNow, lcReleasedText, lcSectionTitle, lcSet, lcSpoken, lcSrName, lcStorageKB, lcTranslateOk, lcUpdateAuto, lcValueText, lcVerb, lcVersionLabel, lcBuildName, lcOldVersion, lcCodenamed, lcCodenameLabel, lcWords, lh, logActivity, removeMethod, sanitizeInput, setAIPrefs, shortNpub, systemReducedMotion, updateLocalProfile, useA11yNow, useCats, useCmdHistory, useCmdLog, useDreams, useEffect, useEnterSubmit, useKeyboardInset, useOAuthReturn, useRef, useState } = Looscid;
const { lcMax, lcCap, lcLimit } = Looscid; // Nov 1 2026: Custom character limits (core.js)
Object.assign(Looscid, { ListsPage, ProfileLists, ProfileTabsSettings, CreditsPage, ProfileView, ProfilePage, DreamorProfilePage, AccountSettings, LcAudience, lcCatSave, LcCatCustomize, MessageSettings, NotificationsSettings, PrivacySettings, LcResetLast, LcTabs, LcBlockedPanel, LcPrivacyMedia, FeedSwitchSetting, LcCatMenu, LcCatPage, CustomizabilitySettings, lcSetAiPref, IntelligenceSettings, lcMenuList, lcSubLine, AccessibilitySettings, A11yCategory, AboutSettings, MorePage, MoreAppsGroup, FeedbackPage, PolicyPage, HourStoryPage, normalizeUrl, fieldValueText, ProfileInfoList, ChangeInfoScreen, LcProfileEditor, useProfileEditor, lcJoin, methodLabel, getStoredNostrSk, ComingSoonPanel, LoginMethods, lcGetIds, lcSaveIds, lcBech32Polymod, lcDecodeBech32Key, lcCheckId, lcVerifyId, LcKeysPanel, lcIdLabel, lidWhen, thisDeviceLabel, localDataSummary, exportLocalData, deleteLocalData, LooscidIDManager, lcUnzip, lcCheckPackFiles, lcAutoMap, lcUpdateAutoSet, lcPitchPreview, MusicPage, lcAudCustomSet, useBlocked, lcAlertPrefsSet, termOutputOpen, setTermOutputOpen, lcOsName, lcAboutInfo, AboutLooscidMore, TerminalPage, LabsSettings, lcAppGet, lcAppPut, LcAppRange, AppsSettings, NexosAppsPage, NexosAppFrame, lcLinkedProviders, LcSetRow, LcWordsRow, LcVoiceRow, LcResetBtn, LcSection, BrailleStyle, LcVerbosityPanel, SrTabs, LcSpeechTest, LcSrRename, AudioSettings, LcPackImport, lcShortcutOk, KeyboardSettings, TabBarSettings, lcImportSettings, BackupSettings });

/* --- PROFILE (OWN) ----------------------- */

/* --- Profile (one view for you and for other Dreamors) ----------------------
   Build 147 (2three1y, Oct 10 2026): the profile is recreated from Feditext's profile (Feditext by Metabolist,
   GPL-3.0; no Feditext code is used, only its layout, order and controls), written fresh for Looscid.
   Feditext's order: avatar, the relationship buttons (Direct message, Follow / Following), the name, @handle with
   "Follows you" / "Muted" / "Blocked", "N Dreams • Joined", a private note, fields, bio, the Following and
   Followers count buttons (each opens its own list page) and the tab row (Dreams, Replies, Redreams,
   Media). Its top menu (Share, Hide/Show Redreams, Add/Edit note, Mute, Block, Report) is a More button that
   expands inline. 2three1y's own asks sit where Feditext's closest part is: Edit profile (the same LooscidID editor
   as Settings), a Liked tab (yours: everything you liked; others': the Dreams of yours they liked) and an About tab. */
const LC_PROFILE_MORE_KEY = "looscid_profile_more_open", LC_PROFILE_RD_KEY = "looscid_profile_rd_show";
// Build 150, part 16: Dreamor options is a real pop-up menu that never remembers being open. The old open state is cleared once.
// Round 7.6 (2three1y, Oct 14 4:57 PM): the "Liked tab" switches in Settings, Privacy are gone (others only ever see the Dreams
// of theirs you liked), so their old saved choice (looscid_liked_public) is cleared the same way. Old backups that carry it
// still import; the key is simply not read any more.
try { localStorage.removeItem(LC_PROFILE_MORE_KEY); localStorage.removeItem("looscid_liked_public"); } catch (e) {}
function lcRdShow() { try { const v = localStorage.getItem(LC_PROFILE_RD_KEY); return v === "quotes" || v === "redreams" ? v : "both"; } catch (e) { return "both"; } }
function lcFmtJoined(t) { try { return new Date(+t).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }); } catch (e) { return ""; } }
/* Build 149 (2three1y, Oct 11 3:21 AM): "Joined" shows the full date and the time the LooscidID was made, in the
   viewer's own time zone, e.g. "Thursday, October 2, 2024 at 5:01 PM (Eastern Time)". A date stored without a time
   is shown as a date only (no time is made up); any other stored text is shown as it was stored. */
function lcTzName(d) {
  const pick = function (style) { try { const p = new Intl.DateTimeFormat(undefined, { timeZoneName: style }).formatToParts(d || new Date()).find(function (x) { return x.type === "timeZoneName"; }); return p && p.value && !/^(GMT|UTC)[+-]?/.test(p.value) ? p.value : ""; } catch (e) { return ""; } };
  return pick("longGeneric") || pick("long") || "your time zone";
}
function lcOwnCreatedAt(lp) {
  if (!lp) return "";
  if (lp.createdAt) return lp.createdAt;
  try { const a = (Looscid.getActivity ? Looscid.getActivity() : JSON.parse(localStorage.getItem("looscid_security_activity") || "[]")).filter(function (x) { return /LooscidID created/i.test(x.what || ""); }).pop(); if (a && a.at) return a.at; } catch (e) {}
  const m = /^local-([0-9a-z]{8})/.exec(lp.uid || ""); if (m) { const t = parseInt(m[1], 36); if (t > 1.6e12 && t <= Date.now()) return t; }
  return lp.joined || "";
}
function lcJoinedText(v) {
  if (v == null || v === "") return "";
  let ts = null;
  if (typeof v === "number" || /^\d{9,}$/.test(String(v))) ts = +v;
  else if (/^\d{4}-\d{2}-\d{2}$/.test(String(v))) {
    const m = String(v).split("-"); const d = new Date(+m[0], +m[1] - 1, +m[2]);
    try { return d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }); } catch (e) { return String(v); }
  } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(v))) ts = Date.parse(String(v));
  if (ts == null || !isFinite(ts)) return String(v);
  if (ts < 1e11) ts = ts * 1000; // seconds (Nostr created_at)
  const d = new Date(ts);
  try {
    const day = d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    const time = d.toLocaleTimeString(undefined, Looscid.lcTimeOpts()); // round 9: follows Time format
    return day + " at " + time + " (" + lcTzName(d) + ")";
  } catch (e) { return d.toString(); }
}
// Media tab "Show" radios (build 149): does a Dream carry images, videos, or both?
const LC_IMG_RE = /\.(jpe?g|png|gif|webp|avif|heic)(\?|#|\s|$)/i, LC_VID_RE = /\.(mp4|mov|webm|m4v)(\?|#|\s|$)/i;
function lcDreamMediaKinds(d) {
  const r = { img: false, vid: false, any: false };
  if (!d) return r;
  (Array.isArray(d.media) ? d.media : []).forEach(function (m) {
    const t = typeof m === "string" ? m : String((m && (m.type || m.mime || m.kind)) || "") + " " + String((m && (m.url || m.src)) || "");
    if (/video|^vid/i.test(t) || LC_VID_RE.test(t)) r.vid = true; else if (/image|^img|photo|gif/i.test(t) || LC_IMG_RE.test(t)) r.img = true;
    r.any = true;
  });
  if (Array.isArray(d.images) && d.images.length) r.img = r.any = true;
  if (Array.isArray(d.videos) && d.videos.length) r.vid = r.any = true;
  const tx = String(d.text || "");
  if (LC_IMG_RE.test(tx)) r.img = r.any = true;
  if (LC_VID_RE.test(tx)) r.vid = r.any = true;
  return r;
}
const LC_PROFILE_MEDIA_KEY = "looscid_profile_media_show";
function lcMediaShow() { try { const v = localStorage.getItem(LC_PROFILE_MEDIA_KEY); return v === "images" || v === "videos" ? v : "both"; } catch (e) { return "both"; } }
/* The bio, shown the way Feditext shows an account's bio (its "note"): rich text in paragraphs, line breaks kept,
   and links, mentions and hashtags as real links. A bio that arrives as HTML (Mastodon) keeps only its paragraphs,
   line breaks and links; a plain-text bio (Looscid, Nostr) is split into paragraphs on blank lines. A mention of a
   Dreamor Looscid knows opens their profile; @name@server opens it on that server; a hashtag opens Discover. */
function lcBioLinkify(text, key, navigate) {
  const out = [];
  const re = /(https?:\/\/[^\s<>"']+)|(^|[^\w@])(@[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*(?:@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})?)|(^|[^\w&#])(#[A-Za-z0-9_\u00C0-\uFFFF]+)/g;
  let last = 0, m, i = 0;
  const str = String(text || "");
  while ((m = re.exec(str))) {
    let start = m.index, lead = "";
    if (m[3]) { lead = m[2] || ""; } else if (m[5]) { lead = m[4] || ""; }
    start += lead.length;
    if (start > last) out.push(str.slice(last, start));
    const k = key + "-" + (i++);
    if (m[1]) {
      let url = m[1], trail = "";
      const t = url.match(/[.,!?;:)\]}'"]+$/); if (t) { trail = t[0]; url = url.slice(0, -trail.length); }
      out.push(lh('a', { key: k, href: url, target: "_blank", rel: "noopener noreferrer me" }, url.replace(/^https?:\/\//, "").replace(/\/$/, "")));
      if (trail) out.push(trail);
      last = m.index + m[0].length; continue;
    }
    if (m[3]) {
      const mention = m[3], parts = mention.slice(1).split("@");
      const known = parts.length === 1 ? (Looscid.lcHandle(ME.handle || "") === Looscid.lcHandle(mention) ? ME : (USERS || []).find(function (u) { return u && Looscid.lcHandle(u.handle || "") === Looscid.lcHandle(mention); })) : null;
      if (known) out.push(lh('a', { key: k, href: "#dreamor-" + parts[0], onClick: function (e) { e.preventDefault(); if (navigate) navigate(known === ME ? "profile" : "dp", known); } }, mention));
      else if (parts.length === 2) out.push(lh('a', { key: k, href: "https://" + parts[1] + "/@" + parts[0], target: "_blank", rel: "noopener noreferrer" }, mention));
      else out.push(mention);
      last = m.index + m[0].length; continue;
    }
    const tag = m[5];
    out.push(lh('a', { key: k, href: "#discover-" + encodeURIComponent(tag.slice(1)), onClick: function (e) { e.preventDefault(); Looscid.LC_DISCOVER_NEXT_Q = tag; if (navigate) navigate("discover"); } }, tag));
    last = m.index + m[0].length;
  }
  if (last < str.length) out.push(str.slice(last));
  return out;
}
function lcBioLines(text, key, navigate) {
  const kids = [];
  String(text).split("\n").forEach(function (line, j) { if (j) kids.push(lh('br', { key: key + "-br" + j })); kids.push.apply(kids, lcBioLinkify(line, key + "-" + j, navigate)); });
  return kids;
}
// A field's value: HTML (Mastodon) is read as its text, then links, mentions and hashtags become real links.
function lcFieldValue(v, key, navigate) {
  let t = String(v == null ? "" : v);
  if (/<[a-z][^>]*>/i.test(t) && typeof DOMParser !== "undefined") { try { t = new DOMParser().parseFromString("<div>" + t + "</div>", "text/html").body.textContent || ""; } catch (e) {} }
  return lcBioLinkify(t.replace(/\s+/g, " ").trim(), key, navigate);
}
/* Part 35 (2three1y, Oct 12 4:43 PM): bios and Circle descriptions can hold Markdown and code, with no length limit.
   This turns Markdown into real elements, never HTML: headings, lists, quotes, links, bold, italic, inline code and
   fenced code blocks. Raw HTML is shown as text, scripts never run, and links only open http, https or mailto.
   A code block is a <pre> you can reach (Tab or VoiceOver) named "Code" plus its language, so a screen reader and a
   braille display read it line by line. Plain text keeps working as before: links, @mentions and #hashtags. */
function lcMdSafeHref(u) { u = String(u || "").trim(); return /^(https?:\/\/|mailto:)/i.test(u) ? u : null; }
function lcMdInline(text, key, navigate) {
  const out = []; let last = 0, n = 0, m;
  const re = /`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|\*([^*\n]+)\*|(^|[\s(])_([^_\n]+)_(?=$|[\s).,!?;:])/g;
  const plain = function (s, k) { return lcBioLinkify(s, k, navigate); };
  while ((m = re.exec(text))) {
    const k = key + "-m" + (n++);
    let start = m.index;
    if (m[8] !== undefined) start += m[7].length; // the space before _italic_ stays plain text
    if (start > last) out.push.apply(out, plain(text.slice(last, start), k + "t"));
    if (m[1] !== undefined) out.push(lh('code', { key: k, className: "lc-md-code" }, m[1]));
    else if (m[2] !== undefined) { const href = lcMdSafeHref(m[3]);
      out.push(href ? lh('a', { key: k, href: href, target: "_blank", rel: "noopener noreferrer" }, lcMdInline(m[2], k + "i", navigate)) : m[0]); }
    else if (m[4] !== undefined || m[5] !== undefined) out.push(lh('strong', { key: k }, lcMdInline(m[4] !== undefined ? m[4] : m[5], k + "i", navigate)));
    else if (m[6] !== undefined || m[8] !== undefined) out.push(lh('em', { key: k }, lcMdInline(m[6] !== undefined ? m[6] : m[8], k + "i", navigate)));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push.apply(out, plain(text.slice(last), key + "-end"));
  return out;
}
function lcMarkdown(src, navigate, key, opts) {
  const hBase = (opts && opts.hBase) || 3; key = key || "md";
  const lines = String(src || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = []; let para = [], list = null, quote = [];
  const inl = function (t, k) { return lcMdInline(t, k, navigate); };
  const flushPara = function () { if (!para.length) return; const k = key + "-p" + blocks.length; const kids = [];
    para.forEach(function (l, j) { if (j) kids.push(lh('br', { key: k + "br" + j })); kids.push.apply(kids, inl(l, k + "l" + j)); });
    blocks.push(lh('p', { key: k }, kids)); para = []; };
  const flushList = function () { if (!list) return; const k = key + "-list" + blocks.length;
    blocks.push(lh(list.type, { key: k, className: "lc-md-list" }, list.items.map(function (t, j) { return lh('li', { key: k + "i" + j }, inl(t, k + "i" + j)); }))); list = null; };
  const flushQuote = function () { if (!quote.length) return; const k = key + "-q" + blocks.length;
    blocks.push(lh('blockquote', { key: k, className: "lc-md-quote" }, lcMarkdown(quote.join("\n"), navigate, k, opts))); quote = []; };
  const flush = function () { flushPara(); flushList(); flushQuote(); };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]; let mm;
    if ((mm = /^\s*(```|~~~)\s*([\w+#.\-]*)\s*$/.exec(line))) {
      flush(); const fence = mm[1], lang = mm[2], code = [];
      for (i++; i < lines.length && !new RegExp("^\\s*" + fence.replace(/(.)/g, "\\$1") + "\\s*$").test(lines[i]); i++) code.push(lines[i]);
      const k = key + "-code" + blocks.length;
      blocks.push(lh('pre', { key: k, className: "lc-md-pre", tabIndex: 0, role: "region", "aria-label": lang ? "Code, " + lang : "Code" }, lh('code', null, code.join("\n"))));
      continue;
    }
    if ((mm = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line))) { flush(); const lvl = Math.min(6, hBase + mm[1].length - 1);
      blocks.push(lh('h' + lvl, { key: key + "-h" + blocks.length, className: "lc-md-h" }, inl(mm[2], key + "-h" + blocks.length))); continue; }
    if ((mm = /^\s*>\s?(.*)$/.exec(line))) { flushPara(); flushList(); quote.push(mm[1]); continue; } else flushQuote();
    if ((mm = /^\s*[-*+]\s+(.*)$/.exec(line)) || (mm = /^\s*\d{1,9}[.)]\s+(.*)$/.exec(line))) {
      const type = /^\s*\d/.test(line) ? "ol" : "ul"; flushPara();
      if (list && list.type !== type) flushList(); if (!list) list = { type: type, items: [] }; list.items.push(mm[1]); continue; }
    if (!line.trim()) { flush(); continue; }
    flushList(); para.push(line.trim());
  }
  flush();
  return blocks;
}
Object.assign(Looscid, { lcMarkdown, lcMdInline, lcMdSafeHref });
function lcBioParas(bio, navigate) {
  const raw = String(bio || "").trim();
  if (!raw) return [];
  if (!/```|~~~/.test(raw) && /<(p|br|a|span)\b[^>]*>/i.test(raw) && typeof DOMParser !== "undefined") {
    // HTML bio: read it as text with paragraph and line-break structure; links come back through the linkifier,
    // and an <a> keeps its own address when its text isn't one.
    let doc; try { doc = new DOMParser().parseFromString("<div>" + raw + "</div>", "text/html"); } catch (e) { doc = null; }
    if (doc) {
      const paras = [];
      const root = doc.body.firstChild;
      const blocks = root.querySelectorAll("p").length ? Array.from(root.querySelectorAll("p")) : [root];
      blocks.forEach(function (b, bi) {
        const kids = [];
        const walk = function (n, pre) {
          n.childNodes.forEach(function (c, ci) {
            const k = pre + "-" + ci;
            if (c.nodeType === 3) kids.push.apply(kids, lcBioLinkify(c.nodeValue, k, navigate));
            else if (c.nodeName === "BR") kids.push(lh('br', { key: k }));
            else if (c.nodeName === "A") {
              const href = c.getAttribute("href") || "", txt = (c.textContent || "").replace(/\s+/g, " ").trim();
              if (/^https?:\/\//i.test(href)) {
                const cls = c.getAttribute("class") || "";
                if (/hashtag/.test(cls) || /^#/.test(txt)) kids.push.apply(kids, lcBioLinkify(txt, k, navigate));
                else kids.push(lh('a', { key: k, href: href, target: "_blank", rel: "noopener noreferrer me" }, txt || href.replace(/^https?:\/\//, "")));
              } else kids.push(txt);
            } else if (c.nodeName !== "SCRIPT" && c.nodeName !== "STYLE") walk(c, k);
          });
        };
        walk(b, "h" + bi);
        if (kids.some(function (x) { return typeof x !== "string" || x.trim(); })) paras.push(lh('p', { key: "p" + bi }, kids));
      });
      return paras;
    }
  }
  // Part 35: a plain or Markdown bio becomes real paragraphs, headings, lists and code blocks (lcMarkdown).
  return lcMarkdown(raw, navigate, "b", { hBase: 3 });
}
function lcCopy(text, what) {
  const done = function () { announce(what + " copied."); };
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, function () { announce("Couldn't copy. " + what + ": " + text); }); return; } } catch (e) {}
  announce("Couldn't copy. " + what + ": " + text);
}
function lcDreamHasMedia(d) { return !!(d && ((Array.isArray(d.media) && d.media.length) || (Array.isArray(d.images) && d.images.length) || /\.(jpe?g|png|gif|webp|avif|mp4|mov)(\?|#|\s|$)/i.test(String(d.text || "")))); }
// The Following / Followers page Feditext opens from its count buttons.
function ProfilePeoplePage({ kind, user, isMe, people, onBack, navigate, followingSet }) {
  Looscid.useFollowTick(); // Nov 9 2026: the list from Rem joins when it arrives
  const head = useRef(null);
  useEffect(function () { if (head.current) head.current.focus(); }, []);
  const title = kind === "following" ? "Following" : "Followers";
  return lh('div', { className: "pg lc-prof lc-prof-people", onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); onBack(); } } },
    lh('div', { className: "hdr" }, lh('div', { className: "hdr-row" },
      lh('button', { type: "button", className: "bi", onClick: onBack, 'aria-label': "Back" }, lh(Ic.Bck, { style: { width: 21, height: 21 } })),
      lh('h1', { className: "hdr-title", tabIndex: -1, ref: head }, title))),
    people === null
      ? lh('p', { className: "lc-muted lc-prof-none" }, kind === "following" ? "Looscid can't see who " + user.name + " follows yet. Only the count comes with their profile." : "Looscid can't see who follows " + user.name + " yet. Only the count comes with their profile.")
      : people.length === 0
        ? lh('p', { className: "lc-muted lc-prof-none" }, kind === "following" ? (isMe ? "You don't follow anyone yet." : user.name + " doesn't follow anyone yet.") : (isMe ? "No followers yet." : "No followers yet."))
        : lh('ul', { className: "lc-people", role: "list" }, people.map(function (u) {
            // Nov 9 2026 (Carter, 5:43 PM): Follow or Unfollow right in the list, next to the person (not inside their button),
            // on the same follow state as their profile. The word changes; nothing extra is said.
            const fo = Looscid.lcFollowingHas(u.id), notMe = u.id !== ME.id && !(ME.handle && u.handle && String(u.handle).replace(/^@/, "") === String(ME.handle).replace(/^@/, ""));
            return lh('li', { key: u.id, style: { display: "flex", alignItems: "center", gap: 8 } },
              lh('button', { type: "button", className: "lc-person", style: { flex: 1, minWidth: 0 }, onClick: function () { navigate("dp", u); } },
                lh('span', { "aria-hidden": "true" }, lh(Av, { user: u, size: 36 })),
                lh('span', { className: "lc-person-t" },
                  lh('span', { className: "lc-person-n" }, u.name || "Dreamor"), " ",
                  u.handle ? lh('span', { className: "lc-person-h" }, "@" + String(u.handle).replace(/^@/, "")) : null,
                  (function () {
                    // Feditext's account row: "Mutuals" when you both follow, "Following", or "Follows you".
                    const fb = !!u.followsYou || !!(Looscid.lcRemFollows && Looscid.lcRemFollows.followsMe && Looscid.lcRemFollows.followsMe(u));
                    const rel = fo && fb ? "Mutuals" : fo ? "Following" : fb ? "Follows you" : "";
                    // One element per row; its words change in place (hidden when there is no relationship).
                    return lh('span', { className: "lc-person-rel", hidden: !rel }, rel ? " " + rel : "");
                  })())),
              notMe ? lh('button', { type: "button", className: "btn " + (fo ? "bgb" : "bp") + " lc-btn lc-person-fol", style: { minHeight: 44, minWidth: 44, flex: "0 0 auto" }, "aria-label": (fo ? "Unfollow " : "Follow ") + (u.name || "this Dreamor"),
                onClick: function () { Looscid.lcFollowToggle(u); } }, fo ? "Unfollow" : "Follow") : null);
          })));
}
/* Build 152 prep (#99, part 4b): Lists, laid out like Feditext's (layout only; the store is in core.js, looscid_lists).
   Add to list: a section under Dreamor options with one checkbox per list (checked when the Dreamor is in it), and a
   New list box that makes a list with them in it. More, Lists: your lists, New list, and each list's page (its
   Dreamors' Dreams, its Dreamors with Remove, Rename list and Delete list). Private to you, saved on this device and
   in your settings backup. */
function ProfileLists({ user, navigate, onClose }) {
  Looscid.useListsTick();
  const [name, setName] = useState(""), [msg, setMsg] = useState("");
  const hRef = useRef(null);
  useEffect(function () { const t = setTimeout(function () { if (hRef.current) hRef.current.focus(); }, 40); return function () { clearTimeout(t); }; }, []);
  const lists = Looscid.lcListsRead(), who = user.name || user.displayName || "this Dreamor";
  const toggle = function (l, on) {
    if (!Looscid.lcListSetMember(l.id, user, on)) { announce(l.name + " is full. A list holds " + Looscid.LC_LIST_MEMBERS_MAX + " Dreamors at most."); return; }
    announce((on ? "Added to " : "Removed from ") + l.name + ".");
  };
  const make = function (e) {
    e.preventDefault();
    const r = Looscid.lcListCreate(name);
    if (r.error) { setMsg(r.error); announce(r.error); return; }
    Looscid.lcListSetMember(r.id, user, true); setName(""); setMsg("");
    announce("Made the list " + r.name + " and added " + who + ".");
  };
  return lh('section', { id: "pf-lists", className: "lc-extra lc-prof-lists", "aria-labelledby": "pf-lists-h",
      onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); } } },
    lh('h2', { id: "pf-lists-h", className: "lc-sub-h", tabIndex: -1, ref: hRef }, "Add to list"),
    lists.length ? lh('fieldset', { className: "lc-fs", id: "pf-lists-fs" },
        lh('legend', { className: "lc-fs-l" }, "Lists with " + who),
        lh('div', { className: "lc-radios lc-radios-col" }, lists.map(function (l) {
          const on = Looscid.lcListHas(l, user);
          return lh('label', { key: l.id, className: "lc-radio" + (on ? " on" : "") },
            lh('input', { type: "checkbox", checked: on, onChange: function () { toggle(l, !on); } }),
            lh('span', null, l.name));
        })))
      : lh('p', { className: "lc-muted" }, "You don't have any lists yet. Make one here and " + who + " goes in it."),
    lh('form', { className: "lc-list-new", onSubmit: make },
      lh('label', { htmlFor: "pf-list-new" }, "New list name"),
      lh('input', { id: "pf-list-new", className: "inp", type: "text", maxLength: lcMax("listName"), autoComplete: "off", value: name, "aria-invalid": msg ? "true" : undefined, onChange: function (e) { setName(e.target.value); if (msg) setMsg(""); } }),
      msg ? lh('p', { className: "lc-muted lc-list-err" }, msg) : null,
      lh('button', { type: "submit", id: "pf-list-make", className: "btn bgb lc-btn" }, "Make list")),
    lh('div', { className: "lc-inrow" },
      lh('button', { type: "button", id: "pf-lists-manage", className: "btn bgb lc-btn", onClick: function () { navigate("lists"); } }, "Manage lists"),
      lh('button', Object.assign({ type: "button", id: "pf-lists-close", className: "btn bgb lc-btn", onClick: onClose }, lcCloseProps("Add to list")), "Close")));
}
function lcListCount(n) { return n.toLocaleString("en-US") + (n === 1 ? " Dreamor" : " Dreamors"); }
function ListsPage({ navigate, cherryCtx, data }) {
  Looscid.useListsTick();
  const id = data && data.list;
  const list = id ? Looscid.lcListGet(id) : null;
  if (id && list) return lh(ListView, { list: list, navigate: navigate, cherryCtx: cherryCtx });
  return lh(ListsIndex, { navigate: navigate, gone: !!id, newList: !!(data && data.newList) });
}
function ListsIndex({ navigate, gone, newList }) {
  Looscid.useIdListTick("looscid:pins");
  const head = useRef(null);
  const [name, setName] = useState(""), [msg, setMsg] = useState("");
  // Round 7.31: opened from Create, List, focus goes straight to New list name.
  useEffect(function () { const t = newList ? document.getElementById("lists-new") : null; if (t) t.focus(); else if (head.current) head.current.focus(); }, []);
  const lists = Looscid.lcListsRead();
  const make = function (e) {
    e.preventDefault();
    const r = Looscid.lcListCreate(name);
    if (r.error) { setMsg(r.error); announce(r.error); return; }
    setName(""); setMsg(""); announce("Made the list " + r.name + ".");
  };
  return lh('div', { className: "pg lc-lists-page" },
    lh('div', { className: "hdr" }, lh('div', { className: "hdr-row" },
      lh('button', { type: "button", className: "bi", onClick: function () { navigate("settings"); }, "aria-label": "Back" }, lh(Ic.Bck, { style: { width: 21, height: 21 }, "aria-hidden": "true" })),
      lh('h1', { className: "hdr-title", tabIndex: -1, ref: head, id: "lists-h" }, "Lists"))),
    lh('div', { className: "lc-pad" },
      gone ? lh('p', { className: "lc-muted" }, "That list isn't on this device any more.") : null,
      lh('p', { className: "lc-muted" }, "Your own lists of Dreamors, to read their Dreams together. Only you can see them. Add someone from their profile: More, Add to list."),
      lh('form', { className: "lc-list-new", onSubmit: make },
        lh('label', { htmlFor: "lists-new" }, "New list name"),
        lh('input', { id: "lists-new", className: "inp", type: "text", maxLength: lcMax("listName"), autoComplete: "off", value: name, "aria-invalid": msg ? "true" : undefined, onChange: function (e) { setName(e.target.value); if (msg) setMsg(""); } }),
        msg ? lh('p', { className: "lc-muted lc-list-err" }, msg) : null,
        lh('button', { type: "submit", id: "lists-make", className: "btn bp lc-big" }, "Make list")),
      lh('h2', { className: "lc-sub-h", id: "lists-yours-h" }, "Your lists (" + lists.length.toLocaleString("en-US") + ")"),
      lists.length ? lh('ul', { className: "lc-people lc-lists", role: "list", "aria-labelledby": "lists-yours-h" }, lists.slice().reverse().map(function (l) {
          return lh('li', { key: l.id },
            lh('button', { type: "button", className: "lc-person lc-list-row", id: "lists-open-" + l.id, "aria-label": l.name + ", " + lcListCount(l.members.length) + (Looscid.lcPinHas("list", l.id) ? ", pinned to Home" : ""), onClick: function () { navigate("lists", { list: l.id }); } },
              lh('span', { className: "lc-person-t" }, lh('span', { className: "lc-person-n" }, l.name), lh('span', { className: "lc-person-h" }, lcListCount(l.members.length) + (Looscid.lcPinHas("list", l.id) ? ", pinned to Home" : "")))));
        }))
        : lh('p', { className: "lc-muted" }, "No lists yet.")));
}
function ListView({ list, navigate, cherryCtx }) {
  Looscid.useIdListTick("looscid:pins");
  const head = useRef(null), renRef = useRef(null);
  const [mode, setMode] = useState(null); // "rename" | "delete"
  const [name, setName] = useState(list.name), [msg, setMsg] = useState("");
  const [activeComment, setActiveComment] = useState(function () { return Looscid.lcCvTake ? Looscid.lcCvTake() : null; }); // round 9: Back from a footer page
  useEffect(function () { if (head.current) head.current.focus(); }, [list.id]);
  useEffect(function () { if (mode === "rename" && renRef.current) renRef.current.focus(); if (mode === "delete") { const b = document.getElementById("list-del-no"); if (b) b.focus(); } }, [mode]);
  const all = (cherryCtx && cherryCtx.dreams) || [];
  const { dreams, tl, tr, tur, tq, tuq, tb, tc } = useDreams(Looscid.lcListDreams(list, all));
  if (activeComment) return lh(CommentView, { dream: activeComment, onBack: function () { setActiveComment(null); }, onLike: tl, onRedream: tr, onUndoRedream: tur, onQuote: tq, onUndoQuote: tuq, onBookmark: tb, onCommentPosted: tc, navigate: navigate });
  const focusId = function (i) { setTimeout(function () { const b = document.getElementById(i); if (b) b.focus(); }, 30); };
  const rename = function (e) {
    e.preventDefault();
    const r = Looscid.lcListRename(list.id, name);
    if (r.error) { setMsg(r.error); announce(r.error); return; }
    setMsg(""); setMode(null); announce("Renamed to " + r.name + "."); focusId("list-rename");
  };
  const del = function () { const l = Looscid.lcListDelete(list.id); navigate("lists"); setTimeout(function () { announce("Deleted the list " + (l ? l.name : "") + "."); }, 60); };
  const members = list.members;
  // Build 152 prep (#99, part 4c): Pin to Home makes this list a feed tab on Home, after the others (unpin and reorder
  // it there like any pinned tab). The button's words change in place; focus stays on it.
  const pinned = Looscid.lcPinHas("list", list.id);
  const togglePin = function () {
    if (pinned) { Looscid.lcPinRemove(Looscid.lcPinId({ kind: "list", ref: list.id }), true); announce("Unpinned " + list.name + " from Home."); }
    else { Looscid.lcPinAdd("list", list.id, list.name, true); announce(Looscid.lcPinHas("list", list.id) ? "Pinned " + list.name + " to Home. It's a feed tab there now." : "Couldn't pin " + list.name + ". Home has the most pinned tabs it keeps."); }
  };
  return lh('div', { className: "pg lc-lists-page lc-list-page" },
    lh('div', { className: "hdr" }, lh('div', { className: "hdr-row" },
      lh('button', { type: "button", className: "bi", onClick: function () { navigate("lists"); }, "aria-label": "Back" }, lh(Ic.Bck, { style: { width: 21, height: 21 }, "aria-hidden": "true" })),
      lh('h1', { className: "hdr-title", tabIndex: -1, ref: head, id: "list-h" }, list.name))),
    lh('div', { className: "lc-pad" },
      lh('div', { className: "lc-inrow" },
        lh('button', { type: "button", id: "list-pin", className: "btn bgb lc-btn", onClick: togglePin }, pinned ? "Unpin from Home" : "Pin to Home"),
        lh('button', { type: "button", id: "list-rename", className: "btn bgb lc-btn", "aria-expanded": mode === "rename" ? "true" : "false", onClick: function () { setName(list.name); setMsg(""); setMode(mode === "rename" ? null : "rename"); } }, "Rename list"),
        lh('button', { type: "button", id: "list-delete", className: "btn bgb lc-btn", "aria-expanded": mode === "delete" ? "true" : "false", onClick: function () { setMode(mode === "delete" ? null : "delete"); } }, "Delete list")),
      // Part 4d: shown on your profile's Lists tab, or only yours (the default), like a Circle's privacy.
      lh('div', { className: "lc-chk-row" },
        lh('input', { type: "checkbox", id: "list-shown", checked: !!list.shown, onChange: function (e) { const on = e.target.checked; Looscid.lcListSetShown(list.id, on); announce(on ? list.name + " is shown on your profile now." : list.name + " is only yours now."); } }),
        lh('label', { htmlFor: "list-shown" }, "Show on my profile")),
      mode === "rename" ? lh('form', { className: "lc-list-new", onSubmit: rename, onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); setMode(null); focusId("list-rename"); } } },
          lh('label', { htmlFor: "list-name" }, "List name"),
          lh('input', { id: "list-name", ref: renRef, className: "inp", type: "text", maxLength: lcMax("listName"), autoComplete: "off", value: name, "aria-invalid": msg ? "true" : undefined, onChange: function (e) { setName(e.target.value); if (msg) setMsg(""); } }),
          msg ? lh('p', { className: "lc-muted lc-list-err" }, msg) : null,
          lh('div', { className: "lc-q-btns" },
            lh('button', { type: "submit", className: "btn bp lc-big" }, "Save"),
            lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { setMode(null); focusId("list-rename"); } }, "Cancel"))) : null,
      mode === "delete" ? lh('div', { className: "lc-extra", id: "list-del" },
          lh('p', null, "Delete " + list.name + "? Its Dreamors aren't told and you keep following them."),
          lh('div', { className: "lc-q-btns" },
            lh('button', { type: "button", id: "list-del-yes", className: "btn bp lc-big lc-danger", onClick: del }, "Delete list"),
            lh('button', { type: "button", id: "list-del-no", className: "btn bgb lc-big", onClick: function () { setMode(null); focusId("list-delete"); } }, "Keep list"))) : null,
      lh('h2', { className: "lc-sub-h", id: "list-dreams-h" }, "Dreams (" + dreams.length.toLocaleString("en-US") + ")"),
      dreams.length ? lh('div', { className: "lc-list-dreams" }, dreams.map(function (d) {
          return lh(DreamCard, { key: d.id, dream: d, onLike: tl, onRedream: tr, onUndoRedream: tur, onQuote: tq, onUndoQuote: tuq, onBookmark: tb, onComment: function (x) { setActiveComment(x); }, navigate: navigate, cherryCtx: cherryCtx });
        }))
        : lh('p', { className: "lc-muted" }, members.length ? "No Dreams from this list on your device yet." : "No Dreamors in this list yet. Add someone from their profile: More, Add to list."),
      lh('h2', { className: "lc-sub-h", id: "list-members-h" }, "Dreamors (" + members.length.toLocaleString("en-US") + ")"),
      members.length ? lh('ul', { className: "lc-people lc-list-members", role: "list", "aria-labelledby": "list-members-h" }, members.map(function (m, i) {
          const nm = m.name || (m.handle ? "@" + String(m.handle).replace(/^@/, "") : "Dreamor");
          return lh('li', { key: Looscid.lcListMemberKey(m) || i, className: "lc-list-member" },
            lh('button', { type: "button", className: "lc-person", onClick: function () { navigate("dp", Object.assign({}, m, { name: nm })); } },
              lh('span', { className: "lc-person-t" }, lh('span', { className: "lc-person-n" }, nm), " ", m.handle ? lh('span', { className: "lc-person-h" }, "@" + String(m.handle).replace(/^@/, "")) : null)),
            lh('button', { type: "button", className: "btn bgb lc-btn", "aria-label": "Remove " + nm + " from " + list.name, onClick: function () {
              Looscid.lcListSetMember(list.id, m, false); announce("Removed " + nm + " from " + list.name + ".");
              const next = members[i + 1] || members[i - 1]; focusId(next ? "" : "list-members-h");
              setTimeout(function () { const rows = document.querySelectorAll(".lc-list-member .lc-person"); const t = rows[Math.min(i, rows.length - 1)]; if (t) t.focus(); else if (head.current) head.current.focus(); }, 40);
            } }, "Remove"));
        }))
        : lh('p', { className: "lc-muted" }, "None yet.")));
}
function ProfileView({ user, isMe, navigate, cherryCtx, onUpdateProfile, authUser, preview, onExitPreview, dpRoute }) {
  Looscid.useFollowTick(); // Nov 9 2026: a count from Rem draws the new number (js/remlists.js)
  // Round 13: Back from a Circle opened in this profile's Circles tab reopens that tab and filter, so focus returns to its row.
  const restore = useRef(null);
  const [tab, setTab] = useState(function () { const r = Looscid.LC_PROF_RESTORE;
    if (r && r.uid === user.id && Date.now() - (r.at || 0) < 3000) { Looscid.LC_PROF_RESTORE = null; restore.current = r; return r.tab || "dreams"; } return "dreams"; });
  const [viewAs, setViewAs] = useState(false); // your own profile, shown the way others see it
  const [people, setPeople] = useState(null); // "following" | "followers"
  const [noteEdit, setNoteEdit] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [rdShow, setRdShowS] = useState(lcRdShow);
  const [mediaShow, setMediaShowS] = useState(lcMediaShow);
  const [, bump] = useState(0);
  const [activeComment, setActiveComment] = useState(function () { return Looscid.lcCvTake ? Looscid.lcCvTake() : null; }); // round 9: Back from a footer page
  const [listsOpen, setListsOpen] = useState(false); // part 4b: Add to list, under More
  const [logoutAsk, setLogoutAsk] = useState(false); // Round 7.14: Logout asks first
  const [linkSet, setLinkSet] = useState(false); // Nov 1 2026: Link settings ("settings" or "privacy"), opened from the Links sheet
  const [linksOpen, setLinksOpen] = useState(false); // Nov 1 2026: the Links sheet (links, share, QR, copy)
  const linksFrom = useRef("pf-more-btn"); // where focus goes back when the Links sheet closes (More, or the Links row)
  Looscid.useLikedTick();
  const moreBtn = useRef(null), editBtn = useRef(null), noteRef = useRef(null), headRef = useRef(null);
  // preview: your own profile as others see it. Your own data, nobody else's controls.
  const self = isMe || !!preview;
  const all = (cherryCtx && cherryCtx.dreams) || [];
  const lp = self ? (Looscid.getLocalProfile() || authUser || {}) : null;
  const upd = onUpdateProfile || Looscid.LC_UPDATE_PROFILE || function (patch) { Looscid.updateLocalProfile(null, patch); bump(function (n) { return n + 1; }); };
  const ed = useProfileEditor(lp || {}, upd, navigate);
  const handle = (user.handle || "").replace(/^@/, "");
  // Nov 9 2026 (profile About): name changes are counted on this device from now on (core.js lcNameSeen).
  useEffect(function () { if (Looscid.lcNameSeen) Looscid.lcNameSeen(user, isMe || !!preview); }, [user && user.id, user && user.name, handle, isMe, !!preview]);
  const mineOf = function (d) { return d.user && (d.user === user || d.user.id === user.id); };
  const ownDreams = all.filter(function (d) { return mineOf(d) && !d.replyTo; });
  // Build 150 (#48, 2three1y 4:21 AM Oct 11): Dreams this Dreamor publishes while their profile is open (your own too)
  // make #looscid-live say "<display name> just published". Part 16: the header count is gone (the Dreams tab has it),
  // and only a Dream with a real time from the last 5 minutes counts, so an old Dream that syncs in late is never news.
  const seenRef = useRef(null);
  if (!seenRef.current || seenRef.current.u !== (user.id || user.handle)) seenRef.current = { u: user.id || user.handle, ids: new Set(ownDreams.map(function (d) { return String(d.id); })) };
  const freshDreams = ownDreams.filter(function (d) { return !seenRef.current.ids.has(String(d.id)); });
  const saidRef = useRef(null);
  useEffect(function () {
    const key = String(user.id || user.handle);
    if (!saidRef.current || saidRef.current.u !== key) { saidRef.current = { u: key, said: new Set() }; return; }
    const now = Date.now();
    const news = freshDreams.filter(function (d) { return !saidRef.current.said.has(String(d.id)) && (+d.created > 0 && now - +d.created >= -60 * 1000 && now - +d.created < 5 * 60 * 1000); });
    if (!news.length) return;
    news.forEach(function (d) { saidRef.current.said.add(String(d.id)); });
    // Round 6 fixes: a Dream or Quote you just published on this device already said "Quote published.", so your own name
    // isn't announced as news on top of it. One that arrives from elsewhere (another device) still is.
    const lp0 = Looscid.LC_LOCAL_PUB; if (self && lp0 && news.every(function (d) { return lp0.has(String(d.id)); })) return;
    announce((user.name || user.displayName || "Dreamor") + " just published"); // never moves focus
  }, [freshDreams.length, user.id, user.handle]);
  const myReplies = self ? Looscid.lcRepliesRaw().map(Looscid.lcReplyObj).map(function (r) { return Object.assign({ redreams: 0, quotes: 0, comments: 0, redreamed: false, quoted: false, bookmarked: false }, r); }) : all.filter(function (d) { return mineOf(d) && d.replyTo; });
  // Round 5 fixes (QA "as 2three1y"): after a Redream or a Quote, the counts and the Redreams tab waited for a reload. A
  // Redream made anywhere is read from looscid_redreams, and Dreams that arrive while the profile is open join its list.
  Looscid.useIdListTick("looscid-redreams");
  const plainRd = self ? all.filter(function (d) { return !mineOf(d) && (d.redreamed || Looscid.lcRedreamHas(d.id)); }) : all.filter(function (d) { return d.reddreamer && (d.reddreamer.id === user.id || d.reddreamer.handle === user.handle); });
  const quotes = ownDreams.filter(function (d) { return d.quoteOf != null; });
  const pool = ownDreams.concat(myReplies, plainRd.filter(function (d) { return ownDreams.indexOf(d) < 0; }));
  const {dreams, setDreams, tl, tr, tur, tq, tuq, tb, tc} = useDreams(pool);
  const poolSig = pool.map(function (d) { return String(d.id) + (Looscid.lcRedreamHas(d.id) ? "r" : ""); }).join(",");
  useEffect(function () {
    setDreams(function (ds) {
      const have = new Set(ds.map(function (d) { return String(d.id); })); let ch = false;
      const out = ds.map(function (d) { const r = Looscid.lcRedreamHas(d.id); if (!!d.redreamed === r || mineOf(d)) return d; ch = true; return Object.assign({}, d, { redreamed: r, redreams: Math.max(0, (d.redreams || 0) + (r ? 1 : -1)) }); });
      const add = pool.filter(function (d) { return !have.has(String(d.id)); }).map(function (d) { d = Looscid.lcWithLiked(d, true); return !d.redreamed && Looscid.lcRedreamHas(d.id) ? Object.assign({}, d, { redreamed: true, redreams: (d.redreams || 0) + 1 }) : d; });
      return add.length ? add.concat(out) : ch ? out : ds;
    });
  }, [poolSig]);
  const byId = function (list) { const ids = new Set(list.map(function (d) { return String(d.id); })); return dreams.filter(function (d) { return ids.has(String(d.id)); }); };
  // Round 5 fixes: Direct message said "direct messages aren't ready yet" though Inbox private messages work. A Dreamor
  // with a Nostr key gets a private message (NIP-17) from here; anyone else is told why in plain words.
  const dmPeer = self ? null : Looscid.lcDmPeerOf(user);
  const dmWhy = "private messages go over Nostr, and " + (user.name || "this Dreamor") + " has no Nostr key here";
  /* Round 7 fixes (QA round 6): the chat opens titled with the Dreamor's name from the start (it showed "Send a message" and
     the raw npub until the first message). With no name on the profile, a short @name is used, never the npub. Back from
     the chat returns to this profile, which keeps its own way Back (to Discover, when that's where you came from). */
  const openDm = function () { const u = user; const keep = Looscid.LC_DP_BACK;
    const nm = (u.name && u.name !== "Dreamor" ? u.name : "") || u.displayName || (u.handle ? "@" + String(u.handle).replace(/^@/, "").split("@")[0] : "");
    if (Looscid.lcNostrNameRemember) Looscid.lcNostrNameRemember(dmPeer, nm);
    Looscid.LC_PM_OPEN = { peer: dmPeer, name: nm, back: function () { Looscid.LC_DP_BACK_NEXT = keep; navigate("dp", u); } }; navigate("alerts"); };
  const following = !!(cherryCtx && Looscid.lcFollowingHas(user.id)); // Nov 9 2026: both saved forms of a Nostr person count
  const blocked = !self && Looscid.lcBlockedUser(user), muted = !self && Looscid.lcIsMuted(user);
  const hidesRd = !self && Looscid.lcPeopleHas("looscid_hide_redreams", user.handle);
  const note = self ? "" : Looscid.lcNoteFor(user.handle);
  /* Round 7.2 (2three1y, Oct 14): one Liked tab. Your own profile: everything you liked. Someone else's: only the Dreams
     of YOURS that they liked, read from their Nostr likes (Looscid.lcNostr.fetchLikesOf), plus any likes of your Dreams a
     profile already carries (user.likes). Mutual likes is gone; a saved Profile Tabs order that still has it just skips it. */
  const theirLikes = !self && Array.isArray(user.likes) ? user.likes : null;
  const meH = Looscid.lcHandle(ME.handle || "");
  const theirVisible = theirLikes ? theirLikes.filter(function (x) { return x && x.k === "dream" && x.user && Looscid.lcHandle(x.user.handle || "") === meH; }) : [];
  const nstPk = !self && Looscid.lcNostr ? (Looscid.lcNostr.state().pubkey || null) : null;
  const [nLikes, setNLikes] = useState(null);
  useEffect(function () {
    if (self || !dmPeer || !nstPk || !Looscid.lcNostr || !Looscid.lcNostr.fetchLikesOf) { setNLikes(null); return; }
    let live = true; setNLikes({ pk: dmPeer, loading: true, likes: [] });
    Looscid.lcNostr.fetchLikesOf(dmPeer).then(function (r) { if (live) setNLikes({ pk: dmPeer, loading: false, likes: (r && r.likes) || [] }); })
      .catch(function () { if (live) setNLikes({ pk: dmPeer, loading: false, likes: [] }); });
    return function () { live = false; };
  }, [self, dmPeer, nstPk]);
  const likedLoading = !!(nLikes && nLikes.loading && nLikes.pk === dmPeer);
  const theirLiked = (function () {
    if (self) return [];
    const out = [], have = new Set();
    const key = function (d) { return String(d.nid || d.id); };
    const push = function (d) { if (!d) return; const k = key(d); if (have.has(k)) return; have.add(k); if (d.id != null) have.add(String(d.id)); out.push(d); };
    const findLive = function (id) { const s = String(id); return all.find(function (d) { return String(d.id) === s || (d.nid && String(d.nid) === s); }) || null; };
    const base = { likes: 1, comments: 0, redreams: 0, quotes: 0, liked: false, redreamed: false, quoted: false, bookmarked: false };
    // Round 7.7 (QA16, M10 rest): a Dream of yours saved on this device showed its stored count ("0 Likes") here. This
    // Dreamor liked it, so the card counts at least 1 Like and shows its real age; it's a copy, the saved Dream isn't changed.
    const liveCopy = function (d) { const t = Looscid.lcSavedAgo ? Looscid.lcSavedAgo(d) : ""; return Object.assign({}, d, { likes: Math.max(+d.likes || 0, 1), time: t || d.time || "" }); };
    if (nLikes && nLikes.pk === dmPeer) nLikes.likes.forEach(function (l) {
      const live = findLive(l.nid) || (l.note && l.note.id != null ? findLive(l.note.id) : null);
      if (live) { push(liveCopy(live)); return; }
      const n = l.note; if (!n || typeof n.text !== "string") return;
      push(Object.assign({}, base, n, { likes: Math.max(+n.likes || 0, 1), user: ME, time: Looscid.lcSavedAgo ? Looscid.lcSavedAgo(n) : "" }));
    });
    // M10 (bug audit Oct 14): a saved copy has no live Dream here, so it showed "1 minute ago" and "0 Likes". It now
    // keeps its real time (when it carries one, else none at all) and counts at least this Dreamor's like.
    theirVisible.forEach(function (x) {
      const live = findLive(x.id); if (live) { push(liveCopy(live)); return; }
      push(Object.assign({}, base, x, { likes: Math.max(+x.likes || 0, 1), user: ME, time: Looscid.lcSavedAgo ? Looscid.lcSavedAgo(x) : "" }));
    });
    return out;
  })();
  // Build 152 prep (#99, part 4d; 2three1y 7:29 PM Oct 12: "lists should be added to profiles as well"): the Lists tab.
  // Yours shows every list (each says whether it's shown or only yours); View as others and other Dreamors' profiles
  // show only lists their owner chose to show (user.lists on a profile that carries them).
  Looscid.useListsTick();
  const myLists = self ? Looscid.lcListsRead() : [];
  const visLists = isMe ? myLists : preview ? myLists.filter(function (l) { return l.shown; })
    : (Array.isArray(user.lists) ? user.lists.filter(function (l) { return l && typeof l.name === "string" && l.name.trim() && l.shown !== false; }) : []);
  // Round 7.33 (Carter, Oct 26 2026): Followed Threads. Yours always shows to you; View as others shows it only when Settings,
  // Privacy, Show followed threads on my profile is on; another Dreamor's only when their profile carries followedThreads.
  // It reads the same list as Follow Thread (looscid_thread_subs), so following or unfollowing anywhere updates it.
  Looscid.useIdListTick("looscid:threadsubs");
  const myThreads = self && Looscid.lcThreadSubs ? Looscid.lcThreadSubs().slice().reverse() : [];
  const showThreads = Looscid.lcShowThreadsOn ? Looscid.lcShowThreadsOn() : false;
  const visThreads = isMe ? myThreads : preview ? (showThreads ? myThreads : [])
    : (Array.isArray(user.followedThreads) ? user.followedThreads.filter(function (t) { return t && t.root; }) : []);
  // Tabs: Feditext's four, then 2three1y's: Liked (yours: everything you liked; on others: the Dreams of yours they
  // liked), About.
  // Build 152 (2three1y via Tomo, Oct 13): Circles, right after Replies. Yours always shows; on someone else's profile
  // (and View as others) only when there are Circles they chose to show, the way Liked works.
  Looscid.useCirclesTick();
  const circ = preview ? Looscid.lcMyCirclesPublic() : Looscid.lcProfileCircles(user, isMe), nCirc = circ.owner.length + circ.member.length;
  const TABS0 = [["dreams", "Dreams"], ["replies", "Replies"]].concat(isMe || nCirc ? [["circles", "Circles"]] : []).concat([["redreams", "Redreams"], ["media", "Media"]])
    .concat(isMe || !self ? [["liked", "Liked"]] : [])
    .concat(isMe || visLists.length ? [["lists", "Lists"]] : [])
    .concat(isMe || visThreads.length ? [["threads", "Followed Threads"]] : [])
    .concat([["about", "About"]]);
  Looscid.useProfileTabsTick(); Looscid.useIdListTick("looscid:pinned");
  const TABS = Looscid.lcProfileTabsSort(TABS0); // build 152 prep (#98): in your order (Settings, Profile Tabs)
  const cur = TABS.some(function (t) { return t[0] === tab; }) ? tab : "dreams";
  // Nov 9 2026 (profile About): the Modlog line needs Rem's public Modlog; it's read once a minute at most, then About redraws.
  const [, modTick] = useState(0);
  useEffect(function () { if (cur !== "about" || !Looscid.lcModLoadLog) return; let live = true; Looscid.lcModLoadLog().then(function (ok) { if (live && ok) modTick(function (n) { return n + 1; }); }); return function () { live = false; }; }, [cur]);
  useEffect(function () { if (noteEdit && noteRef.current) noteRef.current.focus(); }, [noteEdit]);
  useEffect(function () { if (preview && headRef.current) headRef.current.focus(); }, [preview]);
  if (ed.editing) return ed.screen;
  // Link settings fills the screen like Edit profile. Back (or Escape) returns to the Links sheet, on Link settings.
  if (linkSet && isMe) return lh(LcLinkSettings, { key: "ls", profile: lp || {}, focus: linkSet, onSave: function (patch) { upd(patch); bump(function (n) { return n + 1; }); },
    onEdit: function () { ed.open("linkscard", "ls-edit"); },
    onBack: function () { const from = linkSet === "privacy" ? "pf-links-privacy" : "pf-links-settings"; setLinkSet(false); setTimeout(function () { const b = document.getElementById(from); if (b) b.focus(); }, 30); } });
  if (viewAs) return lh(ProfileView, { user: user, isMe: false, preview: true, navigate: navigate, cherryCtx: cherryCtx,
    onExitPreview: function () { setViewAs(false); announce("Back to your profile."); setTimeout(function () { const b = document.getElementById("pf-more-btn"); if (b) b.focus(); }, 30); } });
  if (people) {
    const fol = people === "following";
    // Nov 9 2026: lists come from Rem too. Your own Followers is everyone on Rem who follows you; someone else's lists
    // are the people Rem shows (only people whose setting says Everyone).
    const RF = Looscid.lcRemFollows;
    const remMine = self && !fol && RF ? RF.myFollowerPeople() : null;
    const list = self ? (fol ? Looscid.lcFollowingPeople() : (remMine || USERS.filter(function (u) { return u.followsYou; })))
      : (fol ? (Array.isArray(user.followingList) ? user.followingList : RF ? RF.people(user, "following") : null) : (Array.isArray(user.followersList) ? user.followersList : RF ? RF.people(user, "followers") : null));
    return lh(ProfilePeoplePage, { kind: people, user: user, isMe: self, people: list, navigate: navigate, followingSet: cherryCtx && cherryCtx.following,
      onBack: function () { const k = people; setPeople(null); setTimeout(function () { const b = document.getElementById("pf-count-" + k); if (b) b.focus(); }, 0); } });
  }
  if (activeComment) return lh(CommentView, { dream: activeComment, onBack: function () { setActiveComment(null); }, onLike: tl, onRedream: tr, onUndoRedream: tur, onQuote: tq, onUndoQuote: tuq, onBookmark: tb, onCommentPosted: tc, navigate: navigate });
  const say = function (m) { announce(m); bump(function (n) { return n + 1; }); };
  // Share profile opens the phone's share sheet with the profile's LooscidID link (title: the name). The sheet has Copy
  // and, in Chrome, a QR code, so there are no separate Copy LooscidID link or QR code items. Cancelling does nothing;
  // only without a share sheet is the link copied (lcShareLink in core.js). Focus goes back to Dreamor options.
  const profLink = Looscid.lcProfileLink(handle);
  const share = function () {
    Looscid.lcShareLink({ title: user.name || user.displayName || "@" + handle, url: profLink,
      copy: function () { lcCopy(profLink, "Profile link"); }, back: function () { return document.getElementById("pf-more-btn"); } });
  };
  const backToMore = function () { setTimeout(function () { const b = document.getElementById("pf-more-btn"); if (b) b.focus(); }, 30); };
  const originals = Looscid.lcProfileOriginals(user, self ? Looscid.getMethods() : user.logins);
  const openOriginal = function (o) { const w = window.open(o.url, "_blank", "noopener,noreferrer"); if (w) w.opener = null; };
  /* Nov 1 2026 (Carter, 11:50 PM: "declutter the Dreamor options", like YouTube's channel Links): every link and share
     item is in ONE item, "Links", named with the first link and how many more ("Links, github.com/2three1y, and 3 more").
     It opens the Links sheet: each link (the profile's website and links, link fields, and the original profile on Nostr,
     Mastodon or Bluesky) as a row with its name and address, then Share profile, QR code, Copy link and Copy username.
     Nothing was removed; those items moved into the sheet. */
  const pfLinks = (function () {
    const out = [], seen = {};
    const add = function (name, url) { url = String(url || "").trim(); if (!/^https?:\/\/[^\s"<>]+$/i.test(url) || seen[url]) return; seen[url] = 1; out.push({ name: String(name || "").trim() || lcLinkHost(url), url: url }); };
    // Nov 1 2026 (Link settings): your own website and links come in your order, the one you chose shown first, and
    // without the ones you hid. With no Link settings saved this is the same list as before.
    // View as others see it also follows Link settings, Privacy (People I follow or Only me: no links there).
    if (self) (preview && lcLinkPrefs(lp).who !== "everyone" ? [] : lcOwnLinksShown(lp)).forEach(function (l) { add(l.name, l.url); });
    else { const site = user.website; if (site) add("Website", /^https?:/i.test(site) ? site : "https://" + site);
      (user.links || []).forEach(function (l) { if (l && l.url) add(l.name, l.url); }); }
    (user.fields || []).forEach(function (f) { if (!f || !f.value) return; let v = String(f.value); if (/<[a-z][^>]*>/i.test(v) && typeof DOMParser !== "undefined") { try { v = new DOMParser().parseFromString("<div>" + v + "</div>", "text/html").body.textContent || ""; } catch (e) {} } v = v.trim(); if (/^https?:\/\//i.test(v)) add(f.name, v); });
    originals.forEach(function (o) { add(o.label + " (original profile)", o.url); });
    return out;
  })();
  const linksName = pfLinks.length ? lcJoin("Links", (function (t) { return t.length > 32 ? t.slice(0, 30) + "\u2026" : t; })(lcLinkShow(pfLinks[0].url)), pfLinks.length > 1 ? "and " + (pfLinks.length - 1) + " more" : "") : "Links, share and copy";
  const linksItem = { id: "links", name: linksName, a: function () { linksFrom.current = "pf-more-btn"; setLinksOpen(true); } };
  const linksRowFirst = pfLinks.length ? (function (t) { return t.length > 32 ? t.slice(0, 30) + "\u2026" : t; })(lcLinkShow(pfLinks[0].url)) : "";
  const linksRowText = linksRowFirst + (pfLinks.length > 1 ? " and " + (pfLinks.length - 1) + " more" : "");
  const extraItems = [];
  // Nov 1 2026 (X-style Edit profile): Edit profile opens the one editor sheet; Close or Save puts focus back where you were.
  const openEdit = function (fromMore) { ed.open("all", fromMore ? "pf-more-btn" : "pf-edit-btn"); };
  const follow = function () { if (cherryCtx && cherryCtx.followUser(user.id, user) === false) return; announce(following ? "Unfollowed " + user.name + "." : "Following " + user.name + ".", "state", "follow:" + user.id); };
  const cherryOn = !!cherryCtx && lcAiOn();
  const askCherry = function () { cherryCtx.openCherry("Give me a short summary of " + (user.name || "this Dreamor") + " (@" + handle + "): who they are and what they Dream about."); };
  // Build 150, part 16 (2three1y, Oct 11): Dreamor options is a real pop-up menu, like the other action menus. It opens
  // with focus on the first item, Escape (or a two-finger scrub) closes it, choosing closes it, focus goes back to the
  // button, and it never remembers being open. Unfinished items stay in the list, unavailable, with the reason.
  /* Round 7.14 (Carter, Oct 24 2026): the profile's menu button is More. On your own profile it holds everything the old
     More tab held (Cherry, Discover, Create, Alerts, Settings, Commandbar, Help, Commands) plus your profile's own
     options, in three groups, with Logout last (it asks first). On someone else's profile it holds the usual profile
     options. Each item runs the app's existing code for it; nothing new is sent anywhere. */
  const copyLink = { id: "copylink", name: "Copy link", a: function () { lcCopy(profLink, "Profile link"); } };
  const G1 = "Profile", G2 = "Looscid", G3 = "About and account";
  const g = function (grp, list) { return list.map(function (it) { return Object.assign({ group: grp }, it); }); };
  const moreItems = isMe
    ? g(G1, [{ id: "edit", name: "Edit profile", a: function () { openEdit(true); } }, linksItem].concat(extraItems, [
       { id: "viewas", name: "View as others see it", a: function () { setViewAs(true); announce("Viewing your profile as others see it."); } },
       { id: "reorder", name: "Reorder profile tabs", a: function () { Looscid.LC_SETTINGS_BACK = "profile"; navigate("settings_profiletabs"); } },
       // Round 7.23 (#151, Carter Oct 25 2026): the bottom tab bar can be reordered from More too (Settings, Tab Bar), and Back returns here.
       { id: "reordertabbar", name: "Reorder tab bar", a: function () { Looscid.LC_SETTINGS_BACK = "profile"; navigate("settings_tabbar"); } },
       { id: "lists", name: "Lists", a: function () { navigate("lists"); } },
       { id: "drafts", name: "Drafts", a: function () { navigate("drafts"); } }]))
      .concat(g(G2, [
       { id: "cherry", name: "Cherry", a: function () { navigate("cherry"); } }, // Cherry off: opens Settings, Cherry, and says so
       // Round 7.16 (#216): Circles is its own item. The Discover page that held Discover, Circles and Lists is gone (Discover
       // is a tab, Lists is above).
       { id: "circles", name: "Circles", a: function () { navigate("groups"); } },
       { id: "create", name: "Create", a: function () { navigate("more_create"); } },
       { id: "alerts", name: "Inbox", a: function () { navigate("more_alerts"); } }, // Round 7.17 (#149): Alerts is Inbox
       { id: "settings", name: "Settings", a: function () { navigate("settings_open"); } },
       { id: "cmdbar", name: "Commandbar", a: function () { setTimeout(function () { if (Looscid.LC_OPEN_CMD) Looscid.LC_OPEN_CMD(); }, 60); } },
       { id: "help", name: "Help", a: function () { navigate("helpcenter"); } },
       // Nov 8 2026: the Report Center, ur reports and their status.
       { id: "reportcenter", name: "Report Center", a: function () { navigate("report_center"); } },
       { id: "commands", name: "Commands", a: function () { navigate("commands"); } }]))
      .concat(g(G3, [
       { id: "credits", name: "Credits", a: function () { navigate("credits"); } },
       { id: "feedback", name: "Feedback", a: function () { navigate("feedback"); } },
       { id: "logout", name: "Logout", danger: true, a: function () { setLogoutAsk(true); } }]))
    // Main actions first (Message, Follow, Add to list, Mute, Block, Report), then Links (every link and share item), then
    // the rest. Nothing was removed.
    : [
       // Round 8 fixes (QA round 7): Back from that chat lands on More, the button the menu was opened from.
       dmPeer ? { id: "message", name: "Message", a: function () { if (moreBtn.current) Looscid.LC_LAST_ACT = { el: moreBtn.current, at: Date.now() }; openDm(); } } : { id: "message", name: "Message", note: "unavailable: " + dmWhy, disabled: true },
       following ? { id: "unfollow", name: "Unfollow", a: follow } : { id: "follow", name: "Follow", a: follow },
       { id: "addlist", name: "Add to list", a: function () { setListsOpen(true); } },
       muted ? { id: "unmute", name: "Unmute", a: function () { Looscid.lcPeopleSet("looscid_muted_dreamors", user.handle, false); say("Unmuted " + user.name + "."); } }
             : { id: "mute", name: "Mute", a: function () { Looscid.lcPeopleSet("looscid_muted_dreamors", user.handle, true); say("Muted " + user.name + ". Their Dreams are hidden from your feed."); } },
       blocked ? { id: "unblock", name: "Unblock", a: function () { Looscid.lcBlockedSet("dreamers", Looscid.lcBlocked("dreamers").filter(function (h) { return h !== Looscid.lcHandle(user.handle); })); say("Unblocked " + user.name + "."); } }
               // Nov 8 2026 (blocklists): a block from the profile reaches Rem too when we know their key, like a block from a Dream.
               : { id: "block", name: "Block", a: function () { Looscid.lcBlockedSet("dreamers", Looscid.lcBlocked("dreamers").concat([user.handle])); if (dmPeer && Looscid.lcNet) Looscid.lcNet.block(dmPeer, user.handle); say("Blocked " + user.name + ". Their Dreams, replies and messages are hidden for you. Unblock here or in Settings, Privacy."); } },
       // Nov 8 2026 (Carter): Report works now. It opens the Report Center with this person filled in (js/reportcenter.js).
       { id: "report", name: "Report", a: function () { try { if (Looscid.lcOpenReport) Looscid.lcOpenReport({ type: "profile", target: dmPeer || Looscid.lcHandle(handle).replace(/^@/, ""), label: (user.name && user.name !== String(handle).replace(/^@/, "") ? user.name + " " : "") + "@" + String(handle).replace(/^@/, "") }); else navigate("report_center"); } catch (e) { say("the Report Center didn't open, try again"); } } },
       linksItem,
       // Round 7.27 (#152, Carter approved Oct 25 2026, "like Spring"): pin this profile as a Home feed tab, or as its own tab in the tab bar.
       (function () { const L = Looscid, ref = L.lcHandle ? L.lcHandle(handle) : handle, pinned = L.lcPinHas && L.lcPinHas("person", ref), pid = "pin:person:" + ref;
         return pinned ? { id: "unpinfeed", name: "Unpin feed tab", a: function () { L.lcPinRemove(pid, true); say("Unpinned " + user.name + "'s feed tab."); } }
           : { id: "pinfeed", name: "Pin as a feed tab", a: function () { L.lcPinAdd("person", ref, user.name || "@" + handle, true); say(user.name + " is a feed tab on Home now."); } }; })(),
       (function () { const L = Looscid, ref = L.lcHandle ? L.lcHandle(handle) : handle, pid = "pin:person:" + ref;
         const inBar = (L.lcTabBarAll ? L.lcTabBarAll() : []).some(function (t) { return t.id === pid && t.on; });
         return { id: "tabbar", name: inBar ? "Remove from tab bar" : "Add to tab bar", a: function () {
           if (!inBar && !(L.lcPinHas && L.lcPinHas("person", ref))) L.lcPinAdd("person", ref, user.name || "@" + handle, true);
           const t = L.lcTabBarToggle ? L.lcTabBarToggle(pid) : ""; say(t || (inBar ? "Removed from the tab bar." : "Added to the tab bar.")); } }; })(),
       cherryOn ? { id: "cherry", name: "Ask Cherry for a summary", a: askCherry } : { id: "cherry", name: "Ask Cherry for a summary", note: "unavailable: Cherry is off", hint: "Not available while Cherry is off. Turn it on in Settings, Cherry.", disabled: true }]
      .concat(extraItems, [
       hidesRd ? { id: "showrd", name: "Show Redreams", a: function () { Looscid.lcPeopleSet("looscid_hide_redreams", user.handle, false); say("Showing Redreams from " + user.name + "."); } }
               : { id: "hiderd", name: "Hide Redreams", a: function () { Looscid.lcPeopleSet("looscid_hide_redreams", user.handle, true); say("Hiding Redreams from " + user.name + "."); } },
       { id: "note", name: note ? "Edit note" : "Add note", a: function () { setNoteText(note); setNoteEdit(true); } },
       { id: "reorder", name: "Reorder profile tabs", a: function () { Looscid.LC_SETTINGS_BACK = null; navigate("settings_profiletabs"); } }]);
  // Nov 7 2026 (Carter said yes: "I love the old More design"): like the May 9 More menu, each item has a one-line
  // description under it, read as part of the item. The groups stay. Unavailable items keep their reason instead.
  const MORE_DESC = isMe ? {
    edit: "Your name, photo, bio and more", links: "Share or copy your links", viewas: "See your profile the way others do",
    reorder: "Choose the order of your profile tabs", reordertabbar: "Choose the order of the tabs at the bottom",
    lists: "Lists of Dreamors you made", drafts: "Dreams you haven't shared yet",
    cherry: "Your AI companion", circles: "Find, join or start a Circle", create: "Make a new Dream, Circle and more",
    alerts: "Your Alerts and messages", settings: "Account, privacy, accessibility and more", cmdbar: "Type a command to do things fast",
    help: "Guides and answers in the Help Center", reportcenter: "Ur reports and what happened to each one", commands: "Every command you can type",
    credits: "The people and projects behind Looscid", feedback: "Tell us what to fix or add", logout: "Asks first, then logs you out on this device"
  } : {
    message: "Send them a private message", follow: "See their Dreams in Following", unfollow: "Stop seeing their Dreams in Following",
    addlist: "Put them on one of your Lists", mute: "Hide their Dreams from your feed", unmute: "Show their Dreams in your feed again",
    block: "Undo it any time here or in Settings, Privacy", unblock: "Let them back in", report: "Tell the Looscid mods, privately", links: "Share or copy their links",
    pinfeed: "Their Dreams as a tab on Home", unpinfeed: "Take their tab off Home",
    tabbar: "Their profile as a tab at the bottom", cherry: "Cherry tells you who they are",
    showrd: "Show their Redreams in your feed", hiderd: "Hide their Redreams from your feed",
    note: "A note about them, just for you", reorder: "Choose the order of profile tabs"
  };
  moreItems.forEach(function (it) { if (it && !it.disabled && !it.desc && MORE_DESC[it.id]) it.desc = it.id === "tabbar" && /^Remove/.test(it.name) ? "Take them off the tab bar at the bottom" : MORE_DESC[it.id]; });
  // Logout asks first, in the app's own confirm dialog. Cancel (or Escape) puts focus back on More. Round 7.38: the same
  // words and steps as Settings' Logout row (Looscid.LC_LOGOUT_TXT, lcDoLogout in core.js).
  const LT = Looscid.LC_LOGOUT_TXT;
  const logoutDlg = logoutAsk ? lh(AlertDialog, { title: LT.title,
    message: Looscid.lcLogoutMessage(),
    confirmLabel: LT.ok, onCancel: function () { setLogoutAsk(false); backToMore(); },
    onConfirm: function () { setLogoutAsk(false); Looscid.lcDoLogout(); } }) : null;
  const moreMenu = preview ? null : lh(React.Fragment, null, lh(LcMenu, { id: "pf-more-btn", menuId: "pf-more", kind: "action", title: "Dreamor Options", btnRef: moreBtn, // Nov 9 2026 (UI audit #10): the button's name is its visible word, More, so "tap More" works in Voice Control; the menu it opens is Dreamor Options
    btnClass: "btn bgb lc-big lc-prof-morebtn", className: "lc-prof-more", itemClass: "lc-dopt",
    btnText: lh('span', null, lh(Ic.Dots, { style: { width: 18, height: 18 }, "aria-hidden": "true" }), " More"), items: moreItems,
    onSelect: function (k, it) { if (it.a) it.a(); } }), logoutDlg,
    linksOpen ? lh(LcLinksSheet, { who: user.name || "@" + handle, links: pfLinks, profLink: profLink, handle: handle,
      own: isMe ? { onEdit: function () { ed.open("linkscard", "pf-links-edit"); }, onSettings: function () { setLinkSet("settings"); }, onPrivacy: function () { setLinkSet("privacy"); },
        who: { everyone: "Everyone", following: "People I follow", me: "Only me" }[lcLinkPrefs(lp).who] } : null,
      onShare: function () { setLinksOpen(false); setTimeout(share, 30); },
      onClose: function () { setLinksOpen(false); const from = linksFrom.current; linksFrom.current = "pf-more-btn"; if (from === "pf-links-row") setTimeout(function () { const b = document.getElementById(from); if (b) b.focus(); else backToMore(); }, 30); else backToMore(); } }) : null);
  const onTabKey = function (e) {
    const i = TABS.findIndex(function (t) { return t[0] === cur; }); let n = null;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length; else if (e.key === "ArrowLeft") n = (i + TABS.length - 1) % TABS.length; else if (e.key === "Home") n = 0; else if (e.key === "End") n = TABS.length - 1;
    if (n === null) return; e.preventDefault(); setTab(TABS[n][0]); setTimeout(function () { const b = document.getElementById("pf-tab-" + TABS[n][0]); if (b) b.focus(); }, 0);
  };
  const card = function (d, ctx) { return lh(DreamCard, { key: d.id, dream: d, replyCtx: ctx || null, onLike: tl, onRedream: tr, onUndoRedream: tur, onQuote: tq, onUndoQuote: tuq, onBookmark: tb, onComment: function (x) { setActiveComment(x); }, navigate: navigate, cherryCtx: cherryCtx }); };
  const empty = function (title, sub) { return lh('div', { className: "es" }, lh('p', { className: "esl" }, title), sub ? lh('p', { className: "lc-muted", style: { textAlign: "center", marginTop: 6 } }, sub) : null); };
  // Nov 9 2026 (Carter, 5:43 PM): counts change the moment you press Follow or Unfollow (core.js lcFollowerCount).
  // Nov 9 2026: the counts come from Rem (js/remlists.js), and still move the moment you press.
  const nFollowing = self ? Looscid.lcFollowingCount() : Looscid.lcTheirFollowingCount(user);
  const nFollowers = self ? Looscid.lcMyFollowerCount() : Looscid.lcFollowerCount(user);
  // Build 150 (#53): your own Joined is the exact moment your LooscidID was made. Older profiles only kept "October 2026",
  // so the moment comes from the "LooscidID created" activity line, or from the time stamped into the LooscidID's own id.
  const joined = lcJoinedText(self ? lcOwnCreatedAt(lp) : (user.createdAt || user.joined || ""));
  const locked = self ? !!(lp && lp.private) : !!(user.locked || user.private);
  const fields = [];
  /* Nov 1 2026 (Carter, 9:41 AM: YouTube-style links on every profile): the website and links are no longer rows in the
     fields table. They are ONE row under the @handle, "example.com and 3 more", that opens the Links sheet (it follows
     Link settings: order, Show first, hidden links and Privacy, because it is built from the same list as the sheet).
     The table keeps the other profile fields; a link field moves into the Links row unless it is verified (then it
     stays in the table with its checkmark). */
  (user.fields || []).forEach(function (f) { if (!f || !f.name || !f.value) return; const ver = f.verified || f.verifiedAt || f.verified_at;
    if (!ver && /^\s*(<a\b[^>]*>\s*)?https?:\/\//i.test(String(f.value)) && /^https?:\/\/\S+$/i.test(String(f.value).replace(/<[^>]*>/g, "").trim())) return;
    fields.push({ name: f.name, value: f.value, verified: f.verified, verifiedAt: f.verifiedAt || f.verified_at || null }); });
  const rdList = (function () {
    const r = byId(plainRd), q = byId(quotes);
    return rdShow === "quotes" ? q : rdShow === "redreams" ? r : r.concat(q);
  })();
  const setRdShow = function (v) {
    try { localStorage.setItem(LC_PROFILE_RD_KEY, v); } catch (e) {}
    setRdShowS(v);
    const r = byId(plainRd).length, q = byId(quotes).length, n = v === "quotes" ? q : v === "redreams" ? r : r + q;
    const what = v === "quotes" ? (n === 1 ? "Quote" : "Quotes") : v === "redreams" ? (n === 1 ? "Redream" : "Redreams") : (n === 1 ? "Redream or Quote" : "Redreams and Quotes");
    announce(n + " " + what + ".");
  };
  const mediaAll = byId(ownDreams).filter(function (d) { return lcDreamMediaKinds(d).any; });
  const mediaList = function (v) { return v === "images" ? mediaAll.filter(function (d) { return lcDreamMediaKinds(d).img; }) : v === "videos" ? mediaAll.filter(function (d) { return lcDreamMediaKinds(d).vid; }) : mediaAll; };
  const setMediaShow = function (v) {
    try { if (v === "both") localStorage.removeItem(LC_PROFILE_MEDIA_KEY); else localStorage.setItem(LC_PROFILE_MEDIA_KEY, v); } catch (e) {}
    setMediaShowS(v);
    const n = mediaList(v).length;
    announce(n + " " + (n === 1 ? "Dream" : "Dreams") + (v === "images" ? " with images." : v === "videos" ? " with videos." : " with media."));
  };
  const tabCount = function (id) {
    switch (id) {
      case "dreams": return byId(ownDreams).length;
      case "replies": return byId(myReplies).length;
      case "redreams": return byId(plainRd).length + byId(quotes).length;
      case "media": return mediaAll.length;
      case "lists": return visLists.length;
      case "threads": return visThreads.length;
      case "circles": return nCirc;
      case "liked": return isMe ? Looscid.lcLikedItems().filter(function (x) { return x.k !== "chat" || !x.cherry || Looscid.lcAiOn(); }).length : (likedLoading ? null : theirLiked.length);
    }
    return null;
  };
  const likedIntro = isMe ? "Only you can see your Liked tab. People can see your likes on their own Dreams." : "";
  const panel = function () {
    switch (cur) {
      case "dreams": { const l = byId(ownDreams);
        // Build 152 prep (#99): your pinned Dreams come first, marked "Pinned".
        const pins = self ? Looscid.lcPinnedIds() : [], pinL = pins.map(function (id) { return l.find(function (d) { return String(d.id) === id; }); }).filter(Boolean), rest = l.filter(function (d) { return pinL.indexOf(d) < 0; });
        return l.length ? pinL.map(function (d) { return lh(DreamCard, { key: "pin-" + d.id, dream: d, pinned: true, onLike: tl, onRedream: tr, onUndoRedream: tur, onQuote: tq, onUndoQuote: tuq, onBookmark: tb, onComment: function (x) { setActiveComment(x); }, navigate: navigate, cherryCtx: cherryCtx }); }).concat(rest.map(function (d) { return card(d); })) : empty("No Dreams yet", isMe ? "Your Dreams will show up here." : "Nothing to show yet."); }
      case "replies": { const l = byId(myReplies); return l.length ? l.map(function (d) { return card(d, Looscid.lcReplyContext(d, dreams.concat(all))); }) : empty("No Replies yet", isMe ? "Your Replies will show up here." : "Nothing to show yet."); }
      case "redreams":
        return lh(React.Fragment, null,
          lh('fieldset', { className: "lc-fs lc-rd-show" },
            lh('legend', null, "Show"),
            [["quotes", "Quotes only"], ["redreams", "Redreams only"], ["both", "Both"]].map(function (o) {
              return lh('label', { key: o[0], className: "lc-radio", htmlFor: "pf-rd-" + o[0] },
                lh('input', { type: "radio", id: "pf-rd-" + o[0], name: "pf-rd-show", value: o[0], checked: rdShow === o[0], onChange: function () { setRdShow(o[0]); } }), " " + o[1]);
            })),
          rdList.length ? rdList.map(card) : empty(rdShow === "quotes" ? "No Quotes yet" : rdShow === "redreams" ? "No Redreams yet" : "No Redreams or Quotes yet",
            isMe ? "Dreams you redream or quote will show up here." : "Nothing to show yet."));
      case "media": {
        // Build 149: Show radios, the same pattern as the Redreams ones (filters in place, focus stays on the radio).
        const l = mediaList(mediaShow);
        return lh(React.Fragment, null,
          lh('fieldset', { className: "lc-fs lc-rd-show lc-media-show" },
            lh('legend', null, "Show"),
            [["images", "Images"], ["videos", "Videos"], ["both", "Both"]].map(function (o) {
              return lh('label', { key: o[0], className: "lc-radio", htmlFor: "pf-media-" + o[0] },
                lh('input', { type: "radio", id: "pf-media-" + o[0], name: "pf-media-show", value: o[0], checked: mediaShow === o[0], onChange: function () { setMediaShow(o[0]); } }), " " + o[1]);
            })),
          l.length ? l.map(card) : empty(mediaShow === "images" ? "No images yet" : mediaShow === "videos" ? "No videos yet" : "No media yet",
            isMe ? (mediaShow === "images" ? "Dreams with images will show up here." : mediaShow === "videos" ? "Dreams with videos will show up here." : "Dreams with images or videos will show up here.") : "Nothing to show yet."));
      }
      case "liked": {
        if (isMe) return lh(Looscid.LikedView, { navigate: navigate, cherryCtx: cherryCtx, idp: "pfl", intro: likedIntro, onComment: function (x) { setActiveComment(x); } });
        const who = user.name || user.displayName || "This Dreamor";
        if (theirLiked.length) return lh(React.Fragment, null,
          lh('p', { className: "lc-muted", style: { padding: "8px 16px 0", margin: 0 } }, "Dreams of yours that " + who + " liked."),
          theirLiked.map(function (d) { return card(d); }));
        if (likedLoading) return empty("Looking for likes", "Checking which of your Dreams " + who + " liked.");
        if (!nstPk) return empty("Log in to see this", "Liked shows the Dreams of yours that " + who + " liked. Log in, or create a LooscidID with a Nostr key, to see them.");
        return empty("Nothing liked yet", who + " hasn't liked any of your Dreams yet.");
      }
      case "circles": return lh(LcProfileCircles, { circ: circ, isMe: isMe, name: user.name || "Dreamor", navigate: navigate, uid: user.id, f0: restore.current && restore.current.f });
      case "lists": {
        if (!visLists.length) return empty(isMe ? "No Lists yet" : "No Lists", isMe ? "Make one with More, Lists, or with More, Add to list on someone's profile." : null);
        const cnt = function (l) { const n = Array.isArray(l.members) ? l.members.length : (+l.count || 0); return n.toLocaleString("en-US") + (n === 1 ? " Dreamor" : " Dreamors"); };
        return lh('section', { className: "lc-prof-lists", "aria-labelledby": "pf-lists-tab-h" },
          lh('h2', { id: "pf-lists-tab-h", className: "lc-sub-h" }, isMe ? "Your Lists" : (user.name || "Dreamor") + "'s Lists"),
          lh('ul', { className: "lc-people", role: "list" }, visLists.map(function (l, i) {
            return lh('li', { key: l.id || i }, isMe
              ? lh('button', { type: "button", className: "lc-person lc-list-row", id: "pf-list-" + l.id, "aria-label": l.name + ", " + cnt(l) + (l.shown ? ", shown on your profile" : ", only you"), onClick: function () { navigate("lists", { list: l.id }); } },
                  lh('span', { className: "lc-person-t" }, lh('span', { className: "lc-person-n" }, l.name), lh('span', { className: "lc-person-h" }, cnt(l) + (l.shown ? ", shown on your profile" : ", only you"))))
              : lh('p', { className: "lc-person lc-list-row" }, lh('span', { className: "lc-person-t" }, lh('span', { className: "lc-person-n" }, l.name), lh('span', { className: "lc-person-h" }, cnt(l)))));
          })),
          isMe ? lh('p', { className: "lc-muted" }, "Others see only the lists you show. Choose on each list's page with Show on my profile.") : null);
      }
      case "threads": {
        if (!visThreads.length) return empty(isMe ? "No Followed Threads yet" : "No Followed Threads", isMe ? "Follow a thread from any Dream's More button: Follow Thread." : null);
        const threadName = function (t) { return t.label ? t.label.charAt(0).toUpperCase() + t.label.slice(1) : "A thread"; };
        const findRoot = function (t) { const s = String(t.root), n = t.nid ? String(t.nid) : ""; return all.find(function (d) { return String(d.id) === s || (d.nid && (String(d.nid) === s || (n && String(d.nid) === n))); }) || null; };
        return lh('section', { className: "lc-prof-threads", "aria-labelledby": "pf-threads-h" },
          lh('h2', { id: "pf-threads-h", className: "lc-sub-h" }, isMe ? "Your Followed Threads" : (user.name || "Dreamor") + "'s Followed Threads"),
          isMe ? lh('p', { className: "lc-muted", style: { padding: "0 16px" } }, showThreads ? "Others can see this tab. Turn it off in Settings, Privacy, Followed Threads." : "Only you can see this tab. To show it to others, turn on Show followed threads on my profile in Settings, Privacy, Followed Threads.") : null,
          lh('ul', { className: "lc-prof-thread-list", role: "list" }, visThreads.map(function (t, i) {
            const d = self ? findRoot(t) : null, name = threadName(t), since = t.since && Looscid.lcAlertTime ? Looscid.lcAlertTime(t.since * 1000) : "";
            const key = "pf-thread-" + String(t.root).replace(/[^a-z0-9-]/gi, "").slice(0, 40);
            return lh('li', { key: key, className: "lc-prof-thread" },
              d ? card(d) : lh('p', { className: "lc-person lc-list-row" }, lh('span', { className: "lc-person-t" }, lh('span', { className: "lc-person-n" }, name), lh('span', { className: "lc-person-h" }, since ? "followed " + since : "followed"))),
              isMe ? lh('button', { type: "button", id: key + "-unf", className: "btn bgb lc-btn", "aria-label": "Unfollow Thread, " + (d && d.user && d.user.name ? d.user.name + "'s thread" : name),
                onClick: function () {
                  Looscid.lcThreadUnsub(t.root); announce("Unfollowed " + (d && d.user && d.user.name ? d.user.name + "'s thread" : name) + ".");
                  // Focus goes to the next thread's Unfollow Thread, or the previous one, or the tab.
                  setTimeout(function () { const l = document.querySelectorAll('.lc-prof-thread-list button[id^="pf-thread-"]'); const el = l[Math.min(i, l.length - 1)] || document.getElementById("pf-threads-h") || document.querySelector('[role="tab"][aria-selected="true"]'); if (el) { if (el.tagName === "H2") el.setAttribute("tabindex", "-1"); el.focus(); } }, 30);
                } }, "Unfollow Thread") : null);
          })));
      }
      case "about": {
        /* Nov 9 2026 (Carter, 5:35 to 5:40 PM: "the about page for profiles needs a major" upgrade, "I like X's About page for
           profiles, so clean", "the joined date is a nice idea"; he left the rest to Tab): About works like X's "About this
           account". Bio first, then links, when they joined, a New account tag for the first 30 days, how many times their
           name changed, Verified, the Circles they're in, and a Modlog line only if the mods removed something of theirs.
           Every part shows only when there's something to show. No country or location, ever (Tab's call: on a small app
           with teens and disabled people it's a privacy risk, and a VPN fakes it anyway). Connected Logins only show on your
           own profile, to you. The old "Account based in" row is gone. */
        const rows = [];
        const row = function (k, label, value, block) { rows.push({ k: k, label: label, value: value, block: !!block }); };
        if (user.bio) row("bio", "Bio", lcBioParas(user.bio, navigate), true);
        if (pfLinks.length) row("links", pfLinks.length === 1 ? "Link" : "Links", lh('ul', { className: "lc-about-links", role: "list" }, pfLinks.map(function (l) {
          return lh('li', { key: l.url }, lh('a', { className: "lc-link", href: l.url, target: "_blank", rel: "noopener noreferrer me" }, lcLinkShow(l.url))); })), true);
        if (joined) row("joined", "Date joined", joined);
        const joinedMs = (function (v) { if (v == null || v === "") return 0; if (typeof v === "number" || /^\d{9,}$/.test(String(v))) { const n = +v; return n < 1e12 ? n * 1000 : n; } if (/^\d{4}-\d{2}-\d{2}/.test(String(v))) { const t = Date.parse(v); return isFinite(t) ? t : 0; } return 0; })(self ? lcOwnCreatedAt(lp) : (user.createdAt || user.joined || ""));
        if (joinedMs && joinedMs <= Date.now() + 60000 && Date.now() - joinedMs < 30 * 864e5) {
          const days = Math.max(0, Math.floor((Date.now() - joinedMs) / 864e5));
          row("new", "New account", days === 0 ? "Joined today" : days === 1 ? "Joined yesterday" : "Joined " + days + " days ago");
        }
        const nc = Looscid.lcNameChanges ? Looscid.lcNameChanges(user, self) : null;
        if (nc) {
          let since = ""; try { since = nc.since ? new Date(nc.since).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : ""; } catch (er) {}
          row("names", "Name changes", (nc.n === 0 ? "None" : nc.n === 1 ? "1 time" : nc.n + " times") + (since ? " since " + since : "") + ", counted on this device");
        }
        if (user.verified) row("verified", "Verified", "Yes");
        const circNames = circ.owner.concat(circ.member).map(function (g) { return g && g.name; }).filter(Boolean);
        if (circNames.length) row("circles", circNames.length === 1 ? "Circle" : "Circles", lh('ul', { className: "lc-about-circles", role: "list" }, circNames.map(function (n, i) { return lh('li', { key: i + n }, n); })), true);
        // The Modlog line: only when the mods removed a Dream or reply of theirs that this device knows about.
        const removed = (function () {
          const log = Looscid.lcModLog ? Looscid.lcModLog() : []; if (!log.length) return 0;
          const ids = {}; ownDreams.concat(myReplies).forEach(function (d) { [d.id, d.nid].forEach(function (x) { if (x != null && x !== "") ids[String(x).replace(/^n:/, "").toLowerCase()] = 1; }); });
          const hit = {}; log.forEach(function (en) { const k = String(en.dreamId || "").toLowerCase(); if (ids[k] && !en.logOnly) hit[k] = 1; });
          return Object.keys(hit).length;
        })();
        if (removed) row("modlog", "Modlog", lh(React.Fragment, null, (removed === 1 ? "The mods removed 1 of " : "The mods removed " + removed + " of ") + (self ? "your Dreams. " : "their Dreams. "),
          lh('a', { className: "lc-link", href: (Looscid.LC_HELP && Looscid.LC_HELP.home ? Looscid.LC_HELP.home : "help/") + "mod-log/", onClick: function (ev) { if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return; ev.preventDefault(); Looscid.LC_HELP_NEXT = { kind: "art", id: "mod-log" }; navigate("helpcenter"); } }, "See why in the Modlog")));
        row("id", "LooscidID", lh(React.Fragment, null, "@" + handle, " ", lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { lcCopy("@" + handle, "LooscidID"); } }, "Copy LooscidID")));
        const logins = self ? Looscid.getMethods() : [];
        const npubM = (self ? logins : (user.logins || [])).find(function (m) { return m && m.provider === "nostr" && /^npub1/.test(m.publicId || ""); });
        let npub = npubM ? npubM.publicId : user.npub;
        /* Nov 1 2026 (Carter: "my Nostr npub is not on my profile"; it must always show on your own profile, in Local and
           server mode). It also comes from your key itself, its public key, or the Looscid server's copy of it. Nothing new
           is saved or sent. */
        if (!npub && self) {
          const toNpub = function (v) { v = String(v || "").trim(); return /^npub1[02-9ac-hj-np-z]{58}$/.test(v) ? v : (Looscid.lcNpub ? Looscid.lcNpub(v.replace(/^(npub|nostr):/, "")) : ""); };
          const idn = Looscid.getIdentity ? Looscid.getIdentity() : null, st = Looscid.lcNostr && Looscid.lcNostr.state ? Looscid.lcNostr.state() : null;
          const sv = Looscid.lcServer && Looscid.lcServer.cfg ? Looscid.lcServer.cfg() : null;
          [logins.find(function (m) { return m.provider === "nostr"; }), idn && idn.provider === "nostr" ? idn.npub : "", idn && idn.provider === "nostr" ? idn.pubkey : "", st && st.npub, st && st.pubkey, sv && sv.pubkey]
            .some(function (v) { npub = toNpub(v && typeof v === "object" ? v.publicId : v); return !!npub; });
        }
        if (npub) row("npub", "Nostr public key", lh(React.Fragment, null, lh('span', { className: "lc-break" }, npub), " ", lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { lcCopy(npub, "Nostr public key"); } }, "Copy Nostr public key")));
        // Only you see how you log in. It's never on the side of your profile other people (or View as others) see.
        if (isMe && !preview && logins.length) row("logins", "Connected Logins (only you see this)", lh('ul', { className: "lc-about-logins", role: "list" }, logins.map(function (m) { return lh('li', { key: m.id || m.provider }, Looscid.lcNameJoin(Looscid.PROVIDER_NAMES && Looscid.PROVIDER_NAMES[m.provider] || m.provider, m.provider === "nostr" && Looscid.shortNpub ? Looscid.shortNpub(m.publicId) : m.publicId)); })), true);
        return lh('section', { className: "lc-prof-about", "aria-labelledby": "pf-about-h" },
          lh('h2', { id: "pf-about-h", className: "lc-sub-h" }, (user.name || user.displayName) ? "About " + (user.name || user.displayName) : "About this LooscidID"),
          // Build 150, part 15: plain rows, not a dl. WebKit calls a <dd> "description", so VoiceOver said it after every value.
          lh('ul', { className: "lc-dl lc-rows", role: "list" }, rows.map(function (r) { return lh('li', { key: r.k, id: "pf-about-" + r.k }, lh('span', { className: "lc-dt" }, r.label, lh('span', { className: "sr-only" }, ":")), " ", lh(r.block ? 'div' : 'span', { className: "lc-dd" }, r.value)); })));
      }
    }
    return null;
  };
  return lh('div', { className: "pg lc-prof" },
    lh('div', { className: "hdr" }, lh('div', { className: "hdr-row" },
      // Build 150 (#60): your own profile lives in More (View your profile), so Back returns there with the Back sound.
      // Round 15 (QA round 14): your profile opened from your own name on a Dream (the "dp" page) is not More's, so its Back
      // goes where you opened it, like any Dreamor's profile, not to Settings (a page you never opened).
      // Round 7.14 (Carter, Oct 24 2026): your own profile is the Profile tab, so like every tab it has no Back button.
      isMe && !dpRoute && !preview ? null : lh('button', { type: "button", className: "bi", onClick: function () { if (preview) { if (onExitPreview) onExitPreview(); return; } if (isMe && !dpRoute) { navigate("settings"); return; }
        // Round 6 fixes: Back goes to where you opened the profile (Discover keeps its search and results), not always Home.
        const b = Looscid.LC_DP_BACK; Looscid.LC_DP_BACK = null; if (b && b.user === user) { b.back(); return; }
        if (!(Looscid.LC_GO_BACK && Looscid.LC_GO_BACK("dp"))) navigate("feed"); }, 'aria-label': "Back" }, lh(Ic.Bck, { style: { width: 21, height: 21 } })),
      lh('span', { className: "hdr-title", "aria-hidden": "true" }, "Profile"))),
      // Round 7.14 (Carter, Oct 24 2026): the pop-up menu button after the name and @handle is More again (it was "Dreamor options").
    preview ? lh('div', { className: "lc-prof-preview" },
      lh('p', { className: "lc-muted" }, "This is how other Dreamors see your profile."),
      lh('button', { type: "button", id: "pf-preview-done", className: "btn bp lc-big", onClick: function () { if (onExitPreview) onExitPreview(); } }, "Done viewing as others")) : null,
    lh('div', { className: "lc-prof-head" },
      // Nov 1 2026 (X-style Edit profile): a color banner behind the avatar, drawn whole like X's refined profiles, so the
      // Avatar color you pick in Edit profile shows here the way its Preview showed it. Decoration only.
      lh('div', { className: "lc-prof-banner", "aria-hidden": "true", style: { background: "linear-gradient(135deg," + (user.color || "#6d28d9") + ",#a855f7)" } }),
      lh('div', { className: "lc-prof-avwrap", "aria-hidden": "true" }, lh(Av, { user: user, size: 72 })),
      lh('h1', { className: "lc-prof-name", tabIndex: -1, ref: headRef }, user.name || "Dreamor"),
      // Feditext's account line: @handle, the lock for a private (locked) account, then the "Follows you", "Muted" and
      // "Blocked" capsules. Build 149: each is its own piece with a plain space between, no hidden commas.
      lh('p', { className: "lc-prof-handle" }, lh('span', { className: "sr-only" }, ""), " ", lh('span', { className: "lc-prof-acct" }, "@" + handle),
        locked ? lh('span', { className: "lc-prof-lock" }, " ", lh(Ic.Lock, { style: { width: 13, height: 13 }, "aria-hidden": "true" }), lh('span', { className: "sr-only" }, "Locked account")) : null,
        // 2three1y 3:23/3:30 AM: "Follows you" becomes "Mutuals" once you follow back. It is one element whose words change
        // in place: nothing new appears, nothing is announced, focus stays where it is.
        !self && (user.followsYou || (Looscid.lcRemFollows && Looscid.lcRemFollows.followsMe && Looscid.lcRemFollows.followsMe(user))) ? [" ", lh('span', { key: "fy", id: "pf-rel", className: "lc-cap" }, following ? "Mutuals" : "Follows you")] : null, // Nov 9 2026: Follows you from Rem too, even with private lists
        muted ? [" ", lh('span', { key: "mu", className: "lc-cap" }, "Muted")] : null,
        blocked ? [" ", lh('span', { key: "bl", className: "lc-cap" }, "Blocked")] : null),
      // Round 6 fixes (QA round 5): Direct message and Follow (or Edit profile) came before the name heading, where focus lands, so
      // swiping forward from the heading never reached them. They follow the name and @handle now.
      preview ? null : isMe
        ? lh('div', { className: "lc-prof-acts" },
            lh('button', { type: "button", ref: editBtn, id: "pf-edit-btn", className: "btn bgb lc-big", onClick: function () { openEdit(false); } }, "Edit profile"))
        : lh('div', { className: "lc-prof-acts" },
            dmPeer ? lh('button', { type: "button", id: "pf-dm-btn", className: "btn bgb lc-big", onClick: openDm }, "Direct message")
              : lh('button', { type: "button", id: "pf-dm-btn", className: "btn bgb lc-big", "aria-disabled": "true", onClick: function () { announce(Looscid.lcHintReason("unavailable: " + dmWhy)); } }, "Direct message", lh('span', { className: "lc-muted", "aria-hidden": "true" }, " (unavailable)")),
            lh('button', { type: "button", className: "btn " + (following ? "bgb" : "bp") + " lc-big", id: "pf-follow-btn", onClick: follow }, following ? "Unfollow" : "Follow")),
      moreMenu,
      listsOpen && !self ? lh(ProfileLists, { user: user, navigate: navigate, onClose: function () { setListsOpen(false); backToMore(); } }) : null,
      user.isOriginals ? lh('p', { className: "lc-muted" }, "Founding account") : null,
      // Build 150, part 16: no "Dreams (N) • Joined" line here any more. The Dreams tab already says how many, and the
      // About tab has Date joined, so VoiceOver no longer reads both twice.
      note && !noteEdit ? lh('div', { className: "lc-prof-note" }, lh('span', { className: "lc-prof-note-l" }, "Note"), " ", lh('span', { className: "lc-prof-note-t" }, note)) : null,
      noteEdit && lh('form', { className: "lc-prof-noteform", onSubmit: function (e) { e.preventDefault(); Looscid.lcSetNote(user.handle, noteText); setNoteEdit(false); announce(noteText.trim() ? "Note saved." : "Note removed."); setTimeout(function () { const b = document.getElementById("pf-more-btn"); if (b) b.focus(); }, 30); },
          onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); setNoteEdit(false); setTimeout(function () { const b = document.getElementById("pf-more-btn"); if (b) b.focus(); }, 30); } } },
        lh('label', { htmlFor: "pf-note" }, "Note for " + user.name + ", only you can see it"),
        lh('textarea', { id: "pf-note", ref: noteRef, className: "inp", rows: 3, maxLength: lcMax("note"), value: noteText, onChange: function (e) { setNoteText(e.target.value); } }),
        lh('div', { className: "lc-q-btns" }, lh('button', { type: "submit", className: "btn bp lc-big" }, "Save"),
          lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { setNoteEdit(false); setTimeout(function () { const b = document.getElementById("pf-more-btn"); if (b) b.focus(); }, 30); } }, "Cancel"))),
      // Feditext's fields: a bordered table of rows, the label on the left third, the value (its links live) on the right;
      // a verified value gets a green row and a checkmark, read as "Verified" and the date when there is one.
      // Nov 1 2026: the Links row (see fields above). One link: just that address. Several: the first and how many more.
      pfLinks.length ? lh('button', { type: "button", id: "pf-links-row", className: "lc-prof-linksrow", "aria-label": "Links: " + linksRowText,
          onClick: function () { linksFrom.current = "pf-links-row"; setLinksOpen(true); } },
        lh(Looscid.LcI27Glyph || "span", { g: "link", size: 15 }),
        lh('span', { className: "lc-prof-linksrow-t", "aria-hidden": "true" }, lh('span', { className: "lc-prof-linksrow-u" }, linksRowFirst), pfLinks.length > 1 ? " and " + (pfLinks.length - 1) + " more" : null)) : null,
      // Nov 8 2026 (Carter approved in Dreamor Council): the website shows a preview card, its title and description.
      (function () { const w = pfLinks.find(function (l) { return l.name === "Website"; }); return w ? lh(LcSitePreview, { key: w.url, url: w.url }) : null; })(),
      fields.length ? lh('ul', { className: "lc-prof-fields lc-rows", role: "list" }, fields.map(function (f, i) {
        const vAt = f.verifiedAt ? lcJoinedText(f.verifiedAt).replace(/ at .*$/, "") : "";
        return lh('li', { key: i, className: "lc-prof-field" + (f.verified || f.verifiedAt ? " lc-verified" : "") },
          lh('span', { className: "lc-dt" }, f.name, lh('span', { className: "sr-only" }, ":")), " ",
          lh('span', { className: "lc-dd" },
            f.verified || f.verifiedAt ? lh('span', { className: "lc-prof-check", "aria-hidden": "true" }, "\u2713 ") : null,
            lh('span', { className: "lc-prof-fv" }, lcFieldValue(f.value, "f" + i, navigate)),
            f.verified || f.verifiedAt ? lh('span', { className: "sr-only" }, " Verified" + (vAt ? " " + vAt : "")) : null));
      })) : null,
      // Feditext's bio: rich text, its paragraphs and line breaks kept, links, mentions and hashtags as real links.
      user.bio ? lh('div', { className: "lc-prof-bio" }, lcBioParas(user.bio, navigate)) : (isMe ? lh('p', { className: "lc-prof-bio lc-muted" }, "No bio yet.") : null),
      lh('div', { className: "lc-prof-counts" },
        lh('button', { type: "button", id: "pf-count-following", className: "btn bgb lc-big", onClick: function () { setPeople("following"); } }, nFollowing.toLocaleString("en-US") + " Following"),
        lh('button', { type: "button", id: "pf-count-followers", className: "btn bgb lc-big", onClick: function () { setPeople("followers"); } }, nFollowers.toLocaleString("en-US") + " " + (nFollowers === 1 ? "Follower" : "Followers")))),
    lh('div', { className: "ftabs lc-prof-tabs", role: "tablist", "aria-label": "Profile sections", onKeyDown: onTabKey },
      // Build 149 (2three1y: iOS already says "tab, 1 of 4"): no position in the names, ever. Each tab's name is its
      // visible text, with how many it holds in parentheses, like "Dreams (106)". Round 7.12: the position is
      // aria-setsize/aria-posinset, counted from the tabs this profile shows.
      TABS.map(function (t, i) { const on = cur === t[0]; const n = tabCount(t[0]);
        return lh('button', { key: t[0], id: "pf-tab-" + t[0], type: "button", role: "tab", className: "ftab" + (on ? " on" : ""), "aria-selected": on ? "true" : "false", "aria-setsize": TABS.length, "aria-posinset": i + 1, tabIndex: on ? 0 : -1, "aria-controls": "pf-panel", onClick: function () { if (t[0] === "circles" && cur !== "circles") Looscid.LC_CIRCLES_FOCUS = true; setTab(t[0]); } }, n == null ? t[1] : t[1] + " (" + n.toLocaleString("en-US") + ")"); })),
    lh('div', { id: "pf-panel", role: "tabpanel", "aria-labelledby": "pf-tab-" + cur }, panel()));
}
/* Build 152 (2three1y via Tomo, Oct 13 4:02 and 4:04 PM PT): a profile's Circles tab. Two filters, Member and Owner, are
   real tabs with a selected state; each says its count in words ("Owner, 9 circles") while the visible "(9)" is hidden
   from screen readers. Switching filters only changes the list: nothing is announced and focus stays on the filter.
   Opening the Circles tab puts focus on its heading. No decorative emoji. */
function LcProfileCircles({ circ, isMe, name, navigate, uid, f0 }) {
  const [f, setF] = useState(f0 === "member" || f0 === "owner" ? f0 : circ.member.length || !circ.owner.length ? "member" : "owner");
  const headRef = React.useRef(null);
  useEffect(function () { if (!Looscid.LC_CIRCLES_FOCUS) return; Looscid.LC_CIRCLES_FOCUS = false;
    const t = setTimeout(function () { if (headRef.current) headRef.current.focus(); }, 40); return function () { clearTimeout(t); }; }, []);
  const words = function (n) { return n.toLocaleString("en-US") + (n === 1 ? " circle" : " circles"); };
  const ids = ["member", "owner"], label = { member: "Member", owner: "Owner" };
  const onKey = function (e) { let n = null; const i = ids.indexOf(f);
    if (e.key === "ArrowRight") n = (i + 1) % 2; else if (e.key === "ArrowLeft") n = (i + 1) % 2; else if (e.key === "Home") n = 0; else if (e.key === "End") n = 1;
    if (n === null) return; e.preventDefault(); setF(ids[n]); setTimeout(function () { const b = document.getElementById("pf-circ-f-" + ids[n]); if (b) b.focus(); }, 0); };
  const list = circ[f] || [];
  const row = function (g, i) {
    const known = g.id != null && GROUPS.some(function (x) { return x.id === g.id; });
    const role = f === "owner" ? "Owner" : "Member";
    const hText = Looscid.lcCircleHandle(g) + (g.highlight ? ", highlighted" : "") + (isMe ? (g.shown ? ", shown on your profile" : ", only you") : "");
    const inner = [lh('span', { key: "t", className: "lc-person-t" }, lh('span', { className: "lc-person-n" }, g.name),
      lh('span', { className: "lc-person-h" }, hText))];
    return lh('li', { key: (g.id != null ? g.id : "c") + "-" + i }, known
      ? lh('button', { type: "button", className: "lc-person lc-circ-row", id: "pf-circ-" + g.id, "aria-label": Looscid.lcJoinName(g.name, hText), onClick: function () { navigate("groups", { circle: g.id, back: { uid: uid, tab: "circles", f: f } }); } }, inner)
      : lh('p', { className: "lc-person lc-circ-row" }, inner));
  };
  const emptyText = f === "owner" ? (isMe ? "You don't own any Circles yet. Make one in Circles with Create Circle." : name + " doesn't own any Circles they show.")
    : (isMe ? "You're not a member of any Circles yet. Find one in Discover, Circles." : name + " isn't a member of any Circles they show.");
  return lh('section', { className: "lc-prof-circles", "aria-labelledby": "pf-circ-h" },
    lh('h2', { id: "pf-circ-h", className: "lc-sub-h", tabIndex: -1, ref: headRef }, isMe ? "Your Circles" : name + "'s Circles"),
    lh('div', { className: "ftabs lc-circ-filters", role: "tablist", "aria-label": "Circle filters", onKeyDown: onKey },
      ids.map(function (id, i) { const on = f === id, n = (circ[id] || []).length;
        return lh('button', { key: id, id: "pf-circ-f-" + id, type: "button", role: "tab", className: "ftab" + (on ? " on" : ""), "aria-selected": on ? "true" : "false", "aria-setsize": ids.length, "aria-posinset": i + 1, tabIndex: on ? 0 : -1,
          "aria-controls": "pf-circ-list", "aria-label": label[id] + " (" + n.toLocaleString("en-US") + ")", onClick: function () { setF(id); } }, label[id], lh('span', { "aria-hidden": "true" }, " (" + n.toLocaleString("en-US") + ")")); })), // Round 7.20 (#150): "Member (3)", one count, no repeated word
    lh('div', { id: "pf-circ-list", role: "tabpanel", "aria-labelledby": "pf-circ-f-" + f },
      list.length ? lh('ul', { className: "lc-people", role: "list" }, list.map(row)) : lh('p', { className: "lc-muted", style: { padding: "12px 16px" } }, emptyText)));
}
function ProfilePage({navigate, authUser, cherryCtx, onUpdateProfile}) {
  return lh(ProfileView, { user: authUser || ME, isMe: true, navigate: navigate, cherryCtx: cherryCtx, onUpdateProfile: onUpdateProfile, authUser: authUser });
}
/* === Links sheet (Nov 1 2026, Carter: declutter the Dreamor options, links like YouTube's channel "Links") ===========
   A proper dialog: heading "Links" (focus lands on it), each link as a row (a tile with the site's first letter, the
   site's name, and the address under it; it opens in a new tab), then Share profile, QR code, Copy link and Copy username.
   Escape or Close closes it and focus goes back to the button that opened it. Nothing is fetched from the linked sites. */
/* Nov 8 2026 (Carter approved in Dreamor Council: "Website preview on profile"): a profile's website as a preview card.
   It's one normal link, with the page's own title, its description and the address as text, so a screen reader reads it
   as a link with words. No picture (so nothing to describe, and no other site gets your visit). Rem reads the page for us
   (Looscid.lcNet.preview, js/net.js). While it loads, or if there's no preview, it's a plain link to the website.
   Nov 8 2026, 7:34 PM (Carter: "Can we copy [that] style?"): it looks like a chat app's link card now. A colored bar on the
   left, the site's name small on top, the title bold like a link, up to 3 lines of description, then the address. Still one
   link with no label, read in the order it shows: site name, title, description, address, with a short pause between. The
   site name only shows when the page names itself and it isn't just the address again. */
function LcSitePreview({ url }) {
  const [p, setP] = useState(null);
  useEffect(function () { let live = true; setP(null);
    if (Looscid.lcNet && Looscid.lcNet.preview) Looscid.lcNet.preview(url).then(function (r) { if (live) setP(r); });
    return function () { live = false; }; }, [url]);
  const host = lcLinkHost(url);
  if (!p) return lh('p', { className: "lc-site-prev-plain" }, "Website: ", lh('a', { className: "lc-link", href: url, target: "_blank", rel: "noopener noreferrer me" }, lcLinkShow(url)));
  const site = p.site && p.site.toLowerCase() !== host.toLowerCase() ? p.site : "";
  const pause = function (k) { return lh('span', { key: k, className: "sr-only" }, ". "); }; // a pause between the parts for screen readers
  const parts = [];
  if (site) parts.push(lh('span', { key: "s", className: "lc-site-prev-s" }, site), pause("ps"));
  parts.push(lh('span', { key: "t", className: "lc-site-prev-t" }, p.title), pause("pt"));
  if (p.description) parts.push(lh('span', { key: "d", className: "lc-site-prev-d" }, p.description), pause("pd"));
  parts.push(lh('span', { key: "u", className: "lc-site-prev-u" }, host));
  return lh('a', { className: "lc-site-prev", href: url, target: "_blank", rel: "noopener noreferrer me" }, parts);
}
function lcLinkHost(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return String(u || ""); } }
function lcLinkShow(u) { return String(u || "").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""); }
/* Nov 1 2026 (Carter, 8:47 AM: "In link Options we should have settings and edit"): Link settings. Your website and
   social links can be put in your own order, one of them picked to show first (it's the one named in "Links, ..., and
   N more"), and each one shown or hidden on your profile. Saved in your local profile next to the links themselves, as
   linkPrefs: { order: [address], first: address, hidden: [address] }. No linkPrefs (or an address it doesn't know)
   means the usual order and everything shown, exactly as before. Nothing is sent anywhere. */
function lcOwnLinkUrl(u) { u = String(u || "").trim(); return u && !/^https?:/i.test(u) ? "https://" + u : u; }
function lcLinkPrefs(p) { const v = p && p.linkPrefs; return { order: v && Array.isArray(v.order) ? v.order.map(String) : [], hidden: v && Array.isArray(v.hidden) ? v.hidden.map(String) : [], first: v && typeof v.first === "string" ? v.first : "", who: v && (v.who === "following" || v.who === "me") ? v.who : "everyone" }; }
// Every one of your links, in your order: { url, name, site (true for Website), hidden }.
function lcOwnLinksAll(p) {
  const out = [], seen = {};
  const add = function (name, url, site) { if (!url || seen[url]) return; seen[url] = 1; out.push({ url: url, name: String(name || "").trim() || lcLinkHost(url), site: !!site }); };
  if (p && p.website && String(p.website).trim()) add("Website", lcOwnLinkUrl(p.website), true);
  ((p && p.links) || []).forEach(function (l) { if (l && l.url) add(l.name, String(l.url).trim()); });
  const pr = lcLinkPrefs(p), rank = function (l, i) { const k = pr.order.indexOf(l.url); return k < 0 ? 1e6 + i : k; };
  const ranked = out.map(function (l, i) { return { l: l, r: rank(l, i) }; }).sort(function (a, b) { return a.r - b.r; }).map(function (x) { return x.l; });
  ranked.forEach(function (l) { l.hidden = pr.hidden.indexOf(l.url) >= 0; });
  return ranked;
}
// The links your profile shows: hidden ones left out, the one you picked to show first moved to the top.
function lcOwnLinksShown(p) {
  const shown = lcOwnLinksAll(p).filter(function (l) { return !l.hidden; }), pr = lcLinkPrefs(p);
  const i = pr.first ? shown.findIndex(function (l) { return l.url === pr.first; }) : -1;
  if (i > 0) shown.unshift(shown.splice(i, 1)[0]);
  return shown;
}
function LcLinkSettings({ profile, onSave, onBack, onEdit, focus }) {
  const all = lcOwnLinksAll(profile), shown = lcOwnLinksShown(profile), pr = lcLinkPrefs(profile);
  const firstUrl = shown.length && shown.some(function (l) { return l.url === pr.first; }) ? pr.first : "";
  const topLink = all.filter(function (l) { return !l.hidden; })[0] || null;
  const hRef = useRef(null);
  useEffect(function () { const p = focus === "privacy" ? document.getElementById("ls-privacy-h") : null;
    if (p) { if (p.scrollIntoView) p.scrollIntoView({ block: "start" }); p.focus(); return; }
    const h = hRef.current || document.querySelector(".lc-ls h1"); if (h) h.focus(); }, []);
  const keep = function (id) { setTimeout(function () { const el = document.getElementById(id); if (el) el.focus(); }, 0); };
  const savePrefs = function (next) { onSave({ linkPrefs: { order: next.order, first: next.first || "", hidden: next.hidden, who: next.who } }); };
  const base = function () { return { order: all.map(function (l) { return l.url; }), first: pr.first, hidden: all.filter(function (l) { return l.hidden; }).map(function (l) { return l.url; }), who: pr.who }; };
  const WHO = [["everyone", "Everyone"], ["following", "People I follow"], ["me", "Only me"]];
  const pickWho = function (w, l) { const b = base(); b.who = w; savePrefs(b); announce("Who can see your links: " + l + "."); };
  const move = function (l, i, d) {
    const j = i + d;
    if (j < 0 || j >= all.length) { announce(d < 0 ? l.name + " is already first." : l.name + " is already last."); return; }
    const b = base(), t = b.order[i]; b.order[i] = b.order[j]; b.order[j] = t; savePrefs(b);
    keep("ls-" + (d < 0 ? "up-" : "down-") + j); announce(l.name + ", moved to (" + (j + 1) + " of " + all.length + ").");
  };
  const toggle = function (l, i) {
    const b = base(), on = !l.hidden;
    b.hidden = on ? b.hidden.concat([l.url]) : b.hidden.filter(function (u) { return u !== l.url; });
    if (on && b.first === l.url) b.first = "";
    savePrefs(b); keep("ls-sw-" + i);
    announce(on ? l.name + " hidden from your profile." : l.name + " shown on your profile.");
  };
  const pickFirst = function (url, name) { const b = base(); b.first = url; savePrefs(b); announce(url ? name + " is shown first." : "Your top link is shown first."); };
  const rowCls = function (i, n) { return "lc-i27-li lc-ls-li" + (i === 0 ? " lc-g-first" : "") + (i === n - 1 ? " lc-g-last" : ""); };
  const sub = function (l) { return lh('span', { className: "lc-i27-sub lc-ls-url" }, lcLinkShow(l.url)); };
  const editRow = lh('ul', { className: "mlist lc-i27-list", role: "list", "aria-label": "Edit" }, Looscid.lcI27Cards([[
    { id: "ls-edit", g: "link", c: "#007aff", label: "Edit links", sub: "Add, change or remove links in Edit profile", onClick: onEdit }]]));
  return lh('div', { className: "pg lc-ios-page lc-i27 lc-ls", role: "region", "aria-labelledby": "ls-h1",
      onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); onBack(); } } },
    lh('div', { className: "hdr lc-i27-hdr" },
      lh('div', { className: "hdr-row lc-i27-hrow" },
        lh('button', { type: "button", id: "ls-back", className: "bi lc-i27-back", onClick: onBack, "aria-label": "Back to Links" }, lh(Looscid.LcI27Glyph, { g: "back", size: 20 })),
        lh('h1', { id: "ls-h1", className: "hdr-title lc-i27-title", tabIndex: -1, ref: hRef }, "Link settings"),
        lh('span', { className: "lc-i27-hspace", "aria-hidden": "true" }))),
    lh('p', { className: "lc-i27-foot lc-ls-intro" }, "The order of your links, which one is shown first, and which ones show on your profile. Saved on this device with your profile."),
    all.length ? lh(React.Fragment, null,
      lh('h2', { className: "lc-ls-h2", id: "ls-order-h" }, "Order"),
      lh('ul', { className: "mlist lc-i27-list", role: "list", "aria-labelledby": "ls-order-h" }, all.map(function (l, i) {
        return lh('li', { key: l.url, className: rowCls(i, all.length) },
          lh('div', { className: "lc-ls-row" },
            lh('p', { className: "lc-i27-txt lc-ls-txt", id: "ls-name-" + i },
              lh('span', { className: "lc-i27-lbl" }, l.name, l.hidden ? lh('span', { className: "lc-ls-tag" }, "Hidden") : null,
                l.url === firstUrl ? lh('span', { className: "lc-ls-tag" }, "Shown first") : null),
              sub(l)),
            lh('div', { className: "lc-ls-moves" },
              lh('button', { type: "button", id: "ls-up-" + i, className: "lc-ls-btn", "aria-disabled": i === 0 ? "true" : undefined, "aria-label": "Move up, " + l.name, onClick: function () { move(l, i, -1); } }, "Move up"),
              lh('button', { type: "button", id: "ls-down-" + i, className: "lc-ls-btn", "aria-disabled": i === all.length - 1 ? "true" : undefined, "aria-label": "Move down, " + l.name, onClick: function () { move(l, i, 1); } }, "Move down"))));
      })),
      lh('p', { className: "lc-i27-foot" }, "Your profile and its Links sheet list them in this order."),
      lh('fieldset', { className: "lc-ls-fs" },
        lh('legend', { className: "lc-ls-h2", id: "ls-first-h" }, "Show first"),
        lh('ul', { className: "mlist lc-i27-list", role: "list" }, [{ url: "", name: "Your top link", top: true }].concat(shown).map(function (l, i, arr) {
          const on = l.url === firstUrl;
          return lh('li', { key: l.url || "top", className: rowCls(i, arr.length) },
            lh('label', { className: "lc-i27-row lc-ls-radio", htmlFor: "ls-first-" + i },
              lh('input', { type: "radio", name: "ls-first", id: "ls-first-" + i, checked: on, "aria-label": Looscid.lcJoinName(l.name, l.top ? (topLink ? lcLinkShow(topLink.url) + ", the first one in your order" : "None shown") : lcLinkShow(l.url)), onChange: function () { pickFirst(l.url, l.name); } }),
              lh('span', { className: "lc-i27-txt" }, lh('span', { className: "lc-i27-lbl" }, l.name),
                l.top ? lh('span', { className: "lc-i27-sub" }, topLink ? lcLinkShow(topLink.url) + ", the first one in your order" : "None shown") : sub(l))));
        }))),
      lh('p', { className: "lc-i27-foot" }, "The link shown first is the one named in your More menu: \u201cLinks, " + (shown.length ? lcLinkShow(shown[0].url) : "\u2026") + (shown.length > 1 ? ", and " + (shown.length - 1) + " more" : "") + "\u201d."),
      lh('h2', { className: "lc-ls-h2", id: "ls-show-h" }, "Show on profile"),
      lh('ul', { className: "mlist lc-i27-list", role: "list", "aria-labelledby": "ls-show-h" }, all.map(function (l, i) {
        return lh('li', { key: l.url, className: rowCls(i, all.length) },
          lh('button', { type: "button", role: "switch", id: "ls-sw-" + i, className: "lc-i27-row lc-ls-sw", "aria-checked": l.hidden ? "false" : "true", onClick: function () { toggle(l, i); } },
            lh('span', { className: "lc-i27-txt" }, lh('span', { className: "lc-i27-lbl" }, l.name), sub(l)),
            lh('span', { className: "lc-knob", "aria-hidden": "true" })));
      })),
      lh('p', { className: "lc-i27-foot" }, "Hidden links stay saved. They just don't show on your profile or in its Links sheet.")) :
      lh('p', { className: "lc-i27-foot" }, "You haven't added any links yet. Add them in Edit links."),
    // Nov 1 2026 (Carter, 8:50 AM: "Also the privacy settings"): who can see your links. Everyone is the usual. Today your
    // links are saved only on this device (never sent to Nostr relays or a server), so the note says so plainly; View as
    // others see it follows this setting, and so will shared profiles. Show on profile above still hides single links.
    lh('h2', { className: "lc-ls-h2", id: "ls-privacy-h", tabIndex: -1 }, "Privacy"),
    lh('fieldset', { className: "lc-ls-fs" },
      lh('legend', { className: "lc-ls-legend" }, "Who can see my links"),
      lh('ul', { className: "mlist lc-i27-list", role: "list" }, WHO.map(function (w, i) {
        return lh('li', { key: w[0], className: rowCls(i, WHO.length) },
          lh('label', { className: "lc-i27-row lc-ls-radio", htmlFor: "ls-who-" + w[0] },
            lh('input', { type: "radio", name: "ls-who", id: "ls-who-" + w[0], checked: pr.who === w[0], onChange: function () { pickWho(w[0], w[1]); } }),
            lh('span', { className: "lc-i27-txt" }, lh('span', { className: "lc-i27-lbl" }, w[1]))));
      }))),
    lh('p', { className: "lc-i27-foot", id: "ls-privacy-note" }, "Right now your links are saved only on this device. Looscid doesn't send them to Nostr relays or anywhere else, so nobody else can see them yet. View as others see it follows this setting. Only me hides them there; People I follow hides them from anyone you don't follow."),
    editRow);
}
const LC_LINK_TILE = { "github.com": "#24292f", "x.com": "#000", "twitter.com": "#000", "youtube.com": "#ff0033", "tiktok.com": "#111", "discord.gg": "#5865f2", "discord.com": "#5865f2", "bsky.app": "#0a7aff", "njump.me": "#8e44ad", "mastodon.social": "#6364ff", "twitch.tv": "#9146ff", "instagram.com": "#c13584" };
function lcLoadQr() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  return new Promise(function (ok, no) { const s = document.createElement("script"); s.src = "js/vendor/qrcode-generator-1.4.4.js"; s.onload = function () { window.qrcode ? ok(window.qrcode) : no(new Error("no qrcode")); }; s.onerror = no; document.head.appendChild(s); });
}
function LcQr({ text }) {
  const [qr, setQr] = useState(null); const [err, setErr] = useState(false);
  useEffect(function () { let live = true; lcLoadQr().then(function (q) { if (!live) return; const c = q(0, "M"); c.addData(text); c.make(); setQr(c); }).catch(function () { if (live) setErr(true); }); return function () { live = false; }; }, [text]);
  if (err) return lh('p', { className: "lid-help" }, "The QR code didn't load. Use Copy link instead.");
  if (!qr) return lh('p', { className: "lid-help" }, "Making the QR code\u2026");
  const n = qr.getModuleCount(), q = 4, d = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d.push("M" + (c + q) + " " + (r + q) + "h1v1h-1z");
  return lh('figure', { className: "lc-qr" },
    lh('svg', { viewBox: "0 0 " + (n + 2 * q) + " " + (n + 2 * q), width: 200, height: 200, role: "img", "aria-label": "QR code for " + lcLinkShow(text), shapeRendering: "crispEdges" },
      lh('rect', { width: n + 2 * q, height: n + 2 * q, fill: "#fff" }), lh('path', { d: d.join(""), fill: "#000" })),
    lh('figcaption', { className: "lid-help" }, "Scanning it opens " + lcLinkShow(text) + "."));
}
function LcLinksSheet({ who, links, profLink, handle, onShare, onClose, own }) {
  const boxRef = useRef(null), hRef = useRef(null), ovRef = useRef(null);
  const [showQr, setShowQr] = useState(false);
  if (Looscid.useInertBehind) Looscid.useInertBehind(ovRef);
  useEffect(function () { if (hRef.current) hRef.current.focus(); }, []);
  const onKey = function (e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    if (Looscid.lcTrapTab) Looscid.lcTrapTab(e, boxRef.current);
  };
  return lh('div', { className: "lc-q-ov lc-links-ov", ref: ovRef, onClick: function (e) { if (e.target === e.currentTarget) onClose(); } },
    lh('div', { className: "lc-links-sheet lc-i27", role: "dialog", "aria-modal": "true", "aria-labelledby": "pf-links-h", ref: boxRef, onKeyDown: onKey },
      lh('div', { className: "lc-links-top" },
        lh('h2', { id: "pf-links-h", className: "lc-links-h", tabIndex: -1, ref: hRef }, "Links"),
        lh('button', { type: "button", className: "lc-i27-back lc-links-x", onClick: onClose, "aria-label": "Close" }, lh(Looscid.LcI27Glyph, { g: "x", size: 18 }))),
      links.length ? lh('ul', { className: "mlist lc-i27-list lc-links-list", role: "list", "aria-label": "Links (" + links.length + ")" }, links.map(function (l, i) {
        const host = lcLinkHost(l.url), tile = LC_LINK_TILE[host] || "#636366";
        return lh('li', { key: l.url, className: "mli lc-i27-li" + (i === 0 ? " lc-g-first" : "") + (i === links.length - 1 ? " lc-g-last" : "") },
          lh('a', { className: "lc-i27-row lc-link-row", href: l.url, target: "_blank", rel: "noopener noreferrer me", },
            lh('span', { className: "lc-i27-ic lc-link-tile", style: { background: tile }, "aria-hidden": "true" }, (host.charAt(0) || "?").toUpperCase()),
            lh('span', { className: "lc-i27-txt" }, lh('span', { className: "lc-i27-lbl" }, l.name), " ", lh('span', { className: "lc-i27-sub lc-link-url" }, lcLinkShow(l.url))), // Nov 9 2026: its name is these words (no aria-label on links)
            lh(Looscid.LcI27Glyph, { g: "out", size: 14, cls: "lc-i27-chev" })));
      })) : lh('p', { className: "lc-i27-foot" }, own ? "You haven't added any links yet." : who + " hasn't added any links yet."),
      // Nov 1 2026 (Carter): on your own profile, Edit links (Edit profile, at Social links) and Link settings.
      own ? lh('ul', { className: "mlist lc-i27-list", role: "list", "aria-label": "Your links" }, Looscid.lcI27Cards([[
        { id: "pf-links-edit", g: "link", c: "#007aff", label: "Edit links", onClick: own.onEdit },
        { id: "pf-links-settings", g: "sliders", c: "#8e8e93", label: "Link settings", sub: "Order, shown first, show or hide", onClick: own.onSettings },
        { id: "pf-links-privacy", g: "lock", c: "#007aff", label: "Privacy", value: own.who, onClick: own.onPrivacy }]])) : null,
      lh('ul', { className: "mlist lc-i27-list", role: "list", "aria-label": "Share" }, Looscid.lcI27Cards([[
        { id: "pf-links-share", g: "share", c: "#007aff", label: "Share profile", noChev: true, onClick: function () { onShare(); } },
        { id: "pf-links-qr", g: "qr", c: "#8e8e93", label: showQr ? "Hide QR code" : "QR code", noChev: true, onClick: function () { setShowQr(!showQr); } },
        { id: "pf-links-copy", g: "link", c: "#34c759", label: "Copy link", sub: lcLinkShow(profLink), noChev: true, onClick: function () { lcCopy(profLink, "Profile link"); } },
        { id: "pf-links-user", g: "person", c: "#8e8e93", label: "Copy username", sub: "@" + handle, noChev: true, onClick: function () { lcCopy("@" + handle, "Username"); } }]])),
      showQr ? lh(LcQr, { text: profLink }) : null));
}
function DreamorProfilePage({user, navigate, cherryCtx}) {
  return lh(ProfileView, { key: user.id, user: user, isMe: user.id === ME.id, navigate: navigate, cherryCtx: cherryCtx, dpRoute: true });
}
/* --- SETTINGS ---------------------------- */
/* --- ACCOUNT SETTINGS ---------------------------------------------------- */
function AccountSettings({navigate, authUser, onSignOut, onRenameProfile, onUpdateProfile, initialTab, fromSettings, fromPrivSec, fromRem, initialFocus}) {
  // Nov 8 2026 (Carter: "Rem should get it's own settings section"): LooscidID's old Rem page (tab "server") is the Rem
  // screen in Settings now; anything that still opens it lands there.
  if (initialTab === "server") return React.createElement(LcGoRem, { navigate: navigate });
  // Nov 8 2026 (Carter, 8:55 PM: "Like all ideas", the LooscidID cleanup): Backup file is part of Download and back up now,
  // and Devices is hidden until it's real (it opens Privacy & Security).
  if (initialTab === "backup") return React.createElement(LcGoRem, { navigate: navigate, to: "settings_backup", focus: "bk-save-h" });
  if (initialTab === "data") return React.createElement(LcGoRem, { navigate: navigate, to: "settings_backup", focus: "bk-store-h" });
  if (initialTab === "devices") return React.createElement(LcGoRem, { navigate: navigate, to: "settings_privacy" });
  // Settings > Account IS LooscidID management (2three1y, Oct 8 2026), laid out like the
  // Google Account page. Alerts live only in Settings > Alerts, never here.
  const securityExtra = React.createElement(React.Fragment, null
    , React.createElement('h2', { className: "lid-label", id: "lid-local-h",}, "Local profile")
    // Nov 9 2026 (Carter approved item 6): Reset local profile did the same thing as Logout, at the bottom of Settings. It's
    // one real link to Logout now (Logout still asks first). Erasing everything is Delete local data, in LooscidID's data.
    , React.createElement('p', { className: "lid-help",}, "Your key is saved only on this device. Your public Dreams, likes and follows are on Rem. ",
        lh('a', { className: "lc-link", id: "lid-local-logout", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings") : "#"),
          onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); Looscid.LC_SETTINGS_BACK = null; navigate("settings");
            let n = 0; const t = setInterval(function () { n++; const b = document.getElementById("set-row-logout"); if (b && b.offsetParent !== null) { clearInterval(t); b.focus(); } else if (n > 30) clearInterval(t); }, 80); } }, "Logout to start fresh"), ".")
  );
  return React.createElement(LooscidIDManager, { navigate: navigate, authUser: authUser, onUpdateProfile: onUpdateProfile || (()=>{}), initialTab: initialTab, fromSettings: fromSettings, fromPrivSec: fromPrivSec, fromRem: fromRem, initialFocus: initialFocus,
    title: "LooscidID", onBack: ()=>{ const r = Looscid.LC_LID_RETURN; Looscid.LC_LID_RETURN = null; if (r) { Looscid.LC_PM_OPEN = r; navigate("alerts"); return; } navigate("settings"); }, securityExtra: securityExtra,});
}
// Round 6: one audience radio set (fieldset + legend, native radios) with the Custom picker.
function LcAudience({ id, legend, value, onChange, customKey, options, note }) {
  const [, tick] = useState(0);
  const [h, setH] = useState("");
  useEffect(function () { const f = function () { tick(function (x) { return x + 1; }); }; window.addEventListener("looscid:aud", f); return function () { window.removeEventListener("looscid:aud", f); }; }, []);
  const opts = options || LC_AUD;
  const list = lcAudCustom(customKey);
  const add = function () {
    const v = lcHandle(h); if (!v) { announce("Type a handle first."); return; }
    if (list.indexOf(v) >= 0) { announce("@" + v + " is already on the list."); return; }
    lcAudCustomSet(customKey, list.concat([v])); setH(""); announce("Added @" + v + ".");
  };
  return lh('fieldset', { className: "lc-fs lc-aud", id: id },
    lh('legend', { className: "lc-fs-l" }, legend),
    lh('div', { className: "lc-radios lc-radios-col" }, opts.map(function (o) {
      const on = (value || "everyone") === o[0];
      return lh('label', { key: o[0], className: "lc-radio" + (on ? " on" : "") },
        lh('input', { type: "radio", name: id + "-r", value: o[0], checked: on, onChange: function () { onChange(o[0]); announce(legend + ": " + o[1] + "."); } }), lh('span', null, o[1]));
    })),
    value === "custom" ? lh('div', { className: "lc-aud-custom" },
      lh('label', { htmlFor: id + "-h", className: "lc-fs-l", style: { display: "block" } }, "Add a Dreamor by handle"),
      lh('div', { className: "lc-inrow" },
        lh('input', { id: id + "-h", type: "text", className: "lc-text", value: h, placeholder: "@handle", autoCapitalize: "off", autoCorrect: "off", spellCheck: false,
          onChange: function (e) { setH(e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); add(); } } }),
        lh('button', { type: "button", className: "btn bp lc-btn", id: id + "-add", onClick: add }, "Add")),
      list.length ? lh('ul', { className: "lc-aud-list", "aria-label": "Chosen Dreamors" }, list.map(function (x) {
        return lh('li', { key: x }, lh('span', null, "@" + x), lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { lcAudCustomSet(customKey, list.filter(function (y) { return y !== x; })); announce("Removed @" + x + "."); } }, "Remove @" + x));
      })) : lh('p', { className: "lc-desc" }, "No one chosen yet.")) : null,
    note ? lh('p', { className: "lc-desc" }, note) : null);
}
function lcCatSave(kind, st) {
  try { localStorage.setItem("looscid_" + kind + "_cat_order", JSON.stringify(st.order)); localStorage.setItem("looscid_" + kind + "_cat_hidden", JSON.stringify(st.hidden)); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:cats"));
}
function LcCatCustomize({ kind, defs, title }) {
  useCats();
  const st = lcCatState(kind, defs);
  const name = function (id) { return defs.find(function (d) { return d.id === id; }).label; };
  // Round 6 fixes: focus stays on the button you pressed (Move down stays on Move down) unless that end is reached; it went to
  // Move up every time.
  const move = function (id, to, dir) {
    const o = st.order.filter(function (x) { return x !== id; }); o.splice(Math.max(0, Math.min(o.length, to)), 0, id);
    lcCatSave(kind, { order: o, hidden: st.hidden });
    announce(name(id) + " moved to position " + (o.indexOf(id) + 1) + ".");
    const at = o.indexOf(id), want = dir === "down" ? (at === o.length - 1 ? "up" : "down") : (at === 0 ? "down" : "up");
    setTimeout(function () { const b = document.getElementById("cat-" + kind + "-" + id + "-" + want); if (b && b.getAttribute("aria-disabled") !== "true") b.focus(); else { const c = document.getElementById("cat-" + kind + "-" + id + "-show"); if (c) c.focus(); } }, 30);
  };
  const toggle = function (id) {
    const h = st.hidden.indexOf(id) >= 0 ? st.hidden.filter(function (x) { return x !== id; }) : st.hidden.concat([id]);
    lcCatSave(kind, { order: st.order, hidden: h }); announce(name(id) + (h.indexOf(id) >= 0 ? " hidden." : " shown."));
  };
  return lh('section', { className: "lc-grp lc-cats", "aria-labelledby": "cat-" + kind + "-h", id: "cat-" + kind },
    lh('h2', { id: "cat-" + kind + "-h", className: "lc-grp-h", tabIndex: -1 }, title || "Customize categories"),
    lh('p', { className: "lc-desc" }, "Change the order of the category tabs, or hide the ones you don't use."),
    lh('ol', { className: "lc-cat-ol" }, st.order.map(function (id, i) {
      const n = name(id), last = i === st.order.length - 1;
      return lh('li', { key: id, className: "lc-cat-li" },
        lh('h3', { className: "lc-cat-n" }, n),
        lh('div', { className: "lc-cat-acts" },
          // Build 152 fix: aria-disabled at the ends (focus stays, the reason is said), not native disabled.
          lh('button', { type: "button", id: "cat-" + kind + "-" + id + "-top", className: "btn bgb lc-btn", "aria-disabled": i === 0 ? "true" : undefined, onClick: function () { if (i === 0) { announce(n + " is already first."); return; } move(id, 0); } }, "Move " + n + " to top"),
          lh('button', { type: "button", id: "cat-" + kind + "-" + id + "-up", className: "btn bgb lc-btn", "aria-disabled": i === 0 ? "true" : undefined, onClick: function () { if (i === 0) { announce(n + " is already first."); return; } move(id, i - 1); } }, "Move " + n + " up"),
          lh('button', { type: "button", id: "cat-" + kind + "-" + id + "-down", className: "btn bgb lc-btn", "aria-disabled": last ? "true" : undefined, onClick: function () { if (last) { announce(n + " is already last."); return; } move(id, i + 1, "down"); } }, "Move " + n + " down"),
          id === "all" ? null : lh('label', { className: "lc-radio" + (st.hidden.indexOf(id) < 0 ? " on" : "") },
            lh('input', { type: "checkbox", id: "cat-" + kind + "-" + id + "-show", checked: st.hidden.indexOf(id) < 0, onChange: function () { toggle(id); } }), lh('span', null, "Show " + n))));
    })));
}
/* Nov 8 2026 (Carter, 8:45 PM: Chats goes into Privacy & Security): the Chats screen only had Who can message me, and that
   same setting (the same saved choice, whoMessage) was already in Privacy & Security, Permissions. So the Chats row is gone,
   and anything that still opens Chats (/Settings/Chats, Commandbar "open chats settings", the Inbox's Message settings
   buttons) opens Permissions in Privacy & Security, with focus on Who can message me (navigate does it: lcWhoMessagePrep
   in core.js). This stays only in case something renders it straight. */
function MessageSettings({ navigate }) {
  useEffect(function () { Looscid.LC_SETTINGS_BACK = null; navigate("settings_privacy"); if (Looscid.lcWhoMessagePrep) Looscid.lcWhoMessagePrep(); }, []);
  return null;
}
/* Nov 9 2026 (Carter, 9:36 PM: "alerts should also have their own settings and alert ear cons, but generalized ear cons can
   also be a part ... you should also be able to manage them from another screen too"): the alert sounds, in ONE component
   that shows in Alerts (as Alert sounds) and in Earcons (as Alerts). Alert sound is the Earcons switch that turns every alert
   sound on or off (ev_alert); each kind of alert also has its own Sound for switch (looscid_alert_prefs). Both screens save
   to the same settings, so a change on one shows on the other. */
function LcAlertSounds({ navigate, where }) {
  useA11yNow();
  const [P, setP] = useState(lcAlertPrefs());
  useEffect(function () { const f = function () { setP(lcAlertPrefs()); }; window.addEventListener("looscid:alerts", f); return function () { window.removeEventListener("looscid:alerts", f); }; }, []);
  const setT = function (type, set) { setP(lcAlertPrefsSet({ type: type, set: set })); };
  const evOn = Looscid.A11Y_NOW.ev_alert !== false;
  const other = where === "earcons"
    ? lh('a', { className: "lc-link", id: "als-other", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_notifications") : "#"), onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); Looscid.LC_SETTINGS_BACK = "settings_audio_alerts"; navigate("settings_notifications"); setTimeout(function () { const h = document.getElementById("al-sounds-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }, 450); } }, "See all of Alerts")
    : lh('a', { className: "lc-link", id: "als-other", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_audio_alerts") : "#"), onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_audio_alerts"); } }, "Change how alerts sound in Earcons");
  return lh(React.Fragment, null,
    lh('div', { className: "lc-evrow" }, lh(LcSetRow, { def: LC_SET_BY.ev_alert }),
      lh('button', { type: "button", className: "btn bgb lc-btn lc-prev", id: "als-prev-alert", onClick: function () { Earcon.play("alerts", { test: true }); } }, "Preview the alert sound")),
    LC_ALERT_TYPES.map(function (t) {
      const tp = P.types[t.id] || {};
      return lh('div', { key: t.id, className: "lc-evrow" },
        lh(A11ySwitch, { id: "al-" + t.id + "-sound", label: "Sound for " + t.l + (!tp.on ? ", turn on " + t.l + " alerts first" : !evOn ? ", Alert sound is off" : ""), on: !!tp.sound && !!tp.on, locked: !tp.on,
          onToggle: function () { setT(t.id, { sound: !tp.sound }); announce("Sound for " + t.l + " " + (!tp.sound ? "on" : "off") + "."); } }),
        t.earcon ? lh('button', { type: "button", className: "btn bgb lc-btn lc-prev", onClick: function () { Earcon.play(t.earcon, { test: true }); } }, "Preview the " + t.l + " sound") : null);
    }),
    lh('p', { className: "lc-ios-foot", id: "als-foot" }, "Alert sound turns every alert sound on or off. Each kind of alert has its own sound too. These are the same switches " + (where === "earcons" ? "as in Alerts" : "as in Earcons") + ", so a change here shows there too. ", other));
}
Looscid.LcAlertSounds = LcAlertSounds;
function NotificationsSettings({navigate}) {
  // Round 6: only alert types that really fire, each with on/off, sound and who can trigger it.
  // Stored in looscid_alert_prefs. Quiet hours are the real ones (Sounds and announcements obey them).
  // Nov 9 2026: the sounds are one Alert sounds section now (LcAlertSounds), and Inbox filters order has its own page.
  useA11yNow();
  const [P, setP] = useState(lcAlertPrefs());
  useEffect(function () { const f = function () { setP(lcAlertPrefs()); }; window.addEventListener("looscid:alerts", f); return function () { window.removeEventListener("looscid:alerts", f); }; }, []);
  const setT = function (type, set) { setP(lcAlertPrefsSet({ type: type, set: set })); };
  const unread = lcAlerts().filter(function (x) { return x.unread; }).length;
  return (
    React.createElement('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" }
      , React.createElement(BackHeader, { title: "Alerts", onBack: ()=>{ const b = Looscid.LC_SETTINGS_BACK; Looscid.LC_SETTINGS_BACK = null; navigate(b || "settings"); },})
      , lh('p', { className: "lc-desc", style: { padding: "0 16px" } }, "Which alerts you get, how they sound, and who can trigger them. Saved on this device.")
      , LC_ALERT_TYPES.map(function (t) {
          const tp = P.types[t.id];
          return lh('section', { key: t.id, className: "lc-grp", "aria-labelledby": "al-" + t.id + "-h", id: "al-" + t.id },
            lh('h2', { id: "al-" + t.id + "-h", className: "lc-grp-h", tabIndex: -1 }, t.l),
            lh(A11ySwitch, { id: "al-" + t.id + "-on", label: t.l + " alerts", on: !!tp.on, onToggle: function () { setT(t.id, { on: !tp.on }); announce(t.l + " alerts " + (!tp.on ? "on" : "off") + "."); } }),
            t.aud ? lh(LcAudience, { id: "al-" + t.id + "-who", legend: "Who can trigger " + t.l + " alerts", value: tp.who, customKey: "alert_" + t.id, onChange: function (v) { setT(t.id, { who: v }); } }) : null);
        })
      , lh('section', { className: "lc-grp", "aria-labelledby": "al-sounds-h", id: "al-sounds" },
          lh('h2', { id: "al-sounds-h", className: "lc-grp-h", tabIndex: -1 }, "Alert sounds"),
          lh(LcAlertSounds, { navigate: navigate, where: "alerts" }))
      , lh('section', { className: "lc-grp", "aria-labelledby": "al-more-h" },
          lh('h2', { id: "al-more-h", className: "lc-grp-h" }, "All alerts"),
          lh(A11ySwitch, { id: "al-group", label: "Group similar alerts", on: !!P.group, onToggle: function () { setP(lcAlertPrefsSet({ group: !P.group })); announce("Group similar alerts " + (!P.group ? "on" : "off") + "."); } }),
          lh('div', { className: "lc-row" }, lh('button', { type: "button", id: "al-markall", className: "btn bgb lc-big", onClick: function () { const n = lcAlertsMarkAll(); announce(n ? "All alerts marked as read." : "No alerts to mark."); setP(lcAlertPrefs()); } }, "Mark all as read" + (unread ? " (" + unread + ")" : "")))) // Round 7.20 (#150): count in parens
      , lh(LcSection, { sec: "quiet", intro: lcQuietNow() ? "Quiet hours are on right now." : null, noReset: true })
      // Nov 9 2026 (Carter approved item 15): the Inbox filters order was at the very bottom of a long screen. It's its own page.
      , lh('h2', { className: "lc-grp-h", id: "al-h-filters" }, "Inbox filters")
      , lh('ul', { className: "mlist lc-catlist lc-ios-list", role: "list", id: "al-rows" },
          lh('li', { className: "mli" }, lh('button', { type: "button", id: "al-rows-filters", className: "mitem lc-cat lc-ios-row", onClick: function () { navigate("settings_alert_filters"); } },
            lh('span', { className: "mitem-lbl" }, "Inbox filters order"), lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true" }))))
      , lh('p', { className: "lc-ios-foot" }, "The order of the filter tabs in Inbox, like All, Unread and Mentions, and which ones show.")
      , lh(LcResetLast, { scope: "alerts" })
    )
  );
}
// Nov 9 2026 (item 15): Inbox filters order, its own page in Alerts. The same list and saved order as before.
function AlertFiltersSettings({ navigate }) {
  return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: "Inbox filters order", onBack: function () { navigate("settings"); } }),
    lh(LcCatCustomize, { kind: "alert", defs: lcAlertCats(), title: "Inbox filters" }),
    lh(LcResetLast, { scope: "g:cats" }));
}
Looscid.AlertFiltersSettings = AlertFiltersSettings;
/* Build 152, B2 and B3: Settings, Privacy, Circles on my profile. Each of your Circles has Show on my profile (all off,
   so only you see them, until you turn one on) and Highlight on my profile, which puts a shown Circle first. Highlight
   is unavailable (aria-disabled, and pressing it says why) until the Circle is shown, and for a Circle you are a member
   of until its mods allow highlighting. Each change is said once. */
function LcCirclesPrivacy() {
  Looscid.useCirclesTick();
  const mine = Looscid.lcCirclesMarked(Looscid.lcMyCircles());
  const all = mine.owner.map(function (g) { return [g, "Owner"]; }).concat(mine.member.map(function (g) { return [g, "Member"]; }));
  const show = function (g, on) { Looscid.lcCircleSetShown(g, on); announce(Looscid.lcCircleHandle(g) + (on ? ": shown on your profile." : ": only you."), "state"); };
  const hl = function (g, on) {
    const h = Looscid.lcCircleHandle(g);
    if (!g.shown) { announce("Turn on Show on my profile for " + h + " first.", "state"); return; }
    if (!Looscid.lcCircleCanHighlight(g)) { announce("The mods of " + h + " haven't allowed members to highlight it.", "state"); return; }
    Looscid.lcCircleSetHl(g, on); announce(h + (on ? ": highlighted on your profile." : ": not highlighted."), "state");
  };
  return lh('div', { className: "lc-liked-priv" },
    lh('p', { className: "lc-intro" }, "Choose which of your Circles show on your profile's Circles tab. All of them are off, so only you can see them, until you turn one on."),
    lh('p', { className: "lc-intro" }, "Highlight puts a shown Circle first. You can always highlight Circles you run; a Circle you're a member of can be highlighted when its mods allow it."),
    all.length ? lh('fieldset', { className: "lc-fs" },
      lh('legend', null, "Circles on my profile"),
      all.map(function (x, i) {
        const g = x[0], k = String(g.id).replace(/[^A-Za-z0-9_-]/g, "") + "-" + i, can = g.shown && Looscid.lcCircleCanHighlight(g);
        return lh('div', { key: k, className: "lc-liked-priv-row" },
          lh('h3', { className: "lc-sub-h", id: "priv-circ-h-" + k }, g.name + ", " + Looscid.lcCircleHandle(g) + ", " + x[1]),
          lh('label', { className: "lc-radio", htmlFor: "priv-circ-show-" + k },
            lh('input', { type: "checkbox", id: "priv-circ-show-" + k, checked: !!g.shown, "aria-labelledby": "priv-circ-sl-" + k + " priv-circ-h-" + k, onChange: function (e) { show(g, e.target.checked); } }),
            lh('span', { id: "priv-circ-sl-" + k }, " Show on my profile")),
          lh('label', { className: "lc-radio" + (can ? "" : " lc-dim"), htmlFor: "priv-circ-hl-" + k },
            lh('input', { type: "checkbox", id: "priv-circ-hl-" + k, checked: !!g.highlight, "aria-disabled": can ? undefined : "true", "aria-labelledby": "priv-circ-hl-l-" + k + " priv-circ-h-" + k,
              onChange: function (e) { hl(g, e.target.checked); } }),
            lh('span', { id: "priv-circ-hl-l-" + k }, " Highlight on my profile")));
      })) : lh('p', { className: "lc-intro" }, "You're not in any Circles yet, so there is nothing to show."));
}
// Round 7.37 (#176, Carter Oct 26 2026: every section drills into its own page, like iOS): Privacy's sections are rows now,
// not an accordion. Each opens its own page with Back (focus comes back to its row). Search, Commandbar and Inbox still open
// a section straight away through looscid_priv_open and the looscid:privopen event, as before.
const LC_PRIV_SECS = [["perm", "Permissions", "who can see reply follow mention tag find me discoverability my profile"], ["pprofile", "What's on my profile", "circles on my profile followed threads profile what people see"],
  ["blocked", "Blocked and muted", "block mute words filters chats"], ["pcherry", "What Cherry can see", "cherry privacy media alt text remember suggestions my stuff"],
  ["pmedia", "Media and content", "save download screenshots blur photo details exif my stuff"],
  ["notint", "Not interested", "not interested hidden dreams see less show less feed for you"]]; // Nov 9 2026
Looscid.LC_PRIV_SECS = LC_PRIV_SECS;
function PrivacySettings({navigate, authUser, onUpdateProfile}) {
  useA11yNow(); useBlocked();
  const priv = !!(authUser && authUser.private);
  Looscid.LC_FORCED = priv ? { whoSee: "followers", whoFollow: "approve" } : {};
  const rd = function (k, d) { try { return sessionStorage.getItem(k) || d; } catch (e) { return d; } };
  // Nov 9 2026: the old Circles on my profile and Followed Threads pages open What's on my profile now.
  const oldSec = function (v) { return v === "pcircles" || v === "pthreads" ? "pprofile" : v; };
  const [open, setOpen0] = useState(function () { const v = rd("looscid_priv_open", ""); return v === "none" ? "" : oldSec(v); });
  const focusTo = useRef(null);
  const setOpen = function (v, back) { focusTo.current = back ? "priv-acc-" + back : (v ? "h1" : null); setOpen0(v); try { sessionStorage.setItem("looscid_priv_open", v || "none"); } catch (e) {} };
  useEffect(function () {
    const f = function (e) { focusTo.current = null; setOpen0(oldSec(e.detail || "")); };
    window.addEventListener("looscid:privopen", f); return function () { window.removeEventListener("looscid:privopen", f); };
  }, []);
  useEffect(function () { const t = focusTo.current; focusTo.current = null; if (!t) return;
    setTimeout(function () { const el = t === "h1" ? document.querySelector("#main-content h1") : document.getElementById(t); if (el) el.focus(); }, 40); }, [open]);
  // Private account forces "Who can see my Dreams" to Followers and "Who can follow me" to Approve requests.
  const privSwitch = lh('div', { style: { padding: "0 0 6px" } }, lh(A11ySwitch, { id: "set-privateAccount", label: "Private account", on: priv,
    onToggle: function () { if (onUpdateProfile) onUpdateProfile({ private: !priv }); announce(priv ? "Private account off." : "Private account on."); } }));
  const SECS = [
    ["perm", "Permissions", function () { return lh(LcSection, { sec: "perm", bare: true, labelledBy: "priv-drill-h", noReset: true,
      intro: priv ? "Private account is on, so Who can see my Dreams counts as Followers and Who can follow me as Approve requests." : "Who can see, reply to, follow and find you. Saved on this device and sent with your Dreams as your preferences. Looscid is decentralized, so other apps on the same networks decide whether they follow them." }); }],
    // Nov 9 2026 (Carter, 9:36 PM: "number 12 ... what people see"): Circles on my profile and Followed Threads were 2 tiny
    // rows. Now they're one page, What's on my profile, in the My profile section. Same switches, same saved choices.
    ["pprofile", "What's on my profile", function () { return lh(LcProfileShown, null); }],
    ["blocked", "Blocked and muted", function () { return lh(LcBlockedPanel, null); }],
    // Nov 9 2026 (Carter: "you should also be able to manage them from another screen too"): What Cherry can see is here AND
    // on Cherry's own screen. It's the same component and the same saved switches, so a change on one shows on the other.
    ["pcherry", "What Cherry can see", function () { return lh(LcCherryPrivacy, { navigate: navigate, from: "privsec" }); }],
    ["pmedia", "Media and content", function () { return lh(LcPrivacyMedia, { navigate: navigate }); }],
    // Nov 9 2026 (Carter said yes to Not interested): review the Dreams you marked, bring one back, or clear them all.
    ["notint", "Not interested", function () { return Looscid.LcNotIntPanel ? lh(Looscid.LcNotIntPanel, null) : null; }],
  ];
  // Which section each row of the main page is in (My profile, Chats, Cherry and my stuff).
  const ROWS_IN = { profile: ["perm", "pprofile"], chats: ["blocked", "notint"], stuff: ["pcherry", "pmedia"] };
  const rowsOf = function (grp, lid) { return lh('ul', { className: "mlist lc-catlist lc-ios-list", role: "list", id: lid }, ROWS_IN[grp].map(function (k) {
      const s = SECS.find(function (x) { return x[0] === k; });
      return lh('li', { key: s[0], className: "mli" },
        lh('button', { type: "button", id: "priv-acc-" + s[0], className: "mitem lc-cat lc-ios-row", onClick: function () { setOpen(s[0]); } },
          lh('span', { className: "mitem-lbl" }, s[1]), lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true" })));
    })); };
  const sec = open ? SECS.find(function (s) { return s[0] === open; }) : null;
  if (sec) return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: sec[1], hid: "priv-drill-h", onBack: function () { setOpen("", sec[0]); } }),
    lh('div', { id: "priv-acc-p-" + sec[0], className: "lc-acc-p lc-drill" }, sec[2]()));
  // Nov 8 2026: this is Privacy & Security now. Privacy first (My profile, Chats, Cherry and my stuff), then Security: the
  // key, passcode, backup file, login methods and Security checkup. Rem has its own screen, in LooscidID.
  return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: "Privacy & Security", onBack: function () { navigate("settings"); } }),
    // Round 7.29 (Carter, Oct 26 2026): the "we care" paragraph and a real link to the Privacy Policy page (Back returns here).
    lh('p', { className: "lc-intro", id: "priv-care" }, "I care about your privacy. Here's where your stuff goes. Your public Dreams, replies, likes, ReDreams and follows go to Rem, the Looscid server, so other people can see them. Your pins, mutes and Not interested go to Rem too, but Rem only gives them back to you, when your key asks. Your drafts, chats and settings stay on this device. I don't sell your data, track you or show ads."),
    lh('p', { className: "lc-intro" }, lh('a', { id: "priv-policy-link", className: "lc-link", href: (Looscid.lcPathFor ? Looscid.lcPathFor("privacy") : "#"),
      onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("privacy"); } }, "Privacy Policy")),
    // Nov 9 2026 (Carter, 9:36 PM: "privacy and security should be divided like privacy sections like my profile what people
    // see me chat whatever"): Privacy is 3 sections now, each a heading, a group and a short footer. Security stays below.
    lh('h2', { className: "lc-grp-h", id: "priv-h-profile" }, "My profile"),
    lh('div', { className: "lc-ios-card", id: "priv-main" }, privSwitch, lh(LcShareMineSwitch, null),
      // Nov 8 2026 (Carter): Show my bug report votes publicly, a native checkbox, off by default (js/votes.js).
      Looscid.LcIssueVotesPublicBox && Looscid.LcSafe ? lh(Looscid.LcSafe, null, lh(Looscid.LcIssueVotesPublicBox, null)) : null),
    rowsOf("profile", "priv-rows"),
    lh('p', { className: "lc-ios-foot", id: "priv-f-profile" }, "What people see on your profile and who can find you. Private account means only followers you approve see your Dreams."),
    lh('h2', { className: "lc-grp-h", id: "priv-h-chats" }, "Chats"),
    lh('div', { className: "lc-ios-card", id: "priv-chats" }, lh(LcSection, { sec: "pchats", bare: true, labelledBy: "priv-h-chats", noReset: true, noFoot: true })),
    rowsOf("chats", "priv-rows-chats"),
    lh('p', { className: "lc-ios-foot", id: "priv-f-chats" }, "Who can message you, who and what you blocked or muted everywhere in Looscid, and the Dreams you marked Not interested."),
    lh('h2', { className: "lc-grp-h", id: "priv-h-stuff" }, "Cherry and my stuff"),
    rowsOf("stuff", "priv-rows-stuff"),
    lh('p', { className: "lc-ios-foot", id: "priv-f-stuff" }, "What Cherry can see and remember, and who can save or reshare your photos and videos. Everything here is saved on this device."),
    lh('h2', { className: "lc-grp-h", id: "priv-h-security" }, "Security"),
    lh(LcPrivSecRows, { navigate: navigate }),
    lh('p', { className: "lc-ios-foot" }, "Your Nostr key and its passcode, your backup file and how you log in. Your key never leaves this device unless you back it up."),
    lh(LcResetLast, { scope: "privacy" }));
}
/* Round 7.25 (#164, Carter Oct 25 2026): Let others share my Dreams. On by default. Off, each Dream you send to Nostr from then
   on carries a "looscid-share off" tag, and Looscid hides Share for everyone but you on those Dreams. Dreams already sent keep
   what they had; other Nostr apps may not follow it. */
function LcShareMineSwitch() {
  const [on, setOn] = useState(function () { try { return localStorage.getItem("looscid_share_off") !== "1"; } catch (e) { return true; } });
  return lh('div', { style: { padding: "0 0 6px" } },
    lh(A11ySwitch, { id: "set-shareMine", label: "Let others share my Dreams", on: on, onToggle: function () {
      const v = !on; try { localStorage.setItem("looscid_share_off", v ? "0" : "1"); } catch (e) {} setOn(v);
      announce(v ? "Others can share your Dreams again, starting with the next one you send." : "Others can't share your Dreams. Share is hidden for others on the Dreams you send from now on."); } }),
    lh('p', { className: "lc-desc", id: "set-shareMine-d" }, "When this is off, Share is hidden for others on Dreams you send from now on. Dreams you already sent keep sharing on, and other Nostr apps may not follow it."));
}
/* Round 7.33 (Carter, Oct 26 2026): Show followed threads on my profile. Off until you turn it on. It only changes who sees
   your profile's Followed Threads tab; following and unfollowing still work the same everywhere. */
function LcShowThreadsSwitch() {
  Looscid.useIdListTick("looscid:threadsubs");
  const on = Looscid.lcShowThreadsOn();
  return lh('div', { style: { padding: "0 0 6px" } },
    lh(A11ySwitch, { id: "set-showThreads", label: "Show followed threads on my profile", on: on, onToggle: function () {
      Looscid.lcShowThreadsSet(!on);
      announce(on ? "Your followed threads are only for you now." : "Others can see your followed threads on your profile."); } }),
    lh('p', { className: "lc-desc", id: "set-showThreads-d" }, "Your profile has a Followed Threads tab. You always see it. When this is on, others see it too, in View as others and on your profile."));
}
// The one Reset button at the end of a settings page.
function LcResetLast({ scope }) {
  return lh('div', { className: "lc-grp lc-reset-last" }, lh('button', { type: "button", id: "lc-reset-btn", className: "btn bgb lc-big lc-reset", onClick: function () { lcOpenReset(scope); } }, "Reset"));
}
// A small native tablist (arrow keys, Home and End move between tabs).
function LcTabs({ id, label, tabs, cur, onPick }) {
  const keys = function (e, i) {
    let j = null; if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % tabs.length; else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length; else if (e.key === "Home") j = 0; else if (e.key === "End") j = tabs.length - 1;
    if (j === null) return; e.preventDefault(); onPick(tabs[j][0]); setTimeout(function () { const b = document.getElementById(id + "-tab-" + tabs[j][0]); if (b) b.focus(); }, 0);
  };
  return lh(React.Fragment, null,
    lh('div', { role: "tablist", "aria-label": label, className: "lc-stabs" }, tabs.map(function (t, i) {
      const on = cur === t[0];
      return lh('button', { key: t[0], type: "button", role: "tab", id: id + "-tab-" + t[0], className: "lc-stab" + (on ? " on" : ""), "aria-selected": on ? "true" : "false", "aria-controls": on ? id + "-panel-" + t[0] : undefined, "aria-setsize": tabs.length, "aria-posinset": i + 1, tabIndex: on ? 0 : -1,
        onClick: function () { onPick(t[0]); }, onKeyDown: function (e) { keys(e, i); } }, t[1]);
    })),
    tabs.map(function (t) { return cur === t[0] ? lh('div', { key: t[0], role: "tabpanel", id: id + "-panel-" + t[0], "aria-labelledby": id + "-tab-" + t[0], className: "lc-tabpanel" }, t[2]()) : null; }));
}
// Privacy > Blocked and muted: Dreamors / Circles / Words.
function LcBlockedPanel() {
  useBlocked();
  const [tab, setTab] = useState(function () { try { return sessionStorage.getItem("looscid_priv_tab") || "dreamers"; } catch (e) { return "dreamers"; } });
  useEffect(function () { const f = function (e) { setTab(e.detail); }; window.addEventListener("looscid:privtab", f); return function () { window.removeEventListener("looscid:privtab", f); }; }, []);
  const pick = function (t) { setTab(t); try { sessionStorage.setItem("looscid_priv_tab", t); } catch (e) {} };
  const [hIn, setHIn] = useState(""), [wIn, setWIn] = useState("");
  const addList = function (kind, raw, clear, say) {
    const v = kind === "dreamers" ? lcHandle(raw) : String(raw || "").trim().toLowerCase();
    if (!v) { announce(kind === "dreamers" ? "Type a handle first." : "Type a word first."); return; }
    const cur = lcBlocked(kind); if (cur.indexOf(v) >= 0) { announce(say(v) + " is already blocked."); return; }
    lcBlockedSet(kind, cur.concat([v])); clear(""); announce("Blocked " + say(v) + ".");
  };
  const listOf = function (kind, label, say) {
    const l = lcBlocked(kind);
    return l.length ? lh('ul', { className: "lc-aud-list", "aria-label": label }, l.map(function (x) {
      return lh('li', { key: x }, lh('span', null, say(x) + (kind === "dreamers" && Looscid.lcNet && Looscid.lcNet.blockedPk(x) ? ", also blocked on Rem" : "")), lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { lcBlockedSet(kind, lcBlocked(kind).filter(function (y) { return y !== x; })); announce("Unblocked " + say(x) + "."); } }, "Unblock " + say(x)));
    })) : lh('p', { className: "lc-desc" }, "Nothing blocked yet.");
  };
  const at = function (x) { return "@" + x; }, qt = function (x) { return "\u201c" + x + "\u201d"; };
  const circles = (Looscid.LC_GROUPS_NOW && Looscid.LC_GROUPS_NOW.length ? Looscid.LC_GROUPS_NOW : (typeof GROUPS !== "undefined" ? GROUPS : [])) || [];
  const bc = lcBlocked("circles");
  return lh('div', { className: "lc-grp" },
    lh('p', { className: "lc-desc lc-sec-d" }, "Blocked Dreamors and Circles disappear from your feeds, replies, messages and alerts. Blocked words hide anything that contains them, everywhere in Looscid."),
    lh(LcTabs, { id: "priv-bl", label: "Blocked and muted", cur: tab, onPick: pick, tabs: [
      ["dreamers", "Dreamors", function () { return lh(React.Fragment, null,
        lh('label', { htmlFor: "priv-bl-dreamers-in", className: "lc-fs-l", style: { display: "block" } }, "Block a Dreamor by handle"),
        lh('div', { className: "lc-inrow" },
          lh('input', { id: "priv-bl-dreamers-in", type: "text", className: "lc-text", value: hIn, placeholder: "@handle", autoCapitalize: "off", autoCorrect: "off", spellCheck: false,
            onChange: function (e) { setHIn(e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); addList("dreamers", hIn, setHIn, at); } } }),
          lh('button', { type: "button", className: "btn bp lc-btn", id: "priv-bl-dreamers-add", onClick: function () { addList("dreamers", hIn, setHIn, at); } }, "Block")),
        listOf("dreamers", "Blocked Dreamors", at),
        // Nov 7 2026: blocks reach the Looscid server (js/net.js).
        lh('p', { className: "lc-desc" }, "When you block someone from one of their Dreams or their profile, Rem gets it too, so their Dreams stay out of your Looscid feed on every device. Unblock tells Rem as well.")); }],
      ["circles", "Circles", function () { return circles.length ? lh('fieldset', { className: "lc-fs", id: "priv-bl-circles" },
        lh('legend', { className: "lc-fs-l" }, "Blocked Circles"),
        lh('div', { className: "lc-radios lc-radios-col" }, circles.map(function (g) {
          const on = bc.indexOf(String(g.id)) >= 0;
          return lh('label', { key: g.id, className: "lc-radio" + (on ? " on" : "") },
            lh('input', { type: "checkbox", checked: on, onChange: function () { lcBlockedSet("circles", on ? bc.filter(function (y) { return y !== String(g.id); }) : bc.concat([String(g.id)])); announce((on ? "Unblocked " : "Blocked ") + g.name + "."); } }),
            lh('span', null, g.name));
        }))) : lh('p', { className: "lc-desc" }, "You have no Circles yet."); }],
      ["words", "Words", function () { return lh(React.Fragment, null,
        lh('h3', { className: "lc-sub-h" }, "Blocked words"),
        lh('p', { className: "lc-desc" }, "Hidden everywhere: Dreams, replies, messages, alerts, Discover, search and Commandbar. Each hidden item says Hidden: contains a blocked word, with a Show button."),
        lh('label', { htmlFor: "priv-bl-words-in", className: "lc-fs-l", style: { display: "block" } }, "Block a word"),
        lh('div', { className: "lc-inrow" },
          lh('input', { id: "priv-bl-words-in", type: "text", className: "lc-text", value: wIn, autoCapitalize: "off", spellCheck: false,
            onChange: function (e) { setWIn(e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); addList("words", wIn, setWIn, qt); } } }),
          lh('button', { type: "button", className: "btn bp lc-btn", id: "priv-bl-words-add", onClick: function () { addList("words", wIn, setWIn, qt); } }, "Block")),
        listOf("words", "Blocked words", qt),
        lh(LcSection, { sec: "filters", level: 3, noReset: true, intro: "Muted words hide Dreams from your feeds and alerts. Content warnings fold a Dream behind a Show button." })); }],
    ] }));
}
// Privacy > Media and content. Nov 9 2026: Cherry's media switches moved to What Cherry can see (LcCherryPrivacy).
function LcPrivacyMedia({ navigate }) {
  const row = function (k) { return lh(LcSetRow, { key: k, def: LC_SET_BY[k] }); };
  return lh('section', { className: "lc-grp", id: "lcs-pmedia", "aria-labelledby": "priv-acc-pmedia" },
    lh('h3', { className: "lc-sub-h" }, "Saving and resharing"),
    row("mediaSave"), row("whoRedream"), row("whoQuote"),
    lh('h3', { className: "lc-sub-h" }, "Screenshots and blur"),
    lh('p', { className: "lc-desc" }, "The web can't block screenshots. This only asks people not to take them, and apps that respect the request show it next to your media."),
    row("screenshotAsk"),
    lh('p', { className: "lc-desc" }, "Blur is saved now and applies when sharing is live: people outside the audience you chose see your images blurred."),
    row("blurOutside"),
    lh('h3', { className: "lc-sub-h" }, "Photo details"),
    lh('p', { className: "lc-desc" }, "Photos can carry where they were taken and which camera took them. On by default: when you add a photo, Looscid redraws it without those details before it is attached."),
    row("stripExif"),
    lh('p', { className: "lc-ios-foot" }, "What Cherry can see in your media has its own page now. ",
      lh('a', { className: "lc-link", id: "pmedia-cherry-link", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_privacy") : "#"),
        onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); lcOpenPrivSec("pcherry"); navigate("settings_privacy"); } }, "Choose what Cherry can see")));
}
// Open one page of Privacy & Security (Permissions, What Cherry can see...) the same way Search does.
function lcOpenPrivSec(k) {
  try { sessionStorage.setItem("looscid_priv_open", k || "none"); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent("looscid:privopen", { detail: k || "" })); } catch (e) {}
}
Looscid.lcOpenPrivSec = lcOpenPrivSec;
/* Nov 9 2026 (Carter, 9:36 PM, item 12): What's on my profile. Circles on my profile and Followed Threads used to be 2 rows
   of their own. Same switches and saved choices, one page, in Privacy & Security's My profile section. */
function LcProfileShown() {
  return lh('section', { className: "lc-grp", id: "lcs-pprofile", "aria-labelledby": "priv-drill-h" },
    lh('h2', { className: "lc-grp-h", id: "pprofile-h-threads" }, "Followed Threads"),
    lh(LcShowThreadsSwitch, null),
    lh('h2', { className: "lc-grp-h", id: "pprofile-h-circles" }, "Circles on my profile"),
    lh(LcCirclesPrivacy, null));
}
/* Nov 9 2026 (Carter, 9:36 PM + 9:38 PM: "we could put the same item in two places"): What Cherry can see. Every Cherry
   privacy switch in one spot: using your Dreams for suggestions (it was in Permissions) and the 3 media switches plus Forget
   (they were in Media and content). This one component shows on Privacy & Security AND on Cherry's own screen. The switches
   save to the same settings (lcSet), so turning one off on either screen turns it off on both. */
function LcCherryPrivacy({ navigate, from, level }) {
  useA11yNow();
  const [, tick] = useState(0);
  useEffect(function () { const f = function () { tick(function (x) { return x + 1; }); }; window.addEventListener("looscid:llm", f); return function () { window.removeEventListener("looscid:llm", f); }; }, []);
  const row = function (k) { return lh(LcSetRow, { key: k, def: LC_SET_BY[k] }); };
  const H = level === 3 ? 'h3' : 'h2';
  return lh('section', { className: "lc-grp", id: "lcs-pcherry", "aria-labelledby": from === "cherry" ? "pcherry-h" : "priv-drill-h" },
    from === "cherry" ? lh(H, { className: "lc-grp-h", id: "pcherry-h" }, "What Cherry can see") : null,
    lcAiOn() ? null : lh(React.Fragment, null, lh('p', { className: "lc-desc" }, "Cherry is off, so these stay off."),
      // Nov 9 2026: it said "Turn on Cherry in Intelligence", the old name. Cherry's screen is in Customization now.
      from === "cherry" ? null : lh('button', { type: "button", id: "pcherry-on", className: "btn bgb lc-big", onClick: function () { Looscid.LC_SETTINGS_BACK = null; navigate("settings_ai_cherry"); setTimeout(function () { const b = document.getElementById("ai-on"); if (b) b.focus(); }, 450); } }, "Turn on Cherry")),
    lh('h3', { className: "lc-sub-h" }, "Your Dreams"),
    row("cherryUse"),
    lh('h3', { className: "lc-sub-h" }, "Your media"),
    row("cherryMediaLook"), row("cherryMediaAlt"), row("cherryMediaRemember"),
    lh('button', { type: "button", id: "priv-cherry-forget", className: "btn bgb lc-big", onClick: function () {
      try { localStorage.removeItem("looscid_cherry_media"); } catch (e) {}
      lcSet({ cherryMediaLook: false, cherryMediaAlt: false, cherryMediaRemember: false });
      announce("Cherry forgot your media, and its media permissions are off."); } }, "Forget what Cherry knows about my media"),
    lh('p', { className: "lc-ios-foot" }, from === "cherry" ? "Cherry runs on this device and never sends anything anywhere. These are the same switches as What Cherry can see in Privacy & Security, so a change here shows there too."
      : "Cherry runs on this device and never sends anything anywhere. These are the same switches as on Cherry's own screen, so a change here shows there too."));
}
Looscid.LcCherryPrivacy = LcCherryPrivacy;
// Settings > Customizability > Feeds > Feed switching (Tabs / Pop-up button; Swipe was removed in Round 7.16). Stored with the accessibility prefs.
function FeedSwitchSetting({ prefs, setPrefs }) {
  const cur = lcFeedMode(((prefs && prefs.accessibility) || {}).feedSwitch);
  const set = function (v) { setPrefs(function (p) { const acc = Object.assign({}, A11Y_DEFAULTS, p.accessibility || {}, { feedSwitch: v }); Looscid.A11Y_NOW = acc; return Object.assign({}, p, { accessibility: acc }); }); announce("Feed switching: " + LC_FEED_MODES.find(function (x) { return x[0] === v; })[1] + "."); };
  return lh('fieldset', { className: "lc-fs" },
    lh('legend', { className: "lc-fs-l" }, "Feed switching"),
    lh('div', { className: "lc-radios lc-radios-col" }, LC_FEED_MODES.map(function (o) {
      const on = cur === o[0];
      return lh('label', { key: o[0], className: "lc-radio" + (on ? " on" : "") },
        lh('input', { type: "radio", name: "lc-feedswitch", value: o[0], checked: on, onChange: function () { set(o[0]); } }),
        lh('span', { className: "lc-q-txt" }, lh('span', { className: "lc-q-l" }, o[1]), lh('span', { className: "lc-q-s" }, o[2])));
    })));
}
/* --- Category menus (round 5) ------------------------------------------------
   Big settings screens are a short list of categories; each opens its own page with
   Back and an h1. Back returns to the list, on the category it came from. */
const LC_CATMENU_RESET = { "lc-cz-cats": "customizability", "lc-ai-cats": "intelligence", "lc-audio-cats": "sounds" };
Looscid.LC_CATMENU_RESET = LC_CATMENU_RESET;
function LcCatMenu({ id, title, intro, cats, navigate, after, reset, foots }) {
  useEffect(function () {
    let from = null; try { from = sessionStorage.getItem("looscid_cat_from_" + id); sessionStorage.removeItem("looscid_cat_from_" + id); } catch (e) {}
    if (from) setTimeout(function () { const b = document.getElementById(id + "-" + from); if (b) b.focus(); }, 90);
  }, []);
  return lh('div', { className: "pg lc-a11y" },
    lh(BackHeader, { title: title, onBack: function () { navigate("settings"); } }),
    lcMenuList(id, title + " categories", cats.map(function (c) {
      return { id: c.id, l: c.l, v: c.v, sub: c.sub, grp: c.grp, a: function () { try { sessionStorage.setItem("looscid_cat_from_" + id, c.id); } catch (e) {} navigate(c.page, c.data || null); } };
    }).concat(reset !== false && (reset || LC_CATMENU_RESET[id]) ? [{ id: "reset", l: "Reset", grp: cats.some(function (c) { return c.grp; }) ? "reset" : undefined, a: function () { lcOpenReset(reset || LC_CATMENU_RESET[id]); } }] : []), foots),
    after || null,
    intro ? lh('p', { className: "lc-intro" }, intro) : null); // Touch-style settings: the intro is the footer, after the list
}
function LcCatPage({ title, intro, navigate, children, reset }) {
  return lh('div', { className: "pg lc-a11y" },
    lh(BackHeader, { title: title, onBack: function () { navigate("settings"); } }),
    lh('div', { className: "lc-catbody" }, children),
    reset ? lh(LcResetLast, { scope: reset }) : null,
    intro ? lh('p', { className: "lc-intro" }, intro) : null); // Touch-style settings: the intro is the footer, after the list
}
// Round 7.37 (#176): short iOS names (Appearance was "Theme and colors", Feeds was "Feeds and home", Media was "Media and
// translation"; the old names stay as search words), and a Tabs group: Tab Bar and Profile Tabs moved here from the top of
// Settings (same pages), plus the new Settings Order.
const LC_CZ_CATS = [
  { id: "theme", page: "settings_cz_theme", l: "Appearance", old: "theme and colors dark mode light mode", grp: "look", sub: "Light or dark mode, 12-hour or 24-hour time" },
  { id: "feeds", page: "settings_cz_feeds", l: "Feeds", old: "feeds and home", grp: "look", sub: "How you switch feeds, For You, networks, feed tabs, calm feed" },
  { id: "menu", page: "settings_cz_menu", l: "Menu", grp: "look", sub: "Where the menu button sits, its Close buttons" },
  { id: "posting", page: "settings_cz_posting", l: "Dreaming", grp: "look", sub: "Character limit, undo send, alt text reminder, drafts" },
  // Nov 9 2026 (item 10): "Media and translation", so it doesn't read like Privacy & Security's Media and content.
  { id: "media", page: "settings_cz_media", l: "Media and translation", old: "media", grp: "look", sub: "Auto-play, translate Dreams" },
  // Nov 9 2026 (item 14): Tab Bar and Profile Tabs are one Tabs screen, with a section for each.
  { id: "tabs", page: "settings_tabs", l: "Tabs", old: "tab bar profile tabs", grp: "tabs", sub: "Which tabs show at the bottom, and the order of the tabs on profiles" },
  { id: "order", page: "settings_cz_order", l: "Settings Order", grp: "tabs", sub: "Default, Alphabetical or your own order of Settings" },
  // Nov 8 2026 (Carter, 8:44 PM: "Customization. ... Cherry also live there"): Cherry's settings (they were a top-level row)
  // live here, and Back from them comes back here. Nov 9 2026 (Carter: "local mode should be discontinued immediately"):
  // the Mode row (Local or Rem) that was here is gone. Cooked Dreams always go on Rem; the Rem screen is in LooscidID.
  { id: "cherry", page: "settings_intelligence", l: "Cherry", grp: "more", sub: "Turn Cherry on or off, its model, Memory, Tools and What Cherry did" },
];
const LC_CZ_FOOT = { look: "How Looscid looks, how you move between feeds, the menu, writing Dreams and media.", tabs: "Choose and reorder the tab bar, the tabs on profiles and the rows of Settings. Each has Move up and Move down.", more: "Mode says if your Dreams live only on this device or also sync to Rem. Cherry is the assistant built into Looscid.", reset: "Puts Customization back to how it was when you started." };
Looscid.LC_CZ_CATS = LC_CZ_CATS;
/* Round 7.41 (Carter, Oct 26 2026 6:59 PM): Heading character, in Customization, Appearance. Which character (real radios),
   where it goes (Before, After, Surround) and what it shows on (checkboxes). One space between the character and the label,
   always. None is the same as turning off Unspeakable characters in Sense. Defaults: LC_US_DEFAULT, LC_US_POS_DEFAULT and
   LC_US_ON_DEFAULT in core.js. */
// Nov 9 2026 (item 8): Sense's link to the Heading character (it was the Unspeakable characters switch). Says what it's set to.
function LcHeadingCharLink() {
  useA11yNow();
  const a = Looscid.A11Y_NOW, def = LC_SET_BY.headingChar;
  const v = a.unspeakable === false ? "none" : (a.headingChar || (def.dflt ? def.dflt() : ""));
  const o = (def.o || []).find(function (x) { return x[0] === v; });
  return lh('p', { className: "lc-desc", id: "sr-uschar-line" }, "Unspeakable characters: " + (v === "none" ? "Off" : "On, " + (o ? o[1] : v)) + ". ",
    lh('a', { className: "lc-link", id: "sr-uschar-link", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_cz_theme") : "#"),
      onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); if (Looscid.LC_NAV) Looscid.LC_NAV("settings_cz_theme");
        let n = 0; const t = setInterval(function () { n++; const h = document.getElementById("set-uschar-h"); if (h && h.offsetParent !== null) { clearInterval(t); h.focus(); } else if (n > 30) clearInterval(t); }, 80); } }, "Change the heading character"));
}
function LcHeadingCharSettings() {
  useA11yNow();
  const off = Looscid.A11Y_NOW.unspeakable === false || Looscid.A11Y_NOW.headingChar === "none";
  return lh('section', { className: "lc-grp", "aria-labelledby": "set-uschar-h", id: "lcs-uschar" },
    lh('h2', { id: "set-uschar-h", className: "lc-grp-h", tabIndex: -1 }, "Heading character"),
    lh('p', { className: "lc-desc lc-sec-d" }, "The little character around headings, tabs, buttons and links. Always one space between it and the label. The robot reads as \u201cunspeakable\u201d in VoiceOver; the others are read by name."),
    lh(LcSetRow, { def: LC_SET_BY.headingChar }),
    lh(LcSetRow, { def: LC_SET_BY.headingCharPos }),
    lh('fieldset', { className: "lc-fs", id: "set-us-where" },
      lh('legend', { className: "lc-fs-l" }, "Shows on"),
      lh('div', { className: "lc-radios lc-radios-col" }, Looscid.LC_US_KINDS.map(function (k) { return lh(LcSetRow, { key: k[2], def: LC_SET_BY[k[2]] }); }))),
    off ? lh('p', { className: "lc-desc", id: "set-uschar-off" }, "Heading characters are off right now. Pick a character above to turn them back on.") : null,
    lh(LcResetBtn, { sec: "uschar", label: "Heading character" }));
}
function CustomizabilitySettings({navigate, prefs, setPrefs, theme, setTheme, page}) {
  const limits = [140,280,500,1000];
  const mp = prefs.menu || {};
  const menuPos = mp.pos || "bottom";
  const hideTopClose = !!mp.hideTopClose;
  const hideBotClose = !!mp.hideBotClose;
  const setMenu = (k,v) => setPrefs(p=>({...p,menu:{...(p.menu||{}),pos:mp.pos||"bottom",hideTopClose:!!mp.hideTopClose,hideBotClose:!!mp.hideBotClose,[k]:v}}));
  const cat = LC_CZ_CATS.find(function (c) { return c.page === page; });
  const czCats = LC_CZ_CATS;
  if (!cat) return lh(LcCatMenu, { id: "lc-cz-cats", title: "Customization", cats: czCats, foots: LC_CZ_FOOT, navigate: navigate });
  const radios = function (name, legend, opts, cur, onPick, fid) {
    return lh('fieldset', { className: "lc-fs", id: fid },
      lh('legend', { className: "lc-fs-l" }, legend),
      lh('div', { className: "lc-radios" }, opts.map(function (o) {
        return lh('label', { key: o[0], className: "lc-radio" + (cur === o[0] ? " on" : "") },
          lh('input', { type: "radio", name: name, checked: cur === o[0], onChange: function () { onPick(o[0]); announce(legend + ": " + o[1] + "."); } }), lh('span', null, o[1]));
      })));
  };
  let body;
  if (cat.id === "theme") body = lh(React.Fragment, null, lh(A11ySwitch, { id: "cz-theme", label: "Light mode", desc: "Off: dark mode. Saved on this device.", on: theme === "light", onToggle: () => setTheme && setTheme(theme === "light" ? "dark" : "light") }),
    lh(LcSetRow, { def: LC_SET_BY.timeFormat }), // round 9 (2three1y, Oct 13): Time format, a real radio group
    lh(LcHeadingCharSettings, null));
  // Round 7.16 (#216, Carter said yes Oct 25 2026): For You's Show following switches, Federated's Networks and Pin a tab
  // moved here from above the feeds, so they're set once instead of read before the feed on every visit.
  else if (cat.id === "feeds") body = lh(React.Fragment, null, lh(FeedSwitchSetting, { prefs: prefs, setPrefs: setPrefs }), lh(LcSetRow, { def: LC_SET_BY.calmFeed }),
    Looscid.FyFollowSettings ? lh(Looscid.FyFollowSettings, null) : null,
    Looscid.FyTopicsSettings ? lh(Looscid.FyTopicsSettings, null) : null, // Nov 8 2026: For You topics
    Looscid.FedNetsSettings ? lh(Looscid.FedNetsSettings, null) : null,
    Looscid.PinForm ? lh('section', { className: "lc-grp", "aria-labelledby": "set-feedtabs-h" },
      lh('h3', { id: "set-feedtabs-h", className: "lc-sub-h" }, "Feed tabs"),
      lh('p', { className: "lc-desc" }, "Pin a Circle, a person, a hashtag, a thread or one of your lists as its own tab on Home. Unpin it from that tab."),
      lh(Looscid.PinForm, { cherryCtx: Looscid.LC_CHERRY_CTX, dreams: Looscid.LC_CHERRY_CTX ? Looscid.LC_CHERRY_CTX.dreams : [] })) : null,
    lh(LcResetBtn, { sec: "feeds" }));
  else if (cat.id === "menu") body = lh(React.Fragment, null,
    radios("cz-menupos", "Menu button position", [["bottom", "Bottom (default)"], ["top", "Top, for one-handed use"]], menuPos, function (v) { setMenu("pos", v); }, "cz-menupos"),
    lh(A11ySwitch, { id: "cz-topclose", label: "Close button at the top of the menu", desc: hideBotClose ? "Stays on: the bottom Close button is off, and one must stay." : "Shown at the top of the menu sheet.", on: !hideTopClose, locked: hideBotClose && !hideTopClose,
      onToggle: function () { if (!hideTopClose && hideBotClose) return; setMenu("hideTopClose", !hideTopClose); } }),
    lh(A11ySwitch, { id: "cz-botclose", label: "Close button at the bottom of the menu", desc: hideTopClose ? "Stays on: the top Close button is off, and one must stay." : "Shown at the bottom of the menu sheet.", on: !hideBotClose, locked: hideTopClose && !hideBotClose,
      onToggle: function () { if (!hideBotClose && hideTopClose) return; setMenu("hideBotClose", !hideBotClose); } }));
  else if (cat.id === "posting") body = lh(React.Fragment, null,
    lh(A11ySwitch, { id: "cz-charlimit", label: "Character limit", desc: "Limits how long your Dreams can be while you write.", on: !!prefs.charLimitEnabled, onToggle: function () { setPrefs(function (p) { return Object.assign({}, p, { charLimitEnabled: !p.charLimitEnabled }); }); } }),
    prefs.charLimitEnabled ? radios("cz-limit", "Limit", limits.map(function (n) { return [n, n + " characters"]; }), prefs.charLimit, function (n) { setPrefs(function (p) { return Object.assign({}, p, { charLimit: n }); }); }, "cz-limit") : null,
    // Nov 1 2026 (Carter, 8:54 AM): Custom character limits, off by default (every field keeps its usual limit).
    lh(LcCharLimits, null),
    lh(LcSection, { sec: "posting", title: "Composer" }));
  else body = lh(LcSection, { sec: "media", title: "Media and translation" });
  return lh(LcCatPage, { title: cat.l, navigate: navigate, reset: "g:" + cat.id }, body);
}
function LcCharLimits() {
  const [, tick] = useState(0);
  useEffect(function () { const f = function () { tick(function (x) { return x + 1; }); }; window.addEventListener("looscid:limits", f); return function () { window.removeEventListener("looscid:limits", f); }; }, []);
  const c = Looscid.lcCharLimits(), F = Looscid.LC_CHAR_FIELDS;
  const save = function (patch) { const n = Looscid.lcCharLimits(); Looscid.lcCharLimitsSave(Object.assign(n, patch)); };
  const setField = function (id, p) { const n = Looscid.lcCharLimits(); n.fields[id] = Object.assign({ on: false, max: null }, n.fields[id] || {}, p); Looscid.lcCharLimitsSave(n); };
  const usual = function (f) { return f.usual || (f.def == null ? "no limit" : f.def + " characters"); };
  const now = function (f) { const n = lcLimit(f.id); return n == null ? "No limit" : n + " characters"; };
  return lh(React.Fragment, null,
    lh(A11ySwitch, { id: "cz-charlimits", label: "Custom character limits", on: c.on, onToggle: function () { const on = !c.on; save({ on: on }); announce(on ? "Custom character limits on. Pick the fields below." : "Custom character limits off. Every field has its usual limit."); } }),
    c.on ? lh('section', { className: "lc-grp lc-cl", "aria-labelledby": "cz-cl-h" },
      lh('h2', { id: "cz-cl-h", className: "lc-sub-h" }, "Fields"),
      lh('p', { className: "lc-desc" }, "Turn a field on to give it your own limit. Leave the number empty for no limit. Fields that are off keep their usual limit. Usernames stop at 64 so profile links keep working."),
      lh('ul', { className: "lc-cl-list", role: "list" }, F.map(function (f) {
        const fs = c.fields[f.id] || {}, on = !!fs.on, nid = "cz-cl-n-" + f.id;
        return lh('li', { key: f.id, className: "lc-cl-li" },
          lh(A11ySwitch, { id: "cz-cl-" + f.id, label: f.l + ", " + (on ? "custom limit, " + now(f).toLowerCase() : "usual limit, " + usual(f)), on: on,
            onToggle: function () { setField(f.id, { on: !on, max: fs.max === undefined ? f.def : fs.max }); announce(f.l + (on ? ": usual limit, " + usual(f) + "." : ": custom limit on.")); } }),
          on ? lh('div', { className: "lc-cl-num" },
            lh('label', { htmlFor: nid, className: "lc-cl-lbl" }, f.l + " limit"),
            lh('input', { id: nid, type: "number", inputMode: "numeric", min: 1, max: f.hard || undefined, step: 1, className: "inp lc-cl-in", placeholder: "No limit",
              value: fs.max == null ? "" : String(fs.max),
              onChange: function (e) { const v = e.target.value.trim(); setField(f.id, { max: v === "" ? null : Math.max(1, Math.floor(+v) || 1) }); } }),
            lh('p', { id: nid + "-d", className: "lc-desc lc-cl-d" }, "Characters. Empty: no limit" + (f.hard ? " (stops at " + f.hard + ")" : "") + ". Usual: " + usual(f) + ". Now: " + now(f) + "." + (f.note ? " " + f.note : "")),
            fs.max != null ? lh('button', { type: "button", className: "btn bgb lc-btn", id: nid + "-none", "aria-label": "No limit, " + f.l, onClick: function () { setField(f.id, { max: null }); announce(f.l + ": no limit."); setTimeout(function () { const el = document.getElementById(nid); if (el) el.focus(); }, 0); } }, "No limit") : null) : null);
      }))) : null);
}
function lcSetAiPref(patch) { setAIPrefs(Object.assign({}, getAIPrefs(), patch)); try { window.dispatchEvent(new CustomEvent("looscid:llm")); } catch (e) {} }
const LC_AI_CATS = [
  { id: "cherry", page: "settings_ai_cherry", l: "Cherry", sub: "Turn Cherry on or off, learning from your habits, what Cherry can see" },
  { id: "model", page: "settings_ai_model", l: "Cherry model", sub: "Built-in, or an on-device model you download once" },
  { id: "cmd", page: "settings_ai_cmd", l: "Commandbar Answers", old: "commandbar", sub: "Cherry's answers when a command doesn't match" },
  // Build 150 (#66): Cherry's memory, tools and audit. Feed algorithm settings are not here: they are in Feeds.
  { id: "memory", page: "settings_ai_memory", l: "Memory", sub: "Saving chats in Your History, deleting them" },
  { id: "tools", page: "settings_ai_tools", l: "Tools", sub: "What Cherry is allowed to do for you" },
  { id: "audit", page: "settings_ai_audit", l: "What Cherry did", sub: "Everything Cherry did for you, with Undo" },
];
Looscid.LC_AI_CATS = LC_AI_CATS;
function IntelligenceSettings({ navigate, page, prefs, setPrefs, cherryCtx }) {
  const [, tick] = useState(0);
  const [askDel, setAskDel] = useState(false);
  useEffect(function () { const f = function () { tick(function (x) { return x + 1; }); }; window.addEventListener("looscid:llm", f); return function () { window.removeEventListener("looscid:llm", f); }; }, []);
  const ap = getAIPrefs();
  const cat = LC_AI_CATS.find(function (c) { return c.page === page; });
  if (!cat) return lh(LcCatMenu, { id: "lc-ai-cats", title: "Cherry", navigate: navigate, cats: LC_AI_CATS,
    intro: "Cherry is Looscid's assistant. It is off until you turn it on, and it runs on this device: nothing you type is sent anywhere. Cherry is " + (lcAiOn() ? "on." : "off.") });
  let body;
  if (cat.id === "cherry") {
    const cs = prefs.cherry || {};
    body = lh(React.Fragment, null,
      lh(A11ySwitch, { id: "ai-on", label: "Cherry", desc: "Off by default. On: the Cherry button appears on Home and in the menu, and Cherry chat opens. Off: Cherry chat is hidden.", on: lcAiOn(),
        onToggle: function () { const v = !lcAiOn(); lcSetAiPref({ enabled: v }); announce("Cherry is now " + (v ? "on" : "off") + "."); } }),
      lh(A11ySwitch, { id: "ai-habits", label: "Learn from my habits", desc: "Cherry notices when you usually Dream or read and offers a tip now and then. Kept only on this device.", on: cs.habitLearning !== false,
        onToggle: function () { setPrefs(function (p) { const c = Object.assign({}, p.cherry || {}); c.habitLearning = !(c.habitLearning !== false); return Object.assign({}, p, { cherry: c }); }); } }),
      lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { try { localStorage.removeItem("looscid_habits"); } catch (e) {} announce("Learned habits cleared."); } }, "Clear learned habits"),
      lh(LcSetRow, { def: LC_SET_BY.cherryAloud }),
      lh('h2', { className: "lc-grp-h" }, "Privacy"),
      lh('ul', { className: "lc-desc", role: "list" },
        lh('li', null, "Cherry runs in this browser. Your Dreams, messages and questions are never sent to an AI company or to Rem."),
        lh('li', null, "An on-device model is downloaded only after you say yes, once. After that Cherry works offline."),
        lh('li', null, "Turning Cherry off hides it everywhere. Your downloaded model stays in the browser until you clear site data.")),
      // Nov 9 2026 (Carter: the same item can live in 2 places): What Cherry can see, the same switches as in Privacy & Security.
      lh(LcCherryPrivacy, { navigate: navigate, from: "cherry" }));
  } else if (cat.id === "model") {
    body = lh(React.Fragment, null,
      lh(Looscid.CherryModelPicker, null),
      lh('p', { className: "lc-desc" }, "On-device models need WebGPU: Safari 26 on iPhone, or a recent Chrome or Edge. Sizes are the download size. Cherry built-in needs no download."),
      lcAiOn() ? null : lh('p', { className: "lc-desc" }, "Cherry is off, so the model is only used after you turn Cherry on in Customization, Cherry."));
  } else if (cat.id === "memory") {
    const chats = Looscid.lcCherryChats(), pins = chats.filter(function (c) { return c.pinned; }).length;
    const keep = getAIPrefs().keepChats !== false;
    body = lh(React.Fragment, null,
      lh(A11ySwitch, { id: "ai-keep", label: "Save chats in Your History", desc: "On: your chats with Cherry are kept on this device, in Your History and in Settings backup. Off: new chats are not kept after you leave them.", on: keep,
        onToggle: function () { const v = !(getAIPrefs().keepChats !== false); lcSetAiPref({ keepChats: v }); announce("Save chats in Your History: " + (v ? "on" : "off") + "."); } }),
      lh('p', { className: "lc-desc", id: "ai-mem-count" }, chats.length ? Looscid.fmt(chats.length) + (chats.length === 1 ? " chat" : " chats") + " saved on this device" + (pins ? ", " + pins + " pinned." : ".") : "No chats saved on this device."),
      lh('button', { type: "button", id: "ai-mem-del", className: "btn bgb lc-big", "aria-disabled": chats.length ? undefined : "true", onClick: function () { if (!chats.length) { announce("There are no chats to delete."); return; } setAskDel(true); } }, "Delete all chats"),
      lh('p', { className: "lc-desc" }, "Cherry keeps nothing else about you. ",
        lh('a', { className: "lc-link", id: "ai-mem-see", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_ai_cherry") : "#"),
          onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_ai_cherry"); setTimeout(function () { const h = document.getElementById("pcherry-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }, 450); } }, "See what Cherry can see and remember")),
      askDel ? lh(AlertDialog, { title: "Delete all chats?", message: "This deletes all " + Looscid.fmt(chats.length) + (chats.length === 1 ? " chat" : " chats") + " with Cherry from this device, pinned ones too. It can't be undone.", confirmLabel: "Delete all",
        onCancel: function () { setAskDel(false); },
        onConfirm: function () {
          const n = chats.length;
          try { localStorage.removeItem(Looscid.LC_CHERRY_CHATS_KEY); } catch (e) {}
          if (Looscid.lcCherryStartNew) Looscid.lcCherryStartNew();
          setAskDel(false); tick(function (x) { return x + 1; });
          announce("Deleted " + Looscid.fmt(n) + (n === 1 ? " chat." : " chats."));
          setTimeout(function () { const b = document.getElementById("ai-keep"); if (b) b.focus(); }, 0);
        } }) : null);
  } else if (cat.id === "tools") {
    const tools = Looscid.LC_CHERRY_TOOLS || [];
    body = lh(React.Fragment, null,
      lh('fieldset', { className: "lc-fs lc-ai-tools", id: "ai-tools" },
        lh('legend', { className: "lc-fs-l" }, "Cherry can"),
        lh('div', { className: "lc-radios" }, tools.map(function (t) {
          const on = Looscid.lcCherryToolOn(t[0]);
          return lh('label', { key: t[0], className: "lc-radio" + (on ? " on" : ""), htmlFor: "ai-tool-" + t[0] },
            lh('input', { type: "checkbox", id: "ai-tool-" + t[0], checked: on, onChange: function (e) {
              const next = Object.assign({}, getAIPrefs().tools || {}); next[t[0]] = e.target.checked; lcSetAiPref({ tools: next });
              announce(t[1] + (e.target.checked ? ": on." : ": off."));
            } }), lh('span', null, t[1]));
        }))),
      lh('p', { className: "lc-desc" }, "When a tool is off and you ask for it, Cherry tells you and changes nothing. Publishing a Dream always waits for you to press Publish this Dream, unless you asked Cherry to publish it."));
  } else if (cat.id === "audit") {
    const log = (cherryCtx && cherryCtx.cherryLog) || [];
    const undone = (Looscid.LC_CHERRY && Looscid.LC_CHERRY.undone) || {};
    body = lh(React.Fragment, null,
      lh('p', { className: "lc-desc" }, "Everything Cherry did for you since you opened Looscid, newest first. Most of it can be undone."),
      log.length
        ? lh('ul', { className: "lc-cherry-list lc-ai-audit", "aria-label": "What Cherry did" },
            log.map(function (entry) {
              const was = entry.undone || undone[entry.id];
              return lh('li', { key: "a" + entry.id, className: "lc-cherry-item" },
                lh('p', { className: "lc-cherry-msg-t" }, Looscid.lcNameJoin(entry.text, new Date(entry.id).toLocaleTimeString([], Looscid.lcTimeOpts()), was ? "undone" : "")),
                entry.undoFn && !was ? lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () {
                  try { entry.undoFn(); } catch (e) {}
                  undone[entry.id] = true; tick(function (x) { return x + 1; });
                  announce("Undone: " + entry.text + ".");
                } }, "Undo " + entry.text) : null);
            }))
        : lh('p', { className: "lc-muted" }, "Nothing yet. Everything Cherry does for you is listed here."));
  } else {
    body = lh(React.Fragment, null,
      lh(A11ySwitch, { id: "ai-cmd", label: "Cherry answers in Commandbar", desc: "When what you type isn't a command, Cherry answers from Looscid's own built-in rules, in Commandbar. No model, nothing sent anywhere.", on: ap.cmdAnswers !== false,
        onToggle: function () { const v = !(getAIPrefs().cmdAnswers !== false); lcSetAiPref({ cmdAnswers: v }); announce("Cherry answers in Commandbar: " + (v ? "on" : "off") + "."); } }));
  }
  return lh(LcCatPage, { title: cat.l, navigate: navigate, reset: cat.id === "cherry" ? "g:ai,cherry" : "g:cherry" }, body);
}
// Round 6: Verbosity is a tab on Sense (General / Speech / Verbosity / Braille), not a page.
function lcMenuList(id, label, items, foots) {
  // ul role=list > li > button first: VoiceOver says "button, 1 of 7" (round-5 queue item 3).
  // Touch-style settings (Carter, Oct 30 2026 7:42 PM): ONE list per page, so Down arrow and swipes go straight through
  // every row and "Bottom" is said at the end. Rows of a new group only get a little space above them (looks, no speech),
  // and the short footers come after the list, one after another. Button ids and footer ids never change.
  const groups = [];
  items.forEach(function (it) { const g = it.grp || "_"; let x = groups.find(function (y) { return y.k === g; }); if (!x) { x = { k: g, rows: [] }; groups.push(x); } x.rows.push(it); });
  const rows = []; groups.forEach(function (g, gi) { g.rows.forEach(function (it, ri) { rows.push({ it: it, start: gi > 0 && ri === 0 }); }); });
  return lh(React.Fragment, null,
    lh('ul', { className: "mlist lc-catlist lc-ios-list lc-touch-list", role: "list", "aria-label": label, id: id },
      rows.map(function (r) {
        const it = r.it;
        return lh('li', { key: it.id, className: "mli" + (r.start ? " lc-grp-start" : "") },
          lh('button', { type: "button", id: id + "-" + it.id, className: "mitem lc-cat lc-ios-row" + (it.id === "reset" ? " lc-ios-danger-row" : ""), onClick: it.a },
            // Round 6 (2three1y): VoiceOver says just "Privacy, button": the label only.
            lh('span', { className: "mitem-lbl" }, it.l, it.v ? lh('span', { className: "sr-only" }, ", ") : null),
            // Nov 8 2026: a row can say its value after its name, like Privacy & Security's rows ("Mode, Local").
            it.v ? lh('span', { className: "mitem-val" }, it.v) : null,
            lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true" })));
      })),
    foots ? groups.map(function (g) { return foots[g.k] ? lh('p', { key: g.k, className: "lc-ios-foot", id: id + "-f-" + g.k }, foots[g.k]) : null; }) : null);
}
// Round 6 (2three1y, 7:14 AM): no per-control explanation lines. Kept as a no-op so callers stay simple.
function lcSubLine() { return null; }
function AccessibilitySettings({ navigate, onAskDevice }) {
  useEffect(function () {
    let from = null; try { from = sessionStorage.getItem("looscid_a11y_from"); sessionStorage.removeItem("looscid_a11y_from"); } catch (e) {}
    if (from) setTimeout(function () { const b = document.getElementById("lc-a11y-cats-" + from); if (b) b.focus(); }, 90);
  }, []);
  return lh('div', { className: "pg lc-a11y", "aria-live": "off" },
    lh(BackHeader, { title: "Accessibility", onBack: function () { navigate("settings"); } }),
    // Round 7.37 (#176): grouped like iOS Accessibility, each group with a short footer. Commandbar moved to General and
    // Earcons is a top-level row, so neither is listed here (their pages and ids are unchanged).
    lcMenuList("lc-a11y-cats", "Accessibility categories", LC_A11Y_CATS.filter(function (c) { return !c.hide; }).map(function (c) {
      return { id: c.id, l: c.l, v: c.v, sub: c.sub, grp: c.grp, a: function () { try { sessionStorage.setItem("looscid_a11y_from", c.id); if (c.id === "sr") sessionStorage.removeItem("looscid_sr_tab"); } catch (e) {} navigate(c.page); } };
    }).concat([{ id: "reset", l: "Reset", grp: "reset", a: function () { lcOpenReset("accessibility"); } }]), {
      sense: "Sense is how Looscid works with VoiceOver, TalkBack, NVDA and braille displays: what it says, how it reads and how controls show in braille.",
      body: "Text size and contrast, captions for sounds, calmer motion with flash safety, and larger buttons.",
      reset: "Everything here is saved on this device." }),
    lh('div', { className: "lc-grp" },
      lh('button', { type: "button", className: "btn bgb lc-big", onClick: onAskDevice }, "Ask me again: How do you use your device?"),
      lh('p', { className: "lc-desc" }, "Tip: Search, at the top of Settings, jumps straight to any option. Ctrl+K or Cmd+K opens Commandbar.")));
}
function A11yCategory({ page, navigate, prefs, setPrefs }) {
  const cat = LC_A11Y_PAGE[page];
  const a = Object.assign({}, A11Y_DEFAULTS, prefs.accessibility || {});
  const set = function (k, v) { setPrefs(function (p) { const acc = Object.assign({}, A11Y_DEFAULTS, p.accessibility || {}); acc[k] = v; Looscid.A11Y_NOW = acc; return Object.assign({}, p, { accessibility: acc }); }); };
  // Nov 8 2026: a few settings at once (Calm motion sets Calm mode and Reduce Motion together).
  const setMany = function (o) { setPrefs(function (p) { const acc = Object.assign({}, A11Y_DEFAULTS, p.accessibility || {}, o); Looscid.A11Y_NOW = acc; return Object.assign({}, p, { accessibility: acc }); }); };
  const sysRM = systemReducedMotion();
  const sw = function (k, label, desc) { return lh(A11ySwitch, { key: k, id: "a11y-" + k, label: label, desc: desc, on: !!a[k], onToggle: function () { set(k, !a[k]); } }); };
  const reset = function (sec) { return LC_SECTIONS[sec] ? lh(LcResetBtn, { key: "reset", sec: sec, label: LC_SECTIONS[sec].t }) : null; };
  const SIZES = ["Default", "Large", "Larger"];
  let body = null;
  if (cat.id === "sr") body = [lh(SrTabs, { key: "tabs" })];
  else if (cat.id === "vision") body = [
    lh('fieldset', { key: "ts", className: "lc-fs", id: "a11y-textSize" },
      lh('legend', { className: "lc-fs-l" }, "Text size"),
      lh('div', { className: "lc-radios" }, SIZES.map(function (s, i) {
        return lh('label', { key: s, className: "lc-radio" + (a.textSize === i ? " on" : "") },
          lh('input', { type: "radio", name: "lc-textsize", checked: a.textSize === i, onChange: function () { set("textSize", i); } }), lh('span', null, s));
      }))),
    sw("highContrast", "High contrast", "Brighter text and stronger borders."),
    sw("boldText", "Bold text", "Makes all text bold."),
    sw("dyslexiaFont", "Dyslexia-friendly spacing", "Wider letter and word spacing and taller lines."),
    reset("vision")];
  else if (cat.id === "hearing") body = [
    sw("captions", "Captions for audio", "Shows a short text caption, like [Alerts sound], at the top of the screen whenever Looscid plays a sound."),
    sw("visualCue", "Visual cue instead of sounds", "Swaps sounds for a soft glow around the edge of the screen, one gentle fade at most once a second. While Block flashing and strobes is on, a text caption is shown instead of the glow."),
    reset("hearing")];
  else if (cat.id === "motion") body = [
    // Nov 8 2026 (Carter, 8:02 PM: "Calm mode etc get connected. One mode for motion lol" + "flash safety in that shit as
    // well"): Calm mode and Reduce Motion are ONE switch now, Calm motion. On, it's Calm mode and Reduce Motion together, and
    // it turns flash blocking on too. Off, it turns both off, and NEVER turns flash blocking off: that one only changes when
    // you untick it yourself (epilepsy safety first). Calm motion still starts out matching the device's Reduce Motion, and
    // "Match my device again" goes back to that. Saved choices stay as they were: the switch reads on if either was on.
    lh('p', { key: "intro", className: "lc-intro", id: "a11y-motion-intro" }, "One switch for calmer motion. Blocking flashing and strobes is right under it, and it stays on unless you turn it off yourself."),
    lh(A11ySwitch, { key: "calmMotion", id: "a11y-calmMotion", label: "Calm motion", on: !!a.calmMode || !!a.reduceMotion,
      onToggle: function () { const v = !(a.calmMode || a.reduceMotion); Looscid.lcSetCalmChosen(true);
        setMany(v ? { calmMode: true, reduceMotion: true, flashSafety: true } : { calmMode: false, reduceMotion: false });
        if (!v) announce(sysRM ? "Your device still asks for reduced motion, so animations stay off. Flashing is still blocked." : "Flashing is still blocked."); } }),
    lh('p', { key: "calmwhat", className: "lc-desc", id: "a11y-calmMotion-what" }, "Turns off animations, transitions and looping effects, makes sounds a little softer, and keeps visual cues gentle. Earcons keep their beeps and boops."),
    lh('p', { key: "calmsrc", className: "lc-desc lc-calm-src" }, Looscid.lcCalmChosen()
      ? "You chose this, so it stays the way you set it." + (sysRM ? " Your device asks for reduced motion, so animations stay off either way." : "")
      : "Right now it matches your device: Reduce Motion is " + (sysRM ? "on" : "off") + " there, so Calm motion is " + (a.calmMode || sysRM ? "on" : "off") + "."),
    Looscid.lcCalmChosen() ? lh('button', { key: "calmdev", type: "button", id: "a11y-calm-device", className: "btn bgb lc-btn",
      onClick: function () { Looscid.lcSetCalmChosen(false); const v = Looscid.lcCalmDevice(); setMany({ calmMode: v, reduceMotion: false }); announce("Calm motion matches your device again. It's " + (v ? "on" : "off") + " now."); } }, "Match my device again") : null,
    // The same setting as before (flashSafety), only its name changed. On by default; nothing else turns it off.
    sw("flashSafety", "Block flashing and strobes", "On by default. Nothing on Looscid flashes, blinks or pulses: no glow cue (a text caption is shown instead) and no looping effects."),
    lh('p', { key: "flashwhat", className: "lc-desc", id: "a11y-flashSafety-what" }, "On from the start. Looscid itself never flashes, blinks or pulses: no glow cue (you get a text caption instead) and no looping effects. Calm motion and your device's settings never turn this off. Catching strobes in videos in Dreams is coming next."),
    lh('p', { key: "flash", className: "lc-rule" }, lh('strong', null, "Three-flash limit: a hard rule, not a setting. "), "Even with flash blocking off, nothing in Looscid flashes more than three times in any one second (WCAG 2.3.1)."),
    reset("motion")];
  else if (cat.id === "motor") body = [
    sw("largeBtns", "Larger buttons", "Bigger tap targets across the app."),
    sw("switchAccess", "Strong focus outline", "A thick outline on whatever has focus, for keyboard and switch users."),
    reset("motor")];
  else if (cat.id === "terminal") body = [
    lh('fieldset', { key: "to", className: "lc-fs", id: "a11y-termOutput" },
      lh('legend', { className: "lc-fs-l" }, "Commandbar output"),
      lh('div', { className: "lc-radios lc-radios-col" }, [
        ["collapsible", "Collapsible section", "Past output sits under one heading with a button to fold it away."],
        ["expanded", "Always expanded", "No fold button. Every command keeps its own heading."],
        ["latest", "Latest only", "Shows only the newest result. Type output expand to see the history."],
      ].map(function (o) {
        return lh('label', { key: o[0], className: "lc-radio" + (a.termOutput === o[0] ? " on" : "") },
          lh('input', { type: "radio", name: "lc-termoutput", value: o[0], checked: a.termOutput === o[0], onChange: function () { set("termOutput", o[0]); } }),
          lh('span', { className: "lc-q-txt" }, lh('span', { className: "lc-q-l" }, o[1]), lh('span', { id: "lc-to-" + o[0], className: "lc-q-s" }, o[2])));
      }))),
    sw("termHeadings", "Heading per command", "Each command in Commandbar gets its own heading, so heading navigation jumps from one result to the next."),
    reset("terminal")];
  useEffect(function () {
    if (cat.id !== "sr") return;
    let from = null; try { from = sessionStorage.getItem("looscid_cat_from_lc-sr-more"); sessionStorage.removeItem("looscid_cat_from_lc-sr-more"); } catch (e) {}
    if (from) setTimeout(function () { const b = document.getElementById("lc-sr-more-" + from); if (b) b.focus(); }, 90);
  }, []);
  const goBack = function () { if (cat.parent) { try { sessionStorage.setItem("looscid_cat_from_lc-sr-more", cat.id); } catch (e) {} } navigate(cat.parent || "settings"); };
  if (cat.id === "sr") return lh(SrTabs, { onBack: goBack }); // Round 7.37: Sense is its own list of drill-in pages
  return lh('div', { className: "pg lc-a11y", "aria-live": "off" },
    lh(BackHeader, { title: cat.l, onBack: function () { if (cat.parent) { try { sessionStorage.setItem("looscid_cat_from_lc-sr-more", cat.id); } catch (e) {} } navigate(cat.parent || "settings"); } }), // Round 5 fixes: Back goes where you came from (Sense opens from Settings too)
    // Round 6: one line of plain text under the page heading (Sense has one per tab instead).
    lh('div', { className: "lc-grp lc-catpage" }, body),
    lh(LcResetLast, { scope: cat.id === "sr" ? "g:sr_general,sr_speech,verbosity,sr_braille" : "g:" + cat.id }),
    // Touch-style settings (Oct 30 2026): the page's one line of plain text is its footer, after the list and its Reset.
    cat.id !== "sr" && LC_SECTIONS[cat.id] && LC_SECTIONS[cat.id].d ? lh('p', { className: "lc-desc lc-sec-d", style: { padding: "0 16px" } }, LC_SECTIONS[cat.id].d) : null);
}
/* --- Round 7.41 (Carter, Oct 26 2026: "not corpo shit"): Known bugs, Report a bug, the Discord, and the secret Dev menu --- */
const LC_DISCORD_URL = "https://discord.gg/M6xrD8EBXU";
// The honest list for About. Only real ones: things the changelog and my test notes say aren't done or aren't tested.
const LC_KNOWN_BUGS = [
  "VoiceOver with Safari on iPhone isn't fully tested on the newest screens. Every build gets checked in Chrome, and I use Looscid with VoiceOver myself, but not every new screen has had a full VoiceOver and Safari pass yet.",
  "Braille: the robot characters and the short braille labels haven't been checked on every page with a real braille display.",
  "Photos, polls, links and places you attach to a Dream can't be sent yet. Looscid tells you first and offers to send just the text.",
  "Direct messages only work with Nostr Dreamors for now. For anyone else, Looscid says why it can't."
];
function lcBugReportUrl() {
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "unknown";
  let dev = "unknown"; try { dev = lcOsName() + ", " + lcBrowserName(); } catch (e) {}
  const body = [
    "**What happened?**", "", "",
    "**What did you expect to happen?**", "", "",
    "**How can I make it happen again?**", "1. ", "",
    "**Screen reader or braille display (if any):**", "", "",
    "---",
    lcCodenamed(Looscid.LOOSCID_CODENAME, "Looscid " + LOOSCID_VERSION + " (build " + LOOSCID_BUILD + ")"),
    "Device: " + dev,
    "User agent: " + ua
  ].join("\n");
  return "https://github.com/Looscid/Looscid/issues/new?labels=bug&title=" + encodeURIComponent("Bug: ") + "&body=" + encodeURIComponent(body);
}
// A real link (it opens GitHub), styled like the big buttons. The address is made when it's pressed too, so it's always current.
function LcBugLink({ id }) {
  return lh('a', { id: id, className: "btn bgb lc-big lc-bug-link", href: lcBugReportUrl(), target: "_blank", rel: "noopener noreferrer",
    onClick: function (e) { e.currentTarget.href = lcBugReportUrl(); } },
    "Report a bug");
}
const LC_DEV_KEY = "looscid_dev_unlocked", LC_DEV_OUTLINES_KEY = "looscid_dev_outlines";
function lcDevUnlocked() { try { return localStorage.getItem(LC_DEV_KEY) === "1"; } catch (e) { return false; } }
function lcDevOutlines(on) {
  if (on !== undefined) { try { localStorage.setItem(LC_DEV_OUTLINES_KEY, on ? "1" : "0"); } catch (e) {} }
  let v = false; try { v = localStorage.getItem(LC_DEV_OUTLINES_KEY) === "1"; } catch (e) {}
  document.documentElement.classList.toggle("lc-debug-outlines", v);
  return v;
}
try { lcDevOutlines(); } catch (e) {}
function DevMenuPage({ navigate }) {
  const [, tick] = useState(0);
  const [ask, setAsk] = useState(false);
  const [vjOpen, setVjOpen] = useState(false);
  const [vj, setVj] = useState("");
  const back = function () { navigate("settings"); };
  if (!lcDevUnlocked()) return lh('div', { className: "pg lc-dev" },
    lh(BackHeader, { title: "Dev menu", onBack: back }),
    lh('p', { className: "lc-desc", style: { padding: "12px 16px" } }, "Nice try. The Dev menu is locked. Tap the build number in About 7 times to unlock it."));
  const outl = lcDevOutlines();
  const facts = [
    ["Codename", Looscid.LOOSCID_CODENAME], ["Version", LOOSCID_VERSION], ["Build", String(LOOSCID_BUILD)], ["Round", Looscid.LOOSCID_ROUND],
    ["Released", LOOSCID_RELEASED + (lcReleasedText(LOOSCID_RELEASED) ? " (" + lcReleasedText(LOOSCID_RELEASED) + ")" : "")],
    ["Branch", "main"], ["Device", lcOsName() + ", " + lcBrowserName()], ["Screen", window.innerWidth + " by " + window.innerHeight + ", pixel ratio " + (window.devicePixelRatio || 1)],
    ["User agent", navigator.userAgent || "unknown"]
  ];
  const toggleVj = function () {
    const next = !vjOpen; setVjOpen(next);
    if (next) fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      let pretty = t; try { pretty = JSON.stringify(JSON.parse(t), null, 2); } catch (e) {}
      setVj(pretty); announce("version.json loaded.");
    }, function () { setVj("Couldn't load version.json. Are you offline?"); announce("Couldn't load version.json."); });
  };
  const clearCache = function () {
    setAsk(false);
    announce("Cache cleared. Reloading Looscid.");
    const done = function () { setTimeout(function () { try { location.reload(); } catch (e) {} }, 900); };
    try { sessionStorage.clear(); } catch (e) {}
    try {
      if (window.caches && caches.keys) { caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }).then(done, done); return; }
    } catch (e) {}
    done();
  };
  const sec = function (id, title, kids) { return lh('section', { className: "lc-grp", "aria-labelledby": id, style: { padding: "0 16px" } }, lh('h2', { id: id, className: "lc-sub-h" }, title), kids); };
  return lh('div', { className: "pg lc-dev" },
    lh(BackHeader, { title: "Dev menu", onBack: back }),
    lh('p', { className: "lc-desc", style: { padding: "12px 16px 0" } }, "You found it. Nothing here touches your Dreams, keys or settings, promise."),
    sec("dev-build-h", "Build info", lh('div', { id: "dev-build" }, facts.map(function (f) { return lh('p', { key: f[0], className: "lid-help" }, f[0] + ": " + f[1]); }))),
    sec("dev-look-h", "Layout", lh(A11ySwitch, { id: "dev-outlines", label: "Debug outlines", desc: "Draws a dashed outline around every box on the screen, so you can see the layout.", on: outl,
      onToggle: function () { const v = lcDevOutlines(!outl); tick(function (x) { return x + 1; }); announce("Debug outlines: " + (v ? "on" : "off") + "."); } })),
    sec("dev-cache-h", "Cache", [
      lh('p', { key: "p", className: "lc-desc" }, "Empties saved web caches and this tab's session memory, then reloads. Your Dreams, keys and settings stay."),
      lh('button', { key: "b", type: "button", id: "dev-clear-cache", className: "btn bgb lc-big", onClick: function () { setAsk(true); } }, "Clear local cache")]),
    sec("dev-vj-h", "version.json", [
      lh('button', { key: "b", type: "button", id: "dev-vj-btn", className: "lc-acc-btn", "aria-expanded": vjOpen ? "true" : "false", "aria-controls": "dev-vj", onClick: toggleVj }, "Show version.json"),
      lh('div', { key: "d", id: "dev-vj", hidden: !vjOpen }, vjOpen ? lh('pre', { className: "lc-dev-pre" }, vj || "Loading\u2026") : null)]),
    sec("dev-lock-h", "Lock it again", [
      lh('button', { key: "b", type: "button", id: "dev-lock", className: "btn bgb lc-big", onClick: function () { try { localStorage.removeItem(LC_DEV_KEY); } catch (e) {} lcDevOutlines(false); announce("Dev menu locked. Tap the build number 7 times to get it back."); navigate("settings"); } }, "Lock the Dev menu")]),
    ask ? lh(AlertDialog, { title: "Clear local cache?", message: "This empties saved web caches and this tab's session memory, then reloads Looscid. Your Dreams, keys and settings stay.", confirmLabel: "Clear and reload", onConfirm: clearCache, onCancel: function () { setAsk(false); setTimeout(function () { const b = document.getElementById("dev-clear-cache"); if (b) b.focus(); }, 0); } }) : null,
    lh('div', { style: { height: 24 } }));
}
Object.assign(Looscid, { LC_DISCORD_URL, LC_KNOWN_BUGS, lcBugReportUrl, LcBugLink, lcDevUnlocked, lcDevOutlines, DevMenuPage });
function AboutSettings({navigate}) {
  const link = function (href, text) { return lh('li', { key: href }, lh('a', { href: href, target: "_blank", rel: "noopener noreferrer" }, text)); };
  const newTab = function (href, text) { return lh('li', { key: href }, lh('a', { href: href, target: "_blank", rel: "noopener noreferrer" }, text)); };
  const [vOpen, setVOpen] = useState(false);
  const [, tick] = useState(0);
  const auto = lcUpdateAuto();
  // Nov 1 2026: flags.json's demo flag. When "flagsDemo" is on for this LooscidID, VoiceOver hears ", flags on" after the
  // version. Nothing visible changes. Re-renders when flags.json loads or changes.
  useEffect(function () { const h = function () { tick(function (x) { return x + 1; }); }; window.addEventListener("looscid-flags", h); return function () { window.removeEventListener("looscid-flags", h); }; }, []);
  const flagsDemo = !!(window.LooscidFlags && window.LooscidFlags.on("flagsDemo"));
  /* Round 7.41 (Carter: "tap the build number for a secret dev menu"): activating the version button 7 times in a row (each
     within 4 seconds of the last) unlocks the Dev menu, like Android's build number. 4, 5 and 6 say how many taps are left;
     the 7th says "Dev menu unlocked" through #looscid-live and opens it. Works with a tap, Enter, Space or a VoiceOver double tap. */
  const taps = useRef({ n: 0, at: 0 });
  const devOn = lcDevUnlocked();
  const onVersion = function () {
    setVOpen(!vOpen);
    const now = Date.now(), t = taps.current;
    t.n = now - t.at > 4000 ? 1 : t.n + 1; t.at = now;
    /* Round 7.42 (b191 QA): "2 more taps" and "1 more tap" were swallowed. Quick taps queued them behind "3 more taps", and
       the 7th tap's page change dropped whatever was still waiting. The count is now a state word for one control (key
       "lc-dev-taps"), so it survives the page change and is said in order before "Dev menu unlocked". Short words, so they fit. */
    if (t.n >= 4 && t.n < 7) announce((7 - t.n) + (7 - t.n === 1 ? " more tap" : " more taps"), "state", "lc-dev-taps");
    if (t.n >= 7) {
      t.n = 0;
      if (devOn) announce("Dev menu's already unlocked. Opening it.");
      else { try { localStorage.setItem(LC_DEV_KEY, "1"); } catch (e) {} announce("Dev menu unlocked"); }
      navigate("settings_dev");
    }
  };
  const rel = lcReleasedText(Looscid.lcReleased ? Looscid.lcReleased() : LOOSCID_RELEASED);
  const words = Looscid.LC_ABOUT && Looscid.LC_ABOUT.html;
  const openWord = function (e) {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute("href") || "";
    const page = /\/Report\/?$/.test(href) ? "report_center" : (/\/Feedback\/?$/.test(href) || /[?&]p=%2FFeedback/.test(href)) ? "feedback" : null;
    if (page) { e.preventDefault(); navigate(page, "settings_about"); return; }
    // Nov 9 2026 (About rebuild): Help Center articles (like How Looscid handles accessibility) and Looscid screens open here.
    if (Looscid.lcSiteLinkOpen) Looscid.lcSiteLinkOpen(e, navigate);
  };
  return lh('div', { className: "pg lc-about" },
    lh(BackHeader, { title: "About Looscid", onBack: function () { navigate("settings"); } }),
    /* Nov 8 2026 (Carter, 5:51 and 5:54 PM: "All necessary things, all in one", "The page IS About Looscid"): the About Looscid
       words come first, the same words as looscid.github.io/Looscid/About/ (js/aboutdata.js, made from docs/ABOUT.md). His story
       is right under the h1. Report Center and Send Feedback open here in the app; links to other sites open a new tab. */
    words ? lh('div', { className: "lc-about-words policy-body", style: { padding: "12px 16px 4px" }, onClick: openWord, dangerouslySetInnerHTML: { __html: words } }) : null,
    // The app's own parts follow: this version, updates, what's new, known bugs.
    lh('h2', { id: "about-app", className: "lid-sub", style: { padding: "12px 16px 0" } }, "This version of Looscid"),
    // Round 6: one About page. The version is itself the disclosure button.
    lh('div', { className: "lc-about-top", style: { padding: "12px 16px 4px" } },
      lh('button', { type: "button", id: "about-version", className: "lc-acc-btn", "aria-label": flagsDemo ? lcCodenameLabel() + ", flags on" : undefined, "aria-expanded": vOpen ? "true" : "false", "aria-controls": "about-version-p", onClick: onVersion },
        lh('span', null, lcCodenameLabel()), lh('span', { className: "msec-toggle-ic" + (vOpen ? " open" : ""), "aria-hidden": "true" }, "\u203a")),
      lh('div', { id: "about-version-p", hidden: !vOpen, className: "lc-acc-p" }, vOpen ? lh(React.Fragment, null,
        lh('p', { className: "lid-help", id: "about-codename" }, "Codename " + Looscid.LOOSCID_CODENAME),
        lh('p', { className: "lid-help" }, LOOSCID_FEATURE_BUILDS + " feature updates"),
        lh('p', { className: "lid-help" }, LOOSCID_FIXES + " fixes"),
        lh('p', { className: "lid-help" }, LOOSCID_BUILD + " builds, " + LOOSCID_FEATURE_BUILDS + " without fix updates"),
        rel ? lh('p', { className: "lid-help" }, "Released " + rel) : null,
        lh('h3', { id: "about-history-h", className: "lid-sub" }, "Version history"),
        lh('ul', { className: "lid-help lc-history", "aria-labelledby": "about-history-h", style: { paddingLeft: 22, margin: "6px 0" } }, LC_VERSION_HISTORY.map(function (v) {
          return lh('li', { key: v.build }, lh('p', { style: { margin: "4px 0", fontWeight: 700 } }, lcCodenamed(v.codename, lcOldVersion(v.version, v.build))),
            lh('p', { style: { margin: "2px 0" } }, "Released " + lcReleasedText(v.released)),
            lh('ul', { style: { paddingLeft: 18 } }, v.notes.map(function (n, i) { return lh('li', { key: i }, n); })));
        }))) : null),
      lh('p', { className: "lid-help lc-slogan" }, LOOSCID_SLOGAN), // Round 7.39: "Just Dream", no period
      // Nov 9 2026 (Carter approved item 2): Check for updates and its automatic switch live in General, Updates. About keeps
      // the version and one real link there, so they're never 2 copies.
      lh('p', { className: "lid-help", id: "about-upd-line" }, lh('a', { className: "lc-link", id: "about-check", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_updates") : "#"),
        onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_updates"); setTimeout(function () { const b = document.getElementById("upd-check"); if (b) b.focus(); }, 450); } }, "Check for updates"), auto ? ". Looscid checks on its own when it opens." : "."),
      devOn ? lh('button', { type: "button", id: "about-dev", className: "btn bgb lc-big", style: { width: "100%", marginTop: 8 }, onClick: function () { navigate("settings_dev"); } }, "Dev menu") : null),
    lh('section', { "aria-label": "More about Looscid", style: { padding: "8px 16px 12px" } },
      // Nov 8 2026: the old About words (the lead, Our story, Find Looscid) are replaced by the About Looscid words at the top.
      // Round 6.6 (2three1y 5:24 and 5:25 PM): everything that was in More's About submenu is on this one page.
      // Terms, Privacy, Community rules and the license are under Legal.
      lh('ul', { className: "mlist", "aria-label": "Feedback, legal and the welcome intro" },
        [["feedback", "Send Feedback"], ["legal", "Legal"], ["intro", "Welcome intro"]].map(function (x) {
          return lh('li', { key: x[0], className: "mli" }, lh('button', { type: "button", id: "about-btn-" + x[0], className: "btn bgb lc-big", style: { width: "100%", marginTop: 8 }, onClick: function () { navigate(x[0]); } }, x[1]));
        }))),
    lh('section', { "aria-labelledby": "about-bugs", style: { padding: "0 16px 12px" } },
      lh('h2', { id: "about-bugs", className: "lid-sub" }, "Known bugs"),
      lh('p', { className: "lid-help" }, "The honest list. If you find something that isn't here, please tell me."),
      lh('ul', { className: "lid-help", id: "about-bugs-list", style: { paddingLeft: 22, margin: "6px 0" } }, LC_KNOWN_BUGS.map(function (t, i) { return lh('li', { key: i }, t); })),
      lh('ul', { className: "mlist", "aria-label": "Report a bug" },
        lh('li', { className: "mli" }, lh(LcBugLink, { id: "about-report-bug" })),
        lh('li', { className: "mli" }, lh('a', { id: "about-discord", className: "lc-link", href: LC_DISCORD_URL, target: "_blank", rel: "noopener noreferrer" }, "Or tell me on the Looscid Discord")))),
    lh('section', { "aria-labelledby": "about-purpose", style: { padding: "0 16px 12px" } },
      lh('h2', { id: "about-purpose", className: "lid-sub" }, "What Looscid is"),
      lh('p', { className: "lid-help" }, "A decentralized, free, open source and accessible everything app. I made it to:"),
      lh('ol', { className: "lid-help", style: { paddingLeft: 22, margin: "6px 0" } },
        lh('li', null, "Give people a more decentralized experience, away from Big Tech."),
        lh('li', null, "Show that everything can be accessible for anyone."),
        lh('li', null, "Give you control and privacy.")),
      lh('p', { className: "lid-help" }, "Your LooscidID is made on this device the first time you open Looscid, with no phone number or email. Add login methods any time: Nostr, Mastodon and the fediverse, Bluesky, Funkwhale or Hubzilla. What I plan next is listed in Settings, General, Labs.")),
    lh(AboutLooscidMore, null),
    lh('section', { "aria-labelledby": "about-nexos", style: { padding: "0 16px 12px" } },
      lh('h2', { id: "about-nexos", className: "lid-sub" }, "Looscid OS"),
      lh('p', { className: "lid-help" }, "Looscid OS is the operating system side of Looscid: Insomnia, Memeprojects, Easyconvert, Desktop, Kernel, the Looscid terminal and the Looscid App Store. It started as NexOS, my operating system project, which keeps its own repository."),
      lh('ul', { className: "lid-help", style: { paddingLeft: 22, margin: "6px 0" } }, link("https://github.com/2three1y/nexos", "NexOS on GitHub")),
      lh('button', { type: "button", className: "btn bgb lc-big", style: { width: "100%", marginTop: 8 }, onClick: function () { navigate("nexos_apps"); } }, "Apps")));
}
function MorePage({navigate, cherryCtx, authUser}) {
  const isGuest = !authUser || authUser.isGuest || authUser.uid==="guest";

  if (isGuest) return (
    React.createElement('div', {className:"pg"},
      React.createElement('div', {className:"hdr"},
        React.createElement('div', {style:{padding:"48px 16px 16px"}},
          React.createElement('h1', {className:"htit", tabIndex:-1}, "More")
        )
      ),
      React.createElement('div', {style:{padding:"24px 16px",display:"flex",flexDirection:"column",gap:12}},
        React.createElement('div', {style:{padding:"20px",background:"linear-gradient(135deg,rgba(109,40,217,.1),rgba(147,51,234,.05))",border:"1px solid rgba(168,85,247,.2)",borderRadius:16,textAlign:"center"}},
          React.createElement('div', {style:{fontSize:44,marginBottom:12}}, "Guest Mode"),
          React.createElement('div', {style:{fontFamily:"\"Looscid Unspeakable\",'DM Serif Display',Georgia,serif",fontSize:20,marginBottom:8}}, "You are in Guest Mode"),
          React.createElement('p', {style:{fontSize:13,color:"var(--tx2)",lineHeight:1.7,marginBottom:20}}, "Create a free LooscidID to share Dreams, follow Dreamors, get notifications and make the app yours."),
          React.createElement('button', {className:"btn bp",style:{width:"100%",padding:13,fontSize:14,marginBottom:10},onClick:()=>navigate("login"),"aria-label":"Create a LooscidID"}, "Create a LooscidID"),
          React.createElement('button', {className:"btn bgb",style:{width:"100%",padding:11,fontSize:13},onClick:()=>navigate("login"),"aria-label":"Login to your LooscidID"}, "Login")
        ),
        React.createElement('button', {className:"snav",onClick:()=>navigate("settings_accessibility"),"aria-label":"Accessibility settings"},
          React.createElement('div', {className:"snav-l"},
            React.createElement('div', {className:"snav-ic",style:{background:"rgba(180,83,9,.15)",fontSize:17}}, "Accessibility"),
            React.createElement('div', null,
              React.createElement('div', {className:"snav-title"}, "Accessibility"),
              React.createElement('div', {className:"snav-sub"}, "Font size, contrast, motion")
            )
          ),
          React.createElement(Ic.Chv, {style:{width:16,height:16,color:"var(--tx3)"}})
        ),
        React.createElement('button', {className:"snav",onClick:()=>navigate("terms"),"aria-label":"Terms"},
          React.createElement('div', {className:"snav-l"},
            React.createElement('div', {className:"snav-ic",style:{background:"rgba(55,65,81,.15)",fontSize:17}}, "Terms"),
            React.createElement('div', null,
              React.createElement('div', {className:"snav-title"}, "Terms"),
              React.createElement('div', {className:"snav-sub"}, "Terms and privacy policy")
            )
          ),
          React.createElement(Ic.Chv, {style:{width:16,height:16,color:"var(--tx3)"}})
        )
      )
    )
  );

  return (
    React.createElement('div', { className: "pg",}
      , React.createElement('div', { className: "hdr",}
        , React.createElement('div', { style: {padding:"48px 16px 12px"},}, React.createElement('h1', { className: "htit", tabIndex:-1,}, "More"))
      )
      , React.createElement('div', { style: {padding:"12px 16px 0"},}
        , React.createElement('div', { style: {display:"flex",alignItems:"center",gap:12,padding:"14px 0",borderBottom:"1px solid var(--bd)",cursor:"pointer"}, role: "button", tabIndex: 0, onClick: ()=>navigate("profile"), 'aria-label': "View your profile"  ,}
          , React.createElement('div', { style: {position:"relative"},}
            , React.createElement(Av, { user: ME, size: 48,})
          )
          , React.createElement('div', { style: {flex:1},}
            , React.createElement('div', { style: {fontWeight:700,fontSize:15,display:"flex",alignItems:"center",gap:6},}, ME.name)
            , React.createElement('div', { style: {fontSize:12,color:"var(--tx3)"},}, ME.handle)
            , (!authUser || authUser.uid === "guest" || authUser.isGuest) && (
              React.createElement('div', { style: {fontSize:10,fontWeight:700,color:"var(--ac3)",background:"rgba(109,40,217,.15)",borderRadius:20,padding:"2px 8px",marginTop:3,display:"inline-block"},}, "GUEST MODE"

              )
            )
          )
          , React.createElement(Ic.Chv, { style: {width:16,height:16,color:"var(--tx3)"},})
        )
      )
      , React.createElement('div', { style: {marginTop:8},}
        , lh('ul', { className: "mlist more-items", role: "list", style: { listStyle: "none", margin: 0, padding: 0 } }, [
          {icon:"Cherry",l:"Cherry",sub:"Cherry - DO IT YOUR WAY",a:()=>navigate("cherry"),color:"#6d28d9"},
          {icon:"Drafts",l:"Drafts",sub:"Your saved Dream drafts",a:()=>navigate("drafts"),color:"#374151"},
          authUser && (authUser.isGuest || authUser.uid==="guest")
            ? {icon:"Login",l:"Login or create a LooscidID",sub:"Get a LooscidID",a:()=>navigate("login"),color:"#6d28d9"}
            : {icon:"LooscidID",l:"LooscidID",sub:(Looscid.LC_LID_DESC || "Profile, Bridges, Rem and your data"),a:()=>navigate("settings_account"),color:"#6d28d9"},
          {icon:"Settings",l:"Settings",sub:"LooscidID, privacy, accessibility",a:()=>navigate("settings"),color:"#374151"},
          {icon:"Send Feedback",l:"Send Feedback",sub:"Help us improve Looscid",a:()=>navigate("feedback"),color:"#0e7490"},
        ].map(item => (
          // Part 32: each More item is one plain button in a list item; no heading role anywhere inside it.
          lh('li', { key: item.l },
          React.createElement('button', { className: "snav", type: "button", onClick: item.a, 'aria-label': item.l,}
            , React.createElement('div', { className: "snav-l",}
              , React.createElement('div', { className: "snav-ic", style: {background:item.color+"22",fontSize:17}, "aria-hidden": "true"}, item.icon)
              , React.createElement('div', null, React.createElement('div', { className: "snav-title",}, item.l), React.createElement('div', { className: "snav-sub",}, item.sub))
            )
            , React.createElement(Ic.Chv, { style: {width:16,height:16,color:"var(--tx3)"}, "aria-hidden": "true"})
          ))
        )))
        , lh(MoreAppsGroup, { navigate: navigate })
      )
    )
  );
}
// More screen: Apps, in the same collapsible group as the main menu (msec-toggle disclosure). Round 6: was "NexOS features".
function MoreAppsGroup({ navigate }) {
  const [open, setOpen] = useState(false);
  const tRef = useRef(null);
  const onKey = function (e) { if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); if (tRef.current) tRef.current.focus(); } };
  return lh('div', { className: "more-apps", onKeyDown: onKey, style: { marginTop: 8 } },
    // Part 32 (2three1y, Oct 12: "Remove the headings on every button in the More tab"): the Apps toggle is a plain
    // button now, not a button inside a heading, so VoiceOver reads just "Apps, button, collapsed".
    lh('div', { className: "msec-hdr", style: { padding: 0 } },
      lh('button', { id: "more-apps-toggle", ref: tRef, type: "button", className: "msec-toggle", "aria-expanded": open ? "true" : "false", "aria-controls": "more-apps-body",
          onClick: function () { setOpen(!open); } },
        lh('span', { style: { display: "flex", alignItems: "center", gap: 7 } }, lh('span', null, "Apps")),
        lh('span', { className: "msec-toggle-ic" + (open ? " open" : ""), "aria-hidden": "true" }, "\u203a"))),
    lh('div', { id: "more-apps-body", className: "msec-body", hidden: !open },
      lh('ul', { className: "mlist", role: "list" }, lcAppItems().map(function (it) {
        return lh('li', { key: it.id, className: "mli" },
          lh('button', { id: "more-apps-" + it.id, type: "button", className: "mitem", onClick: function () { it.go(navigate); } },
            lh('span', { className: "mitem-lbl" }, it.l),
            lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true" })),
          lcSubLine("more-apps-" + it.id + "-d", it.sub),
          Looscid.LcLikeBtn ? lh(Looscid.LcLikeBtn, { k: "app", id: it.id, name: it.l, className: "btn bgb lc-btn lc-like-btn lc-mli-like" }) : null);
      }))));
}
function FeedbackPage({navigate}) {
  const [category, setCategory] = useState("general");
  const [txt, setTxt] = useState("");
  const cats = [
    {id:"general",name:"General feedback"},
    {id:"bug",name:"Bug report"},
    {id:"feature",name:"Feature request"},
    {id:"access",name:"Accessibility"},
  ];
  // Real, not a fake "received" screen: it opens a new GitHub issue on Looscid/Looscid with your words filled in.
  const url = function () { const c = cats.find(function (x) { return x.id === category; }).name; return "https://github.com/Looscid/Looscid/issues/new?title=" + encodeURIComponent(c + ": " + txt.trim().split("\n")[0].slice(0, 70)) + "&body=" + encodeURIComponent(txt.trim() + "\n\n" + lcCodenamed(Looscid.LOOSCID_CODENAME, "Looscid " + LOOSCID_VERSION) + ", " + lcBrowserName()); };
  return lh('div', { className: "pg" },
    lh(BackHeader, { title: "Send Feedback", onBack: function () { navigate("settings"); } }),
    lh('div', { style: { padding: "16px 16px 32px", display: "flex", flexDirection: "column", gap: 14 } },
      lh('p', { className: "lc-desc", style: { margin: 0 } }, "Feedback goes to Looscid's public GitHub page as a new issue, so everyone can follow it. GitHub asks you to log in there. You can also mention @Looscid on X."),
      lh(LcMenu, { id: "fb-cat", label: "Category", value: category, items: cats, onSelect: setCategory }),
      lh('label', { htmlFor: "fb-txt", className: "lmenu-label" }, "Your feedback"),
      lh('textarea', { id: "fb-txt", className: "inp", style: { minHeight: 140, lineHeight: 1.6, fontSize: 16 }, value: txt, onChange: function (e) { setTxt(e.target.value); } }),
      lh('button', { type: "button", className: "btn bp", style: { width: "100%", padding: 13, fontSize: 16 }, "aria-disabled": txt.trim().length < 5 ? "true" : undefined,
        onClick: function () { if (txt.trim().length < 5) { announce("Write your feedback first, at least 5 characters."); return; } window.open(url(), "_blank", "noopener"); announce("Opened GitHub in a new tab with your feedback filled in."); } }, "Open it on GitHub")));
}
function PolicyPage({title, content, navigate, back}) {
  return (
    React.createElement('div', { className: "pg",}
      , React.createElement(BackHeader, { title: title, onBack: ()=>navigate(back||"settings"),})
      , React.createElement('div', { className: "policy-body", onClick:e=>{const a=e.target.closest('a[data-policy-link]');if(a){e.preventDefault();navigate(a.dataset.policyLink);}}, dangerouslySetInnerHTML: {__html:content},})
    )
  );
}
/* --- HOUR STORY PAGE ----------------------------------------------------- */
function HourStoryPage({ navigate, back }) {
  return (
    React.createElement('div', { className: "pg",}
      , React.createElement(BackHeader, { title: "Our Story", onBack: ()=>navigate(back||"more"),})
      , React.createElement('div', { style: {padding:"24px 20px 48px"},}

        // Hero
        , React.createElement('div', { style: {textAlign:"center",marginBottom:32,padding:"0 8px"},}
          , React.createElement('div', { style: {fontSize:56,marginBottom:12,'aria-hidden':"true"},}, "🌙")
          // Nov 7 2026 (Carter said yes): one h1 per view. BackHeader's "Our Story" is the h1, so the big "Looscid" title is
          // a paragraph that looks the same.
          , React.createElement('p', { style: {margin:0,fontWeight:700,fontFamily:"\"Looscid Unspeakable\",'DM Serif Display',Georgia,serif",fontSize:26,lineHeight:1.3,
              background:"linear-gradient(135deg,var(--ac4),var(--ac3))",
              WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",
              marginBottom:12},}, "Looscid")
          , React.createElement('p', { style: {fontSize:15,color:"var(--tx2)",lineHeight:1.75},},
            "A social platform built by one person, with one goal: to give you a space that actually belongs to you."
          )
        )

        // Story sections
        , React.createElement('div', { style: {display:"flex",flexDirection:"column",gap:28},}

          , React.createElement('section', { 'aria-label': "How it started",}
            , React.createElement('h2', { style: {fontFamily:"\"Looscid Unspeakable\",'DM Serif Display',Georgia,serif",fontSize:20,color:"var(--tx)",marginBottom:10},}, "How it started")
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8},},
              "Looscid started as my late-night idea. Not a business plan. Not a pitch deck. Just a feeling that the internet needed a place that was quieter, kinder, and more yours."
            )
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8,marginTop:10},},
              "I built it from scratch, one screen at a time, one feature at a time, because I wanted something that did not exist yet. A place where accessibility was not an afterthought. Where you were not the product. Where there were no ads telling you what to want."
            )
          )

          , React.createElement('div', { style: {height:1,background:"var(--bd)",'aria-hidden':"true"},})

          , React.createElement('section', { 'aria-label': "What we believe",}
            , React.createElement('h2', { style: {fontFamily:"\"Looscid Unspeakable\",'DM Serif Display',Georgia,serif",fontSize:20,color:"var(--tx)",marginBottom:10},}, "What we believe")
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8},},
              "We believe the best social platforms feel like journals, not stadiums. We believe people deserve tools that work for them — not against them. We believe accessibility is not a feature, it is a right."
            )
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8,marginTop:10},},
              "Looscid is free. It will stay free. Not free-with-ads free. Actually free. Because we think that is just how it should be."
            )
          )

          , React.createElement('div', { style: {height:1,background:"var(--bd)",'aria-hidden':"true"},})

          , React.createElement('section', { 'aria-label': "Built in the open",}
            , React.createElement('h2', { style: {fontFamily:"\"Looscid Unspeakable\",'DM Serif Display',Georgia,serif",fontSize:20,color:"var(--tx)",marginBottom:10},}, "Built in the open")
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8},},
              "This app was built transparently — with Claude as a development partner, documented in the open, and released as open source. Anyone can read the code, fork it, build on top of it. That is intentional. We want this to belong to everyone."
            )
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8,marginTop:10},},
              "You can find the source code at github.com/Looscid/Looscid. If you want to contribute, improve it, or just see how it was made, it is all there."
            )
          )

          , React.createElement('div', { style: {height:1,background:"var(--bd)",'aria-hidden':"true"},})

          , React.createElement('section', { 'aria-label': "To you",}
            , React.createElement('h2', { style: {fontFamily:"\"Looscid Unspeakable\",'DM Serif Display',Georgia,serif",fontSize:20,color:"var(--tx)",marginBottom:10},}, "To you")
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8},},
              "If you are reading this, you are part of it. You are not a user number in a database. You are a Dreamor — and this place is yours as much as it is anyone's."
            )
            , React.createElement('p', { style: {fontSize:14,color:"var(--tx2)",lineHeight:1.8,marginTop:10},},
              "Dream something. Follow someone interesting. Come back tomorrow. Bring a friend. That is all we ask."
            )
            , React.createElement('p', { style: {fontSize:15,color:"var(--ac3)",fontStyle:"italic",lineHeight:1.8,marginTop:14},},
              "Thank you for being here. Seriously."
            )
          )

          // Mission statement
          , React.createElement('div', { style: {background:"linear-gradient(135deg,rgba(109,40,217,.1),rgba(147,51,234,.05))",border:"1px solid rgba(168,85,247,.2)",borderRadius:16,padding:"20px 18px",textAlign:"center"},}
            , React.createElement('div', { style: {fontSize:28,marginBottom:10,'aria-hidden':"true"},}, "🌙")
            , React.createElement('p', { style: {fontFamily:"\"Looscid Unspeakable\",'DM Serif Display',Georgia,serif",fontSize:17,color:"var(--tx)",lineHeight:1.6,fontStyle:"italic"},},
              "'A platform that puts the Dreamor first. Free, accessible, and always yours.'"
            )
            , React.createElement('p', { style: {fontSize:11,color:"var(--tx3)",marginTop:8},}, "Looscid mission statement")
          )

          // Social links
          , React.createElement('div', { style: {display:"flex",flexDirection:"column",gap:10},}
            , React.createElement('div', { style: {fontSize:13,fontWeight:700,color:"var(--tx3)",textTransform:"uppercase",letterSpacing:".07em"},}, "Find us")
            , [
              {icon:"Looscid on X",label:"Looscid on X",sub:"@Looscid",a:()=>window.open("https://x.com/Looscid","_blank","noopener")},
              {icon:"Source code on GitHub",label:"Source code on GitHub",sub:"Looscid/Looscid",a:()=>window.open("https://github.com/Looscid/Looscid","_blank","noopener")},
            ].map(item =>
              React.createElement('button', { key: item.label, className: "snav", onClick: item.a, 'aria-label': item.label,}
                , React.createElement('div', { className: "snav-l",}
                  , React.createElement('div', { className: "snav-ic", style: {background:"var(--sf2)",fontSize:17},}, item.icon)
                  , React.createElement('div', null,
                    React.createElement('div', { className: "snav-title",}, item.label),
                    React.createElement('div', { className: "snav-sub",}, item.sub)
                  )
                )
                , React.createElement(Ic.Chv, {style:{width:16,height:16,color:"var(--tx3)"}})
              )
            )
          )
        )
      )
    )
  );
}
function normalizeUrl(v) {
  v = (v || "").trim();
  if (!v) return "";
  if (!/^https?:\/\//i.test(v)) v = "https://" + v;
  try { const u = new URL(v); if (u.protocol !== "https:" && u.protocol !== "http:") return null; if (!u.hostname.includes(".")) return null; return u.href; } catch (e) { return null; }
}
const PROFILE_FIELDS = [
  { key: "name", label: "Name", heading: "Change name", help: "Change the name that shows on your profile.",
    get: function (p) { return p.displayName || ""; }, max: 40, autoComplete: "name",
    toPatch: function (v) { v = sanitizeInput(v); if (!v) return { error: "Your name can't be empty." }; return { patch: { displayName: lcCap(v, "name") } }; } },
  { key: "username", label: "Username", heading: "Change username", help: "Change the username connected with your LooscidID. This also changes how Dreamors @mention you.",
    get: function (p) { return (p.handle || "").replace(/^@/, ""); }, show: function (p) { return p.handle || ""; }, max: 30, prefix: "@", autoComplete: "username",
    toPatch: function (v) { v = (v || "").trim().replace(/^@+/, "").toLowerCase(); const um = lcLimit("username"); if (v.length < 3 || v.length > um || !/^[a-z0-9_]+$/.test(v)) return { error: "Use 3 to " + um + " letters, numbers or underscores." }; return { patch: { handle: "@" + v } }; } },
  // Part 35 (2three1y, Oct 12 4:43 PM): no length limit on the bio, because it can hold Markdown and code. Its text is
  // kept as you wrote it (only trimmed); it is shown through lcMarkdown, which never treats it as HTML.
  { key: "bio", label: "Bio", heading: "Change bio", help: "About you, as long as you like. Markdown works: # headings, - lists, [links](https://example.com), **bold**, *italic*, `code` and ``` code blocks.",
    get: function (p) { return p.bio || ""; }, multiline: true,
    toPatch: function (v) { return { patch: { bio: lcCap(String(v || "").trim(), "bio") } }; } },
  { key: "website", label: "Website", heading: "Change website", help: "Add your website. Leave the box empty to remove it.",
    get: function (p) { return p.website || ""; }, max: 200, type: "url", autoComplete: "url",
    toPatch: function (v) { const u = normalizeUrl(v); if (u === null) return { error: "That doesn't look like a web address. Try something like example.com." }; return { patch: { website: u } }; } },
  { key: "links", label: "Social links", heading: "Change social links", help: "Add your Mastodon, Bluesky, Nostr, GitHub, YouTube or any other profile.",
    get: function (p) { return p.links || []; }, show: function (p) { const n = (p.links || []).length; return n ? Looscid.fmt(n) + (n === 1 ? " link" : " links") : ""; } },
];
Looscid.PROFILE_FIELDS = PROFILE_FIELDS;
function fieldValueText(f, p) { const v = f.show ? f.show(p) : f.get(p); return v ? String(v) : "Not set"; }
function ProfileInfoList({ profile, onOpen, saved, onView }) {
  return lh(React.Fragment, null,
    saved && lh('p', { className: "lid-saved" }, "Profile saved. ",
      lh('a', { href: "#profile", onClick: function (e) { e.preventDefault(); onView(); } }, "View")),
    lh('ul', { className: "lid-list", 'aria-label': "Your info" },
      PROFILE_FIELDS.map(function (f) {
        return lh('li', { key: f.key },
          lh('a', { href: "#change-" + f.key, id: "pf-link-" + f.key, className: "lid-field", // Nov 9 2026: named by its visible label and value (no aria-label on links)
              onClick: function (e) { e.preventDefault(); onOpen(f.key); } },
            lh('span', { className: "lid-field-l" }, f.label), " ",
            lh('span', { className: "lid-field-v" }, fieldValueText(f, profile)),
            lh(Ic.Chv, { style: { width: 16, height: 16, color: "var(--tx2)", flexShrink: 0 }, 'aria-hidden': "true" })));
      }))
  );
}
function ChangeInfoScreen({ field, profile, onSave, onClose }) {
  const isLinks = field.key === "links";
  const [val, setVal] = useState(isLinks ? "" : field.get(profile));
  const [links, setLinks] = useState(isLinks ? (profile.links || []).slice() : []);
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [err, setErr] = useState("");
  const headRef = useRef(null);
  useEffect(function () { if (headRef.current) headRef.current.focus(); }, []);
  // Part 35 (2three1y, Oct 12 4:43 PM): Save stays dimmed (aria-disabled, so VoiceOver still finds it) until something
  // really changed, and dims again if the change is undone. Enter and Save both check it.
  const sameLinks = function (a, b) { return JSON.stringify(a || []) === JSON.stringify(b || []); };
  const changed = isLinks ? (!sameLinks(links, profile.links) || !!linkName.trim() || !!linkUrl.trim()) : String(val) !== String(field.get(profile));
  const save = function () {
    if (!changed) { announce("Nothing to save yet. Change something first."); return; }
    if (isLinks) {
      let list = links;
      if (linkName.trim() || linkUrl.trim()) { const added = addLink(true); if (!added) return; list = added; }
      onSave({ links: list });
      return;
    }
    const r = field.toPatch(val);
    if (r.error) { setErr(r.error); announce(r.error); return; }
    onSave(r.patch);
  };
  const addLink = function (quiet) {
    const n = sanitizeInput(linkName || ""); const u = normalizeUrl(linkUrl);
    if (!n) { setErr("Give the link a name, like Mastodon."); announce("Give the link a name, like Mastodon."); return null; }
    if (!u) { setErr("Add a web address for " + n + "."); announce("Add a web address for " + n + "."); return null; }
    if (links.length >= 10) { setErr("You can add up to 10 links."); announce("You can add up to 10 links."); return null; }
    const next = links.concat([{ name: lcCap(n, "linkName"), url: u }]);
    setLinks(next); setLinkName(""); setLinkUrl(""); setErr("");
    if (!quiet) announce(n + " link added. Press Save to keep it.");
    return next;
  };
  const enterRef = useEnterSubmit(save);
  const nameRef = useEnterSubmit(function () { addLink(false); });
  const urlRef = useEnterSubmit(function () { addLink(false); });
  const inputId = "lid-edit-" + field.key;
  return lh('div', { className: "pg lid-screen", role: "region", 'aria-labelledby': "lid-h-" + field.key,
      onKeyDown: function (e) { if (e.key === "Escape") { e.preventDefault(); onClose(); } } },
    lh('div', { className: "hdr" }, lh('div', { className: "hdr-row" },
      lh('h1', { className: "hdr-title", id: "lid-h-" + field.key, tabIndex: -1, ref: headRef }, field.heading))),
    lh('form', { className: "lid-form", noValidate: true, onSubmit: function (e) { e.preventDefault(); save(); } },
      lh('p', { className: "lid-help", id: inputId + "-help" }, field.help),
      !isLinks && lh('label', { htmlFor: inputId, className: "lid-label" }, field.label),
      !isLinks && lh('div', { className: "lid-inwrap" },
        field.prefix && lh('span', { className: "lid-prefix", 'aria-hidden': "true" }, field.prefix),
        field.multiline
          ? lh('textarea', { id: inputId, className: "inp lid-textarea", rows: 8, value: val, autoComplete: "off", spellCheck: true, 'aria-invalid': err ? "true" : undefined,
              onChange: function (e) { setVal(e.target.value); if (err) setErr(""); } })
          : lh('input', { id: inputId, ref: enterRef, className: "inp", type: field.type === "url" ? "url" : "text", value: val, maxLength: field.max ? lcMax(field.key) : undefined,
          autoComplete: field.autoComplete || "off", 'aria-invalid': err ? "true" : undefined,
          enterKeyHint: "done", onChange: function (e) { setVal(e.target.value); if (err) setErr(""); } })),
      isLinks && lh(React.Fragment, null,
        lh('h2', { className: "lid-sub" }, "Your links"),
        links.length === 0 ? lh('p', { className: "lid-help" }, "No links yet.") :
          lh('ul', { className: "lid-links", 'aria-label': "Your links" }, links.map(function (l, i) {
            return lh('li', { key: i },
              lh('span', null, l.name, " ", lh('span', { className: "lid-field-v" }, l.url)),
              lh('button', { type: "button", className: "btn bgb", 'aria-label': "Remove " + l.name + " link",
                onClick: function () { setLinks(links.filter(function (_, j) { return j !== i; })); announce(l.name + " link removed. Press Save to keep this change."); } }, "Remove"));
          })),
        lh('h2', { className: "lid-sub" }, "Add a link"),
        lh('label', { htmlFor: "lid-link-name", className: "lid-label" }, "Link name"),
        lh('input', { id: "lid-link-name", ref: nameRef, className: "inp", type: "text", value: linkName, maxLength: lcMax("linkName"), placeholder: "Mastodon", enterKeyHint: "next",
          onChange: function (e) { setLinkName(e.target.value); if (err) setErr(""); } }),
        lh('label', { htmlFor: "lid-link-url", className: "lid-label" }, "URL"),
        lh('input', { id: "lid-link-url", ref: urlRef, className: "inp", type: "url", value: linkUrl, maxLength: lcMax("linkUrl"), placeholder: "https://", enterKeyHint: "done",
          onChange: function (e) { setLinkUrl(e.target.value); if (err) setErr(""); } }),
        lh('button', { type: "button", className: "btn bgb lid-addlink", onClick: function () { addLink(false); } }, "Add link")),
      err && lh('p', { className: "lid-err", id: inputId + "-err" }, err),
      lh('div', { className: "lid-actions" },
        lh('button', { type: "submit", className: "btn bp" + (changed ? "" : " lc-dim"), "aria-disabled": changed ? undefined : "true" }, "Save"),
        lh('button', Object.assign({ type: "button", className: "btn bgb", onClick: onClose }, lcCloseProps(field.label ? field.label + " editor" : "editor")), "Close")))
  );
}
/* --- Edit profile, X style (Nov 1 2026, Carter: "Profile editing needs some work. Copy Benji Taylor's idea for X") ----
   Benji Taylor (X's head of design) refined X's profiles (Jul 2026: the header shows whole, nothing cropped) and showed X's
   new web profile editor (Oct 30 2026: "see how your profile will look to others before you hit save"). This is that idea,
   written fresh for Looscid (no X code or images): ONE sheet with every field, Close on the left, the "Edit profile" heading
   (focus lands on it), Save on the right, and two views, Edit and Preview. Edit has a live header (color banner, avatar,
   name, @username) that changes as you type, the avatar color, then Name, Username, Bio, Website and Social links in one
   card. Preview shows your profile the way other Dreamors will see it, before anything is saved. Save keeps every change
   at once (it stays dimmed until something changed); Close with changes asks "Discard changes?" first. Storage is the same
   local profile as before (displayName, handle, bio, website, links, color); nothing is sent anywhere. */
const LC_PE_COLORS = [["#6d28d9", "Purple"], ["#2563eb", "Blue"], ["#0e7490", "Teal"], ["#15803d", "Green"], ["#c2410c", "Orange"], ["#b91c1c", "Red"], ["#be185d", "Pink"], ["#475569", "Graphite"]];
function lcPeInitials(n) { return String(n || "").split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase() || "D"; }
function LcProfileEditor({ profile, focusKey, onSave, onClose }) {
  const p = profile || {};
  const orig = useRef({ name: p.displayName || p.name || "", username: (p.handle || "").replace(/^@/, ""), bio: p.bio || "", website: p.website || "", links: (p.links || []).slice(), color: p.color || "#6d28d9" });
  const o = orig.current;
  const [d, setD] = useState(function () { return Object.assign({}, o, { links: o.links.slice() }); });
  const [view, setView] = useState("edit");
  const [errs, setErrs] = useState({});
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [ask, setAsk] = useState(false);
  const headRef = useRef(null);
  const set = function (k, v) { setD(function (x) { const n = Object.assign({}, x); n[k] = v; return n; }); if (errs[k]) setErrs(function (e) { const n = Object.assign({}, e); delete n[k]; return n; }); };
  useEffect(function () {
    // Nov 1 2026: "linkscard" (Edit links, from the Links sheet or Link settings) lands on the Social links heading.
    const el = focusKey && focusKey !== "all" ? document.getElementById(focusKey === "linkscard" ? "pe-links-h" : focusKey === "links" ? "pe-link-name" : "pe-" + focusKey) : null;
    if (el && focusKey === "linkscard" && el.scrollIntoView) el.scrollIntoView({ block: "start" });
    if (el) el.focus(); else if (headRef.current) headRef.current.focus();
  }, []);
  const linksChanged = JSON.stringify(d.links) !== JSON.stringify(o.links);
  const changed = d.name !== o.name || d.username !== o.username || d.bio !== o.bio || d.website !== o.website || d.color !== o.color || linksChanged || !!linkName.trim() || !!linkUrl.trim();
  const addLink = function (quiet) {
    const n = sanitizeInput(linkName || ""), u = normalizeUrl(linkUrl);
    let m = "";
    if (!n) m = "Give the link a name, like Mastodon."; else if (!u) m = "Add a web address for " + n + "."; else if (d.links.length >= 10) m = "You can add up to 10 links.";
    if (m) { setErrs(function (e) { return Object.assign({}, e, { link: m }); }); announce(m); const f = document.getElementById(!n ? "pe-link-name" : "pe-link-url"); if (f) f.focus(); return null; }
    const next = d.links.concat([{ name: lcCap(n, "linkName"), url: u }]);
    set("links", next); setLinkName(""); setLinkUrl(""); setErrs(function (e) { const x = Object.assign({}, e); delete x.link; return x; });
    if (!quiet) announce(n + " link added. Save keeps it.");
    return next;
  };
  const F = {}; PROFILE_FIELDS.forEach(function (f) { F[f.key] = f; });
  const save = function () {
    if (!changed) { announce("Nothing to save yet. Change something first."); return; }
    const patch = {}, bad = {};
    if (d.name !== o.name) { const r = F.name.toPatch(d.name); if (r.error) bad.name = r.error; else Object.assign(patch, r.patch); }
    if (d.username !== o.username) { const r = F.username.toPatch(d.username); if (r.error) bad.username = r.error; else Object.assign(patch, r.patch); }
    if (d.bio !== o.bio) Object.assign(patch, F.bio.toPatch(d.bio).patch);
    if (d.website !== o.website) { const r = F.website.toPatch(d.website); if (r.error) bad.website = r.error; else Object.assign(patch, r.patch); }
    if (d.color !== o.color) patch.color = d.color;
    let links = d.links;
    if (linkName.trim() || linkUrl.trim()) { const added = addLink(true); if (!added) return; links = added; }
    if (JSON.stringify(links) !== JSON.stringify(o.links)) patch.links = links;
    const keys = Object.keys(bad);
    if (keys.length) {
      setErrs(bad); setView("edit");
      const first = ["name", "username", "website"].filter(function (k) { return bad[k]; })[0];
      announce(bad[first]);
      setTimeout(function () { const el = document.getElementById("pe-" + first); if (el) el.focus(); }, 30);
      return;
    }
    onSave(patch);
  };
  const close = function () { if (changed) { setAsk(true); return; } onClose(); };
  const showName = sanitizeInput(d.name || "") || "Dreamor";
  const showHandle = "@" + ((d.username || "").trim().replace(/^@+/, "").toLowerCase() || "dreamor");
  const draftUser = { name: showName, initials: lcPeInitials(showName), color: d.color };
  const colorName = (LC_PE_COLORS.find(function (c) { return c[0] === d.color; }) || [d.color, "Custom"])[1];
  const err = function (k) { return errs[k] ? lh('p', { className: "lc-pe-err", id: "pe-" + k + "-err" }, errs[k]) : null; };
  // No aria-describedby on these fields (Nov 1 2026, Carter: VoiceOver's description label is banned). Help and errors are plain text under each field.
  const nameRef = useEnterSubmit(save), userRef = useEnterSubmit(save), siteRef = useEnterSubmit(save);
  const lnRef = useEnterSubmit(function () { const u = document.getElementById("pe-link-url"); if (u && !linkUrl.trim()) u.focus(); else addLink(false); });
  const luRef = useEnterSubmit(function () { addLink(false); });
  const tabs = [["edit", "Edit"], ["preview", "Preview"]];
  const onTabKey = function (e) {
    const i = tabs.findIndex(function (t) { return t[0] === view; }); let n = null;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") n = (i + 1) % 2; else if (e.key === "Home") n = 0; else if (e.key === "End") n = 1;
    if (n === null) return; e.preventDefault(); setView(tabs[n][0]); setTimeout(function () { const b = document.getElementById("pe-tab-" + tabs[n][0]); if (b) b.focus(); }, 0);
  };
  // The live header: decoration only (the fields below and the Preview view say the same words to VoiceOver).
  const head = function (cls) {
    return lh('div', { className: "lc-pe-head " + (cls || ""), "aria-hidden": "true" },
      lh('div', { className: "lc-pe-banner", style: { background: "linear-gradient(135deg," + d.color + ",#a855f7)" } }),
      lh('div', { className: "lc-pe-avwrap" }, lh(Av, { user: draftUser, size: 84 })),
      lh('p', { className: "lc-pe-hname" }, showName),
      lh('p', { className: "lc-pe-hhandle" }, showHandle));
  };
  const editPanel = lh('form', { className: "lc-pe-form", noValidate: true, onSubmit: function (e) { e.preventDefault(); save(); } },
    head(),
    lh('fieldset', { className: "lc-pe-card lc-pe-colors" },
      lh('legend', { className: "lc-pe-legend" }, "Avatar color"),
      lh('div', { className: "lc-pe-swatches", role: "radiogroup", "aria-label": "Avatar color, " + colorName,
        onKeyDown: function (e) {
          const i = LC_PE_COLORS.findIndex(function (c) { return c[0] === d.color; }); let n = null;
          if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % LC_PE_COLORS.length; else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i + LC_PE_COLORS.length - 1) % LC_PE_COLORS.length;
          if (n === null) return; e.preventDefault(); set("color", LC_PE_COLORS[n][0]); setTimeout(function () { const b = document.getElementById("pe-color-" + n); if (b) b.focus(); }, 0);
        } },
        LC_PE_COLORS.map(function (c, i) {
          const on = d.color === c[0] || (i === 0 && !LC_PE_COLORS.some(function (x) { return x[0] === d.color; }));
          return lh('button', { key: c[0], type: "button", id: "pe-color-" + i, role: "radio", "aria-checked": on ? "true" : "false", "aria-label": c[1], tabIndex: on ? 0 : -1,
              className: "lc-pe-sw" + (on ? " on" : ""), style: { background: c[0] }, onClick: function () { set("color", c[0]); } },
            on ? lh('svg', { width: 16, height: 16, viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" }, lh('path', { d: "M5 12.5l4.5 4.5L19 7.5", fill: "none", stroke: "#fff", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" })) : null);
        }))),
    lh('div', { className: "lc-pe-card" },
      lh('div', { className: "lc-pe-row" },
        lh('div', { className: "lc-pe-lrow" }, lh('label', { htmlFor: "pe-name", className: "lc-pe-label" }, "Name"), lh('span', { className: "lc-pe-count", "aria-hidden": "true" }, d.name.length + (lcLimit("name") ? "/" + lcLimit("name") : ""))),
        lh('input', { id: "pe-name", ref: nameRef, className: "lc-pe-input", type: "text", value: d.name, maxLength: lcMax("name"), autoComplete: "name", enterKeyHint: "done", "aria-invalid": errs.name ? "true" : undefined,
          onChange: function (e) { set("name", e.target.value); } }),
        lh('p', { className: "sr-only", id: "pe-name-help" }, lcLimit("name") ? "Up to " + lcLimit("name") + " characters." : "No limit."), err("name")),
      lh('div', { className: "lc-pe-row" },
        lh('label', { htmlFor: "pe-username", className: "lc-pe-label" }, "Username"),
        lh('div', { className: "lc-pe-inwrap" }, lh('span', { className: "lc-pe-at", "aria-hidden": "true" }, "@"),
          lh('input', { id: "pe-username", ref: userRef, className: "lc-pe-input lc-pe-input-at", type: "text", value: d.username, maxLength: lcMax("username"), autoComplete: "username", autoCapitalize: "none", spellCheck: false, enterKeyHint: "done",
            "aria-invalid": errs.username ? "true" : undefined, onChange: function (e) { set("username", e.target.value); } })),
        lh('p', { className: "lc-pe-help", id: "pe-username-help" }, "Your LooscidID username. It's how Dreamors @mention you. 3 to " + lcLimit("username") + " letters, numbers or underscores."), err("username")),
      lh('div', { className: "lc-pe-row" },
        lh('label', { htmlFor: "pe-bio", className: "lc-pe-label" }, "Bio"),
        lh('textarea', { id: "pe-bio", className: "lc-pe-input lc-pe-bio", rows: 5, value: d.bio, maxLength: lcMax("bio"), autoComplete: "off", spellCheck: true, onChange: function (e) { set("bio", e.target.value); } }),
        lh('p', { className: "lc-pe-help", id: "pe-bio-help" }, "About you, as long as you like. Markdown works: **bold**, *italic*, [links](https://example.com), - lists and `code`.")),
      lh('div', { className: "lc-pe-row" },
        lh('label', { htmlFor: "pe-website", className: "lc-pe-label" }, "Website"),
        lh('input', { id: "pe-website", ref: siteRef, className: "lc-pe-input", type: "url", inputMode: "url", value: d.website, maxLength: lcMax("website"), autoComplete: "url", autoCapitalize: "none", spellCheck: false, enterKeyHint: "done", placeholder: "example.com",
          "aria-invalid": errs.website ? "true" : undefined, onChange: function (e) { set("website", e.target.value); } }), err("website"))),
    lh('section', { className: "lc-pe-card", "aria-labelledby": "pe-links-h" },
      lh('h2', { id: "pe-links-h", className: "lc-pe-h2", tabIndex: -1 }, "Social links"),
      lh('p', { className: "lc-pe-help" }, "Your Mastodon, Bluesky, Nostr, GitHub, YouTube or any other profile. Up to 10."),
      d.links.length ? lh('ul', { className: "lc-pe-links", "aria-label": "Your links" }, d.links.map(function (l, i) {
        return lh('li', { key: i + l.url, className: "lc-pe-link" },
          lh('span', { className: "lc-pe-link-t" }, lh('span', { className: "lc-pe-link-n" }, l.name), lh('span', { className: "lc-pe-link-u" }, lcLinkShow(l.url))),
          lh('button', { type: "button", id: "pe-link-rm-" + i, className: "lc-pe-rm", "aria-label": "Remove " + l.name + " link",
            onClick: function () { const next = d.links.filter(function (_, j) { return j !== i; }); set("links", next); announce(l.name + " link removed. Save keeps this change.");
              setTimeout(function () { const b = document.getElementById("pe-link-rm-" + Math.min(i, next.length - 1)) || document.getElementById("pe-link-name"); if (b) b.focus(); }, 30); } }, "Remove"));
      })) : lh('p', { className: "lc-pe-help" }, "No links yet."),
      lh('div', { className: "lc-pe-addlink" },
        lh('label', { htmlFor: "pe-link-name", className: "lc-pe-label" }, "Link name"),
        lh('input', { id: "pe-link-name", ref: lnRef, className: "lc-pe-input", type: "text", value: linkName, maxLength: lcMax("linkName"), placeholder: "Mastodon", enterKeyHint: "next", 
          onChange: function (e) { setLinkName(e.target.value); } }),
        lh('label', { htmlFor: "pe-link-url", className: "lc-pe-label" }, "Link address"),
        lh('input', { id: "pe-link-url", ref: luRef, className: "lc-pe-input", type: "url", inputMode: "url", value: linkUrl, maxLength: lcMax("linkUrl"), placeholder: "https://", autoCapitalize: "none", spellCheck: false, enterKeyHint: "done", 
          onChange: function (e) { setLinkUrl(e.target.value); } }),
        err("link"),
        lh('button', { type: "button", className: "lc-pe-add", onClick: function () { addLink(false); } }, "Add link"))));
  // Preview: your profile the way other Dreamors see it, with what you typed, before you save.
  // Nov 1 2026: Preview follows Link settings too (order, shown first, hidden), like the real profile.
  const pLinks = (lcLinkPrefs(p).who !== "everyone" ? [] : lcOwnLinksShown({ website: d.website, links: d.links, linkPrefs: p.linkPrefs })).map(function (l) { return l.site ? { name: "Website", url: normalizeUrl(d.website) || d.website.trim() } : l; });
  const previewPanel = lh('div', { className: "lc-pe-preview" },
    lh('p', { className: "lc-pe-note" }, changed ? "This is how other Dreamors will see your profile once you save." : "This is how other Dreamors see your profile."),
    lh('div', { className: "lc-pe-pcard" },
      head("lc-pe-head-p"),
      lh('h2', { className: "lc-pe-pname" }, lh('span', { className: "sr-only" }, "Preview: "), showName),
      lh('p', { className: "lc-pe-phandle" }, showHandle),
      // Same order as the profile itself: the Links row ("example.com and 3 more", Nov 1 2026), then the bio.
      pLinks.length ? lh('p', { className: "lc-prof-linksrow lc-pe-plinks" }, lh(Looscid.LcI27Glyph || "span", { g: "link", size: 15 }),
        lh('span', { className: "lc-prof-linksrow-t" }, lh('span', { className: "sr-only" }, "Links: "), lh('span', { className: "lc-prof-linksrow-u" }, (function (t) { return t.length > 32 ? t.slice(0, 30) + "\u2026" : t; })(lcLinkShow(pLinks[0].url))), pLinks.length > 1 ? " and " + (pLinks.length - 1) + " more" : null)) : null,
      d.bio.trim() ? lh('div', { className: "lc-prof-bio lc-pe-pbio" }, lcBioParas(d.bio.trim(), function () {})) : lh('p', { className: "lc-pe-help" }, "No bio yet.")));
  return lh('div', { className: "pg lc-i27 lc-pe", role: "region", "aria-labelledby": "pe-h1",
      onKeyDown: function (e) { if (e.key === "Escape" && !ask) { e.preventDefault(); close(); } } },
    lh('div', { className: "hdr lc-i27-hdr lc-pe-hdr" }, lh('div', { className: "hdr-row lc-i27-hrow" },
      lh('button', Object.assign({ type: "button", id: "pe-close", className: "bi lc-i27-back", onClick: close }, lcCloseProps("Edit profile")), lh(Looscid.LcI27Glyph, { g: "x", size: 18 })),
      lh('h1', { id: "pe-h1", className: "hdr-title lc-i27-title", tabIndex: -1, ref: headRef }, "Edit profile"),
      // Nov 1 2026 (Carter, 9:45 AM: "Description, dimmed ... is gone and banned"): Save has no hint. (Carter, 10:39 AM:
      // "Dimmed is OK. Reporting a button's status is OK") so it is dimmed for VoiceOver (aria-disabled) until something
      // changed: "Save, dimmed". Tapping it then still says "Nothing to save yet. Change something first."
      lh('button', { type: "button", id: "pe-save", className: "lc-pe-save" + (changed ? "" : " lc-dim"), "aria-disabled": changed ? undefined : "true", onClick: save }, "Save"))),
    lh('div', { className: "lc-pe-seg", role: "tablist", "aria-label": "Edit or preview", onKeyDown: onTabKey },
      tabs.map(function (t) { const on = view === t[0];
        return lh('button', { key: t[0], type: "button", role: "tab", id: "pe-tab-" + t[0], "aria-selected": on ? "true" : "false", "aria-controls": "pe-panel", tabIndex: on ? 0 : -1, className: "lc-pe-segb" + (on ? " on" : ""), onClick: function () { setView(t[0]); } }, t[1]); })),
    lh('div', { id: "pe-panel", role: "tabpanel", "aria-labelledby": "pe-tab-" + view, className: "lc-pe-panel" }, view === "edit" ? editPanel : previewPanel),
    ask ? lh(AlertDialog, { title: "Discard changes?", message: "Your changes to your profile won't be saved.", confirmLabel: "Discard",
      onConfirm: function () { setAsk(false); onClose(); }, onCancel: function () { setAsk(false); setTimeout(function () { const b = document.getElementById("pe-close"); if (b) b.focus(); }, 0); } }) : null);
}
// Holds whether the editor is open and puts focus back where it was opened from.
function useProfileEditor(authUser, onUpdateProfile, navigate) {
  const [editing, setEditing] = useState(null);
  const [saved, setSaved] = useState(false);
  const returnTo = useRef(null);
  useEffect(function () {
    if (!editing && returnTo.current) {
      const id = returnTo.current; returnTo.current = null;
      setTimeout(function () { const el = document.getElementById(id); if (el) el.focus(); }, 30);
    }
  }, [editing]);
  const open = function (k, from) { setSaved(false); returnTo.current = null; setEditing({ k: k || "all", from: from || (k && k !== "all" ? "pf-link-" + k : "pf-edit-btn") }); };
  const close = function () { returnTo.current = editing && editing.from; setEditing(null); };
  const save = function (patch) { onUpdateProfile(patch); returnTo.current = editing && editing.from; setSaved(true); setEditing(null); announce("Profile saved"); };
  return {
    editing: !!editing,
    open: open,
    screen: editing ? lh(LcProfileEditor, { key: "pe", profile: authUser || {}, focusKey: editing.k, onSave: save, onClose: close }) : null,
    list: lh(ProfileInfoList, { profile: authUser || {}, saved: saved, onOpen: function (k) { open(k); }, onView: function () { navigate("profile"); } }),
  };
}
// Accessible names: join only the parts that have words, so a missing value never leaves "Profile , " behind.
function lcJoin() { return Array.prototype.slice.call(arguments).map(function (x) { return x == null ? "" : String(x).replace(/\s+/g, " ").trim().replace(/^[,.;:]\s*|\s*[,;:]$/g, ""); }).filter(Boolean).join(", "); }
function methodLabel(m) { const pid = m.provider === "nostr" ? shortNpub(m.publicId) : m.publicId; return PROVIDER_NAMES[m.provider] + ", " + pid + (m.how ? ", " + m.how : ""); }
function getStoredNostrSk() { try { return localStorage.getItem(LID_NOSTR_SK_KEY); } catch (e) { return null; } }
function ComingSoonPanel({ provider }) {
  return lh('div', { className: "lid-panel" },
    lh('p', { className: "lid-soon" }, provider.name + " login is coming soon."),
    lh('p', { className: "lid-help" }, provider.why),
    lh('p', { className: "lid-help" }, "For now, choose Nostr or continue with your local profile."));
}
/* --- Login methods (Settings > Account > Security) ----------------------- */
// Build 152 fix: removing your Nostr key while it's locked signs out the Mastodon/Bluesky sign-ins sealed to it (js/nostr.js dropKey); say so.
function lcSignedOutBy(m) {
  const N = Looscid.lcNostr, w = m && m.provider === "nostr" && N && N.sealedSignins ? N.sealedSignins() : null;
  return w && w.locked ? " " + N.signedOutText(w.nets) : "";
}
// The Remove confirmation for a login method, shared by Login methods and the Keys and IDs list.
function lcRemoveMethodMsg(m) {
  const N = Looscid.lcNostr, w = m.provider === "nostr" && N && N.forgetWarning ? N.forgetWarning() : "";
  return m.provider === "nostr" && m.nostrMethod === "local" ? "This deletes the Nostr key stored on this device. If you haven't saved it, it's gone for good. Your local profile stays." + (w ? " " + w : "")
    : "You won't be able to log in with " + PROVIDER_NAMES[m.provider] + " until you add it again. Your local profile stays." + (w ? " " + w : "");
}
function LoginMethods() {
  const [methods, setMethods] = useState(getMethods());
  const [adding, setAdding] = useState(null);
  const [confirmRm, setConfirmRm] = useState(null);
  const [note, setNote] = useState("");
  useEffect(function () { const f = function () { setMethods(getMethods()); }; window.addEventListener("looscid-methods", f); return function () { window.removeEventListener("looscid-methods", f); }; }, []);
  useOAuthReturn("account", function (r) { setMethods(getMethods()); setNote(r.msg); });
  const linked = {}; methods.forEach(function (m) { linked[m.provider] = true; });
  // Only working login methods are offered; planned ones are on Looscid Labs, Coming soon.
  const items = ID_PROVIDERS.filter(function (p) { return p.status === "ready"; }).map(function (p) {
    return Object.assign({}, p, { note: linked[p.id] ? "linked, replace" : null });
  });
  const prov = adding && ID_PROVIDERS.find(function (p) { return p.id === adding; });
  // Round 5 fixes: the panel closes when a login is added or replaced, so focus goes to this section's heading (it fell to <body>).
  const done = function (m) { setAdding(null); setMethods(getMethods()); setNote(m); announce("Login method added");
    setTimeout(function () { const hd = document.getElementById("lid-methods-h"); if (hd && (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected)) hd.focus(); }, 60); };
  return lh('section', { 'aria-labelledby': "lid-methods-h", className: "lid-panel" },
    lh('h2', { id: "lid-methods-h", className: "lid-label", tabIndex: -1 }, "Linked to your LooscidID"),
    lh('p', { className: "lid-help" }, "Your LooscidID already exists on this device. Login methods are optional: add any network to log in with it, and add as many as you like."),
    note && lh('p', { className: "lid-saved" }, note),
    lh('ul', { className: "lid-links", 'aria-label': "Login methods" },
      methods.map(function (m) {
        return lh('li', { key: m.id }, lh('span', null, methodLabel(m) + ", linked"), LC_FIND_KEY[m.provider] ? lh(LcFindMeLine, { provider: m.provider }) : null,
          lh('button', { type: "button", className: "btn bgb", 'aria-label': "Remove " + PROVIDER_NAMES[m.provider] + " login", onClick: function () { setConfirmRm(m); } }, "Remove"));
      }),
      lh('li', { key: "local" }, lh('span', null, "Local profile, this device"), lh('span', { className: "lid-field-v", style: { flex: "none" } }, "always on"))),
    lh(MenuPopupButton, { id: "lid-add-method", label: "Add login method", value: adding || "", items: items, placeholder: "Choose a network",
      onSelect: function (v) { setNote(""); setAdding(v); } }),
    prov && prov.status === "ready" ? lh(LcFindMeLine, { provider: prov.id }) : null,
    prov && prov.status === "ready" ? lh(prov.Panel, { onDone: done, from: "account" }) : null,
    confirmRm && lh(AlertDialog, { title: "Remove " + PROVIDER_NAMES[confirmRm.provider] + " login?",
      message: lcRemoveMethodMsg(confirmRm),
      confirmLabel: "Remove", onCancel: function () { setConfirmRm(null); },
      onConfirm: function () { const m = confirmRm, so = lcSignedOutBy(m); setConfirmRm(null); removeMethod(m.id); setMethods(getMethods()); setNote(PROVIDER_NAMES[m.provider] + " login removed." + so); announce(PROVIDER_NAMES[m.provider] + " login removed." + so); // says what the screen says
        setTimeout(function () { const b = document.getElementById("lid-add-method"); if (b) b.focus(); }, 0); } }));
}
/* --- Keys and IDs (round 5): link the public side of your decentralized IDs ----
   No login needed: paste your Nostr npub, your Mastodon / fediverse handle or your Bluesky handle.
   Checks are real (npub bech32 checksum, handle formats). If the network can confirm it
   (Bluesky handle lookup, fediverse WebFinger) it says "verified"; if not, "saved, not verified yet". */
const LC_IDS_KEY = "looscid_linked_ids";
Looscid.LC_IDS_KEY = LC_IDS_KEY;
function lcGetIds() { try { const v = JSON.parse(localStorage.getItem(LC_IDS_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function lcSaveIds(list) { try { localStorage.setItem(LC_IDS_KEY, JSON.stringify(list)); } catch (e) {} try { window.dispatchEvent(new Event("looscid-methods")); } catch (e) {} return list; }
const LC_B32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
Looscid.LC_B32 = LC_B32;
function lcBech32Polymod(values) { const G = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3]; let chk = 1; values.forEach(function (v) { const b = chk >> 25; chk = ((chk & 0x1ffffff) << 5) ^ v; for (let i = 0; i < 5; i++) if ((b >> i) & 1) chk ^= G[i]; }); return chk; }
// Returns the 32-byte key as hex for a valid npub (or nsec with want="nsec"), else null.
function lcDecodeBech32Key(str, want) {
  const s = String(str || "").trim().toLowerCase();
  const pos = s.lastIndexOf("1"); if (pos < 1 || pos + 7 > s.length || s.length > 120) return null;
  const hrp = s.slice(0, pos); if (hrp !== (want || "npub")) return null;
  const data = []; for (let i = pos + 1; i < s.length; i++) { const d = LC_B32.indexOf(s[i]); if (d < 0) return null; data.push(d); }
  const exp = []; for (let i = 0; i < hrp.length; i++) exp.push(hrp.charCodeAt(i) >> 5); exp.push(0); for (let i = 0; i < hrp.length; i++) exp.push(hrp.charCodeAt(i) & 31);
  if (lcBech32Polymod(exp.concat(data)) !== 1) return null;
  let acc = 0, bits = 0; const out = [];
  data.slice(0, -6).forEach(function (v) { acc = (acc << 5) | v; bits += 5; while (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); } });
  if (out.length !== 32) return null;
  return out.map(function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
}
const LC_ID_KINDS = [
  { id: "nostr", name: "Nostr public key (npub)", short: "Nostr", ph: "npub1\u2026", help: "Your public key starts with npub1. Never paste your nsec here: that is your secret key." },
  { id: "fedi", name: "Mastodon or fediverse handle", short: "Fediverse", ph: "name@mastodon.social", help: "Your full handle, with your server: name@server. Works for Mastodon, Friendica, GoToSocial, Akkoma, Pleroma and Hubzilla." },
  { id: "bsky", name: "Bluesky handle", short: "Bluesky", ph: "name.bsky.social", help: "Your handle, like name.bsky.social, or your own domain." },
];
Looscid.LC_ID_KINDS = LC_ID_KINDS;
function lcCheckId(kind, raw) {
  const v = String(raw || "").trim();
  if (!v) return { err: "Type or paste it first." };
  if (kind === "nostr") {
    if (/^nsec1/i.test(v)) return { err: "That's a secret key (nsec). Paste your public key, which starts with npub1. Keep your nsec private." };
    const hex = lcDecodeBech32Key(v, "npub");
    return hex ? { id: v.toLowerCase(), hex: hex } : { err: "That isn't a valid npub. It should start with npub1 and be copied in full." };
  }
  if (kind === "fedi") {
    const m = v.replace(/^@/, "").toLowerCase().match(/^([a-z0-9_.-]{1,64})@([a-z0-9-]+(\.[a-z0-9-]+)+)$/);
    return m ? { id: "@" + m[1] + "@" + m[2], user: m[1], host: m[2] } : { err: "Use the full handle with your server, like name@mastodon.social." };
  }
  if (kind === "bsky") {
    const h = v.replace(/^@/, "").toLowerCase();
    return /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(h) ? { id: "@" + h, handle: h } : { err: "Use the full handle, like name.bsky.social." };
  }
  return { err: "Pick what you are linking first." };
}
async function lcVerifyId(kind, c) {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
  try {
    if (kind === "bsky") { const r = await fetch("https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=" + encodeURIComponent(c.handle), { signal: ctl && ctl.signal }); const j = await r.json(); return r.ok && j.did ? { ok: true, did: j.did } : { ok: false, notFound: r.status === 400 }; }
    if (kind === "fedi") { const r = await fetch("https://" + c.host + "/.well-known/webfinger?resource=" + encodeURIComponent("acct:" + c.user + "@" + c.host), { signal: ctl && ctl.signal }); return { ok: r.ok, notFound: r.status === 404 }; }
    return { ok: true }; // a valid npub checksum is the whole check: it is a public key
  } catch (e) { return { ok: false, offline: true }; } finally { clearTimeout(t); }
}
/* --- Round 6.4: Nostr key (Settings > LooscidID > Keys and IDs) ----------------------------
   Three ways in: a signer (NIP-07, the key never touches Looscid), entering your key in a secure
   field, or creating a new key here. An optional passcode saves the key locked (NIP-49 ncryptsec).
   The key is never in Settings backup. js/nostr.js does the work; this is only the screen. */
function lcCopyText(text, ok) {
  const fail = function () { announce("Couldn't copy. Use Show key and copy it yourself."); };
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { announce(ok); }, fail); else fail(); } catch (e) { fail(); }
}
function lcFocusId(id) { setTimeout(function () { const el = document.getElementById(id); if (el) el.focus(); }, 40); }
function NostrPassFields({ pass, setPass, pass2, setPass2, noPass, setNoPass, label, existing }) {
  // Security pass (Oct 2026): a passcode is the default now (Looscid.LcPassFields in core.js, with its strength check).
  return lh(Looscid.LcPassFields, { id: "nostr", pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2, noPass: noPass, setNoPass: setNoPass, label: label, existing: existing });
}
function NostrKeySection() {
  const N = Looscid.lcNostr;
  const st = Looscid.useNostrState();
  const hasExt = typeof window !== "undefined" && !!window.nostr && typeof window.nostr.getPublicKey === "function";
  const [how, setHow] = useState(hasExt ? "signer" : "enter");
  const [nsec, setNsec] = useState("");
  const [pass, setPass] = useState(""); const [pass2, setPass2] = useState(""); const [noPass, setNoPass] = useState(false);
  const [unl, setUnl] = useState("");
  const [weak, setWeak] = useState(false); // unlocked with a passcode from before the minimum: offer a change
  useEffect(function () { if (st.mode === "key" && !st.encrypted && N) N.load().catch(function () {}); }, [st.mode, st.encrypted]); // so Copy key works at once
  const [msg, setMsg] = useState(null); // {t, err}
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null); // {nsec, npub}
  const [confirmRm, setConfirmRm] = useState(false);
  const [relayIn, setRelayIn] = useState("");
  const [relayList, setRelayList] = useState(N ? N.relays() : []);
  useEffect(function () { const f = function () { if (N) setRelayList(N.relays()); }; window.addEventListener("looscid-nostr", f); return function () { window.removeEventListener("looscid-nostr", f); }; }, []);
  const say = function (t, err) { setMsg({ t: t, err: !!err }); announce(t, err ? "error" : undefined); };
  const passOk = function (allowNone) {
    const bad = Looscid.lcPassCheck(pass, pass2, allowNone && noPass);
    if (bad) { say(bad.t, true); lcFocusId("nostr-" + bad.field); return false; }
    return true;
  };
  const saveKey = async function () {
    if (busy) return;
    if (!nsec.trim()) { say("Type or paste your nsec key first.", true); lcFocusId("nostr-nsec"); return; }
    const enc = /^ncryptsec1/i.test(nsec.trim()); // already locked: the field is its own passcode
    if (!enc && N.isCurrentKey && await N.isCurrentKey(nsec)) { say("That's already your key.", true); lcFocusId("nostr-nsec"); return; } // Round 6 fixes: before the passcode
    if (enc ? !pass && (say("That key is locked with a passcode. Type its passcode in the Passcode field.", true), lcFocusId("nostr-pass"), true) : !passOk(true)) return;
    const none = noPass && !enc;
    setBusy(true); const r = await N.importKey(nsec, none ? "" : pass, { noPasscode: none }); setBusy(false);
    if (r.err) { say(r.err, true); lcFocusId(r.field ? "nostr-pass" : "nostr-nsec"); return; }
    setNsec(""); setPass(""); setPass2(""); setNoPass(false);
    say(none ? "Key saved on this device, without a passcode." : "Key saved on this device, locked with your passcode.");
    lcFocusId("nostr-key-h");
    // Read your Dreams back from Nostr now; say so only if some came back.
    N.fetchOwn().then(function (f) { if (f && f.added) setTimeout(function () { announce(f.added === 1 ? "Found 1 of your Dreams on Nostr." : "Found " + f.added + " of your Dreams on Nostr."); }, 1600); }, function () {});
  };
  const nsecRef = useEnterSubmit(saveKey);
  const create = async function () {
    if (busy || !passOk(true)) return;
    setBusy(true); const r = await N.createKey(noPass ? "" : pass, { noPasscode: noPass }); setBusy(false);
    if (r.err) { say(r.err, true); if (r.field) lcFocusId("nostr-pass"); return; }
    setPass(""); setPass2(""); setNoPass(false); setMsg(null);
    setCreated({ nsec: r.nsec, npub: r.npub });
    lcFocusId("nostr-new-h");
  };
  const signer = async function () {
    if (busy) return;
    setBusy(true); const r = await N.useSigner(); setBusy(false);
    if (r.err) { say(r.err, true); return; }
    say("Using your signer. Your key stays in your signer.");
    lcFocusId("nostr-key-h");
    N.fetchOwn().catch(function () {});
  };
  const unlock = async function () {
    if (busy) return;
    setBusy(true); const r = await N.unlock(unl); setBusy(false);
    if (r.err) { say(r.err, true); lcFocusId("nostr-unlock"); return; }
    setUnl(""); setWeak(!!r.weak);
    say((r.waiting ? "Unlocked. Sending " + Looscid.fmt(r.waiting) + (r.waiting === 1 ? " waiting Dream." : " waiting Dreams.") : "Unlocked until you close Looscid.") + (r.weak ? " Your passcode is short and easy to guess. You can change it below." : ""));
    lcFocusId("nostr-key-h");
  };
  const unlockRef = useEnterSubmit(unlock);
  const lock = async function () {
    if (busy) return;
    if (!passOk(false)) return;
    const was = st.encrypted;
    setBusy(true); const r = await N.setPasscode(pass); setBusy(false);
    if (r.err) { say(r.err, true); lcFocusId("nostr-pass"); return; }
    setPass(""); setPass2(""); setWeak(false); say(was ? "Your passcode is changed." : "Your key is now locked with your passcode."); lcFocusId("nostr-key-h");
  };
  const unlockPass = function () { const r = N.removePasscode(); if (r.err) { say(r.err, true); return; } say("Passcode removed. Your key is saved unlocked on this device, where anything on this site could copy it. You can lock it again anytime."); lcFocusId("nostr-key-h"); };
  const addRelay = function () {
    const u = N.cleanRelay(relayIn);
    if (!u) { say("That isn't a relay address. It starts with wss://", true); lcFocusId("nostr-relay-in"); return; }
    if (relayList.indexOf(u) >= 0) { say(u + " is already in your list.", true); return; }
    setRelayList(N.setRelays(relayList.concat([u]))); setRelayIn(""); say("Added " + u + ".");
  };
  const relayRef = useEnterSubmit(addRelay);
  const rmRelay = function (u) {
    if (relayList.length <= 1) { say("Keep at least one relay, or use the default relays.", true); return; }
    setRelayList(N.setRelays(relayList.filter(function (x) { return x !== u; }))); say("Removed " + u + "."); lcFocusId("nostr-relays-h");
  };
  if (!N) return null;
  const status = st.mode === "signer" ? "Your signer holds your key. Looscid asks it to sign each Dream."
    : st.mode === "locked" ? "Your key is saved on this device, locked with a passcode. Enter it to Dream."
    : st.mode === "key" && st.encrypted ? "Your key is saved on this device, locked with a passcode, and unlocked until you close Looscid."
    : st.mode === "key" ? "Your key is saved on this device without a passcode."
    : st.mode === "view" ? "No key yet. Your Dreams from your linked public key load here, but this device can't Dream until you add your key."
    : "No key yet. Without a key, your Dreams can't reach Rem, and you can't like or follow.";
  const has = st.mode === "signer" || st.mode === "key" || st.mode === "locked";
  let body;
  if (created) body = lh('div', null,
    lh('h3', { id: "nostr-new-h", className: "lid-label", tabIndex: -1 }, "Save your new key"),
    lh('p', { className: "lid-warn" }, "Save this key somewhere safe. It's the only way to get your Dreams on another device. Looscid can't recover it."),
    lh(SecretField, { id: "nostr-nsec-new", label: "Your new Nostr secret key (nsec)", value: created.nsec, readOnly: true }),
    lh('div', { className: "lid-actions" },
      lh('button', { type: "button", className: "btn bgb", onClick: function () { lcCopyText(created.nsec, "Key copied."); } }, "Copy key"),
      lh('button', { type: "button", className: "btn bp", onClick: function () { setCreated(null); say("Your Nostr key is ready."); lcFocusId("nostr-key-h"); } }, "I saved my key")));
  else if (has) body = lh('div', null,
    st.npub && lh('p', { className: "lid-help" }, "Your public key (npub), safe to share: ", lh('span', { className: "lid-mono", id: "nostr-npub" }, st.npub)),
    st.npub && lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bgb", onClick: function () { lcCopyText(st.npub, "npub copied."); } }, "Copy npub")),
    st.mode === "locked" && lh(React.Fragment, null,
      lh('label', { htmlFor: "nostr-unlock", className: "lid-label" }, "Passcode"),
      lh('input', { id: "nostr-unlock", ref: unlockRef, className: "inp", type: "password", autoComplete: "off", autoCapitalize: "off", spellCheck: false, value: unl, onChange: function (e) { setUnl(e.target.value); } }),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : unlock }, "Unlock"))),
    // Security pass: a key saved without a passcode (from before) gets a clear, gentle prompt to lock it. Nothing is forced:
    // the key keeps working, and "Copy key" first means a forgotten passcode never costs the key.
    st.mode === "key" && !st.encrypted && lh('div', { className: "lid-lockbox", role: "group", "aria-labelledby": "nostr-lock-h" },
      lh('h3', { id: "nostr-lock-h", className: "lid-label" }, "Lock your key with a passcode"),
      lh('p', { className: "lid-warn" }, "Your key is saved without a passcode, so anything that runs on this site could copy it. Lock it now. If you haven't saved your key somewhere safe yet, copy it first: if you ever forget the passcode, your key gets you back in."),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bgb", onClick: function () { const k = N.nsecNow && N.nsecNow(); if (k) lcCopyText(k, "Key copied. Save it in your password manager."); else { say("One moment, then press Copy key again.", true); N.load().catch(function () {}); } } }, "Copy key")),
      lh(NostrPassFields, { pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2 }),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : lock }, "Lock with passcode"))),
    st.mode === "key" && st.encrypted && lh('details', { className: "lid-details", open: weak || undefined },
      lh('summary', null, "Change passcode"),
      lh(NostrPassFields, { pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2, label: "New passcode" }),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : lock }, "Change passcode"))),
    st.mode === "key" && st.encrypted && lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bgb", onClick: unlockPass }, "Remove passcode")),
    st.queued > 0 && lh(React.Fragment, null,
      lh('p', { className: "lid-help" }, st.queued === 1 ? "1 Dream is waiting to reach relays." : st.queued + " Dreams are waiting to reach relays."),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bgb", onClick: function () { N.processQueue().then(function () { const q = N.queue().length; say(q ? "Still couldn't reach relays. Looscid will try again." : "All waiting Dreams reached relays."); }); } }, "Try again now"))),
    lh('div', { className: "lid-actions" }, lh('button', { type: "button", id: "nostr-remove", className: "btn bgb", onClick: function () { setConfirmRm(true); } }, "Remove key from this device")));
  else body = lh('div', null,
    lh('fieldset', { className: "lc-fs" },
      lh('legend', { className: "lc-fs-l" }, "How do you want to add your key?"),
      lh('div', { className: "lc-radios lc-radios-col" }, [hasExt ? ["signer", "Use a signer"] : null, ["enter", "Enter my key"], ["create", "Create a new key"]].filter(Boolean).map(function (x) {
        return lh('label', { key: x[0], className: "lc-radio" + (how === x[0] ? " on" : "") },
          lh('input', { type: "radio", name: "nostr-how", value: x[0], checked: how === x[0], onChange: function () { setHow(x[0]); setMsg(null); } }), lh('span', null, x[1]));
      }))),
    how === "signer" && hasExt && lh(React.Fragment, null,
      lh('p', { className: "lid-help" }, "Your signer keeps your key. Looscid only asks it for your public key and to sign each Dream."),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : signer }, "Use my signer"))),
    how === "enter" && lh(React.Fragment, null,
      lh(SecretField, { id: "nostr-nsec", label: "Your Nostr secret key (nsec)", value: nsec, onChange: setNsec, inputRef: nsecRef }),
      lh('p', { className: "lid-help" }, "It starts with nsec1. It's saved only on this device and never sent anywhere. Never share it with anyone."),
      lh(NostrPassFields, { pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2, noPass: noPass, setNoPass: setNoPass, existing: /^\s*ncryptsec1/i.test(nsec) }),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : saveKey }, "Save key"))),
    how === "create" && lh(React.Fragment, null,
      lh('p', { className: "lid-help" }, "Looscid makes a new key on this device. Nothing is sent anywhere until you Dream."),
      lh(NostrPassFields, { pass: pass, setPass: setPass, pass2: pass2, setPass2: setPass2, noPass: noPass, setNoPass: setNoPass }),
      lh('div', { className: "lid-actions" }, lh('button', { type: "button", className: "btn bp", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : create }, "Create key"))));
  return lh('section', { className: "lid-panel", 'aria-labelledby': "nostr-key-h" },
    lh('h2', { id: "nostr-key-h", className: "lid-label", tabIndex: -1 }, "Your key"),
    lh('p', { className: "lid-help" }, "Your key is your LooscidID. It signs your Dreams, likes and follows, so Rem, the Looscid server, knows they're really from you. If you turn on the Nostr bridge, your public Dreams go to Nostr relays too."),
    lh('p', { className: "lid-help", id: "nostr-status" }, status),
    msg && lh('p', { className: msg.err ? "lid-err" : "lid-help" }, msg.t),
    body,
    lh('h3', { id: "nostr-relays-h", className: "lid-label", tabIndex: -1 }, "Relays"),
    lh('p', { className: "lid-help" }, "Your Dreams go to these relays and are read back from them."),
    lh('ul', { className: "lid-links", role: "list", 'aria-labelledby': "nostr-relays-h" }, relayList.map(function (u) {
      return lh('li', { key: u }, lh('span', { className: "lid-mono" }, u),
        lh('button', { type: "button", className: "btn bgb", 'aria-label': "Remove relay " + u, onClick: function () { rmRelay(u); } }, "Remove"));
    })),
    lh('label', { htmlFor: "nostr-relay-in", className: "lid-label" }, "Add a relay"),
    lh('input', { id: "nostr-relay-in", ref: relayRef, className: "inp", type: "url", inputMode: "url", autoComplete: "off", autoCapitalize: "off", spellCheck: false, placeholder: "wss://", value: relayIn, onChange: function (e) { setRelayIn(e.target.value); } }),
    lh('div', { className: "lid-actions" },
      lh('button', { type: "button", className: "btn bgb", onClick: addRelay }, "Add relay"),
      !N.usingDefaultRelays() && lh('button', { type: "button", className: "btn bgb", onClick: function () { setRelayList(N.resetRelays()); say("Using the default relays."); } }, "Use default relays")),
    confirmRm && lh(AlertDialog, { title: "Remove your Nostr key from this device?",
      message: "Your Dreams stay on Rem, and on this device. This device can't Dream, like or follow until you add your key again. Make sure you saved your key first, because nobody can get it back for you." + (N.forgetWarning && N.forgetWarning() ? " " + N.forgetWarning() : ""),
      confirmLabel: "Remove", onCancel: function () { setConfirmRm(false); lcFocusId("nostr-remove"); },
      onConfirm: function () { setConfirmRm(false); const r = N.forget(); say("Your Nostr key was removed from this device." + (r && r.signedOut ? " " + r.signedOut : "")); lcFocusId("nostr-key-h"); } }));
}
function LcKeysPanel({ goMethods, inMethods }) {
  const [kind, setKind] = useState("nostr");
  const [val, setVal] = useState("");
  const [msg, setMsg] = useState(null); // {t, err}
  const [busy, setBusy] = useState(false);
  const [ids, setIds] = useState(lcGetIds());
  const [, bump] = useState(0);
  const [confirmM, setConfirmM] = useState(null); // build 152 fix: removing a login method here asks first, as in Login methods
  const methods = getMethods();
  const k = LC_ID_KINDS.find(function (x) { return x.id === kind; });
  const hasExt = typeof window !== "undefined" && !!window.nostr && typeof window.nostr.getPublicKey === "function";
  const say = function (t, err) { setMsg({ t: t, err: !!err }); announce(t); };
  const add = async function () {
    const c = lcCheckId(kind, val);
    if (c.err) { say(c.err, true); const f = document.getElementById("lc-id-input"); if (f) f.focus(); return; }
    if (ids.some(function (x) { return x.kind === kind && x.id === c.id; })) { say(c.id + " is already linked.", true); return; }
    setBusy(true);
    const v = await lcVerifyId(kind, c);
    setBusy(false);
    if (v.notFound) { say("Couldn't find " + c.id + ". Check it and try again. Nothing was saved.", true); return; }
    const entry = { kind: kind, id: c.id, at: Date.now(), verified: !!v.ok, did: v.did || undefined };
    const next = lcSaveIds(ids.concat([entry])); setIds(next); setVal("");
    logActivity(k.short + " ID linked");
    say(kind === "nostr" ? "Saved your Nostr public key." : v.ok ? "Saved and verified " + c.id + "." : "Saved " + c.id + ", not verified yet. Looscid couldn't reach the server.");
  };
  const fromExt = async function () {
    try { const pk = await window.nostr.getPublicKey(); if (!/^[0-9a-f]{64}$/i.test(pk || "")) throw new Error();
      setKind("nostr"); setVal(""); 
      const entry = { kind: "nostr", id: "hex:" + pk.toLowerCase(), hex: pk.toLowerCase(), at: Date.now(), verified: true, via: "signer extension" };
      if (!ids.some(function (x) { return x.hex === entry.hex; })) setIds(lcSaveIds(ids.concat([entry])));
      say("Linked the public key from your Nostr signer extension.");
    } catch (e) { say("Your signer extension said no, or was closed. Nothing was saved.", true); }
  };
  const remove = function (x) {
    const next = lcSaveIds(ids.filter(function (y) { return !(y.kind === x.kind && y.id === x.id); })); setIds(next);
    logActivity((LC_ID_KINDS.find(function (q) { return q.id === x.kind; }) || {}).short + " ID removed");
    say("Removed " + lcIdLabel(x) + ".");
    setTimeout(function () { const h = document.getElementById("lc-keys-list-h"); if (h) h.focus(); }, 0);
  };
  const ref = useEnterSubmit(add);
  return lh('div', { className: "lid-panel" },
    // Nov 9 2026 (Carter approved item 3): linking an ID lives in Login methods, next to the login methods themselves, so
    // there's one place to add one. This list shows the linked IDs there (the login methods are right above it).
    lh('h2', { id: "lc-keys-list-h", className: "lid-label", tabIndex: -1 }, inMethods ? "Linked IDs" : "Linked to your LooscidID"),
    (ids.length || (!inMethods && methods.length)) ? lh('ul', { className: "lid-links", role: "list", "aria-labelledby": "lc-keys-list-h" },
      ids.map(function (x) {
        return lh('li', { key: x.kind + x.id }, lh('span', null, lcIdLabel(x) + ", " + (x.verified ? "verified" : "not verified yet")),
          lh('button', { type: "button", className: "btn bgb", "aria-label": "Remove " + lcIdLabel(x), onClick: function () { remove(x); } }, "Remove"));
      }),
      (inMethods ? [] : methods).map(function (m) {
        return lh('li', { key: "m" + m.id }, lh('span', null, lcJoin(methodLabel(m), "login method")),
          lh('button', { type: "button", id: "lc-keys-rm-" + m.provider, className: "btn bgb", "aria-label": "Remove " + PROVIDER_NAMES[m.provider] + " login", onClick: function () { setConfirmM(m); } }, "Remove"));
      }))
      : lh('p', { className: "lid-help" }, inMethods ? "No IDs linked yet." : "Nothing linked yet."),
    lh('h2', { className: "lid-label", id: "lc-link-id-h" }, "Link an ID"),
    lh('fieldset', { className: "lc-fs", id: "lc-id-kind" },
      lh('legend', { className: "lc-fs-l" }, "What are you linking?"),
      lh('div', { className: "lc-radios lc-radios-col" }, LC_ID_KINDS.map(function (x) {
        return lh('label', { key: x.id, className: "lc-radio" + (kind === x.id ? " on" : "") },
          lh('input', { type: "radio", name: "lc-id-kind", value: x.id, checked: kind === x.id, onChange: function () { setKind(x.id); setMsg(null); } }), lh('span', null, x.name));
      }))),
    lh('label', { htmlFor: "lc-id-input", className: "lid-label" }, k.name),
    lh('p', { className: "lid-help", id: "lc-id-help" }, k.help),
    lh('input', { id: "lc-id-input", ref: ref, className: "inp", type: "text", autoCapitalize: "off", autoCorrect: "off", spellCheck: false, placeholder: k.ph, value: val,
      "aria-invalid": msg && msg.err ? "true" : undefined, onChange: function (e) { setVal(e.target.value); } }),
    lh('button', { type: "button", className: "btn bp lid-wide", "aria-disabled": busy ? "true" : undefined, onClick: busy ? undefined : add }, busy ? "Checking\u2026" : "Link " + k.short + " ID"),
    kind === "nostr" && hasExt ? lh('button', { type: "button", className: "btn bgb lid-wide", onClick: fromExt }, "Use my Nostr signer extension") : null,
    msg && lh('p', { className: msg.err ? "lid-err" : "lid-saved" }, msg.t),
    lh('p', { className: "lid-help" }, inMethods ? "Linking shows these IDs on your LooscidID. To log in or Dream with a network, add it as a login method above." : "Linking shows these IDs on your LooscidID. To log in or Dream with a network, add it in Login methods."),
    inMethods ? null : lh('button', { type: "button", className: "btn bgb lid-wide", onClick: goMethods }, "Open Login methods"),
    confirmM && lh(AlertDialog, { title: "Remove " + PROVIDER_NAMES[confirmM.provider] + " login?", message: lcRemoveMethodMsg(confirmM),
      confirmLabel: "Remove", onCancel: function () { const p = confirmM.provider; setConfirmM(null); setTimeout(function () { const b = document.getElementById("lc-keys-rm-" + p); if (b) b.focus(); }, 0); },
      onConfirm: function () { const m = confirmM, so = lcSignedOutBy(m); setConfirmM(null); removeMethod(m.id); bump(function (n) { return n + 1; }); say(PROVIDER_NAMES[m.provider] + " login removed." + so);
        setTimeout(function () { const h = document.getElementById("lc-keys-list-h"); if (h) h.focus(); }, 0); } }));
}
function lcIdLabel(x) {
  const k = LC_ID_KINDS.find(function (q) { return q.id === x.kind; }) || { short: x.kind };
  const id = x.kind === "nostr" ? (x.id.indexOf("hex:") === 0 ? x.hex.slice(0, 8) + "\u2026" + x.hex.slice(-4) : x.id.slice(0, 12) + "\u2026" + x.id.slice(-4)) : x.id;
  return k.short + ", " + id;
}
/* --- LooscidID Manager (Settings > Account) -------------------------------
   Modelled on the Google Account page (2three1y, Oct 8 2026: "Make it like How Google
   Makes it"): a header with your avatar, name and @username, then real tabs:
   Home, Personal info, Data & privacy, Security, People & sharing. No payments.
   Alerts are not here; they have their own section. */
const LID_TABS = Looscid.LID_TABS = [["home", "Home"], ["info", "Profile"], ["methods", "Login methods"], ["keys", "Keys and IDs"], ["security", "Security checkup"], ["data", "Data"], ["connectionbase", "Bridges"]]; // Nov 7 2026: + Connectionbase (js/net.js). Nov 8 2026: "server" (Rem) is its own screen (RemSettings); Connectionbase is called Bridges; Connected apps joined Login methods; Backup file is part of Download and back up (BackupSettings); Devices is hidden until it's real
Looscid.LID_TABS = LID_TABS;
function lidWhen(t) { try { return new Date(t).toLocaleString(undefined, Looscid.lcTimeOpts({ month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })); } catch (e) { return ""; } }
function thisDeviceLabel() {
  const ua = navigator.userAgent || "";
  const br = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Web browser";
  const os = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  return br + (os ? " on " + os : "");
}
function localDataSummary() {
  const p = getLocalProfile() || {};
  const methods = getMethods();
  let drafts = []; try { drafts = getDrafts() || []; } catch (e) {}
  const topics = getTopics();
  return [
    { k: "Profile", v: "Name, @username" + (p.bio ? ", bio" : "") + (p.website ? ", website" : "") + ((p.links || []).length ? ", " + p.links.length + " social links" : "") },
    { k: "Login methods", v: methods.length ? methods.length + " linked, public identifiers only" : "None yet" },
    // Oct 31 2026: a key locked with a passcode is saved here too (it said "Not saved here").
    { k: "Nostr secret key", v: getStoredNostrSk() ? "Saved on this device" : (function () { try { return localStorage.getItem("looscid_nostr_ncryptsec") ? "Saved on this device, locked with your passcode" : "Not saved here"; } catch (e) { return "Not saved here"; } })() },
    { k: "Topics", v: topics.length ? topics.length + " chosen" : "None chosen" },
    { k: "Drafts", v: drafts.length ? drafts.length + " saved" : "None" },
    { k: "Circles you made", v: (function () { const n = Looscid.lcCirclesRead ? Looscid.lcCirclesRead().length : 0; return n ? n + " saved" : "None"; })() },
    { k: "Settings", v: "Theme, accessibility and app preferences" },
    { k: "Security activity", v: getActivity().length + " recent events" },
  ];
}
function exportLocalData() {
  // Secret keys and login tokens are left out on purpose.
  let drafts = []; try { drafts = getDrafts() || []; } catch (e) {}
  const data = { app: "Looscid", exportedAt: new Date().toISOString(), note: "Secret keys and login tokens are not included.",
    profile: getLocalProfile(), loginMethods: getMethods().map(function (m) { return { provider: m.provider, publicId: m.publicId, linkedAt: m.at }; }),
    topics: getTopics(), drafts: drafts, circles: Looscid.lcCirclesRead ? Looscid.lcCirclesRead() : [], securityActivity: getActivity() };
  // Oct 31 2026: everything you made or chose is in the file too: your Dreams, replies, edits, Redreams, likes, chats,
  // follows, blocks and mutes (local-first means you can take all of it with you). Still no secret keys or tokens.
  const lsAll = function (k) { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? undefined : v; } catch (e) { return undefined; } };
  [["dreams", "looscid_dreams"], ["replies", "looscid_replies"], ["edits", "looscid_dream_edits"], ["redreams", "looscid_redreams"], ["liked", "looscid_liked"],
   ["chats", "looscid_pms"], ["following", "looscid_following"], ["blocked", "looscid_blocked_dreamers"], ["mutedDreamors", "looscid_muted_dreamors"],
   ["mutedConversations", "looscid_muted_threads"], ["pinnedDreams", "looscid_pinned_dreams"], ["lists", "looscid_lists"]].forEach(function (p) { const v = lsAll(p[1]); if (v !== undefined) data[p[0]] = v; });
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "looscid-my-data.json"; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  logActivity("Data exported");
}
function deleteLocalData() {
  try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("looscid_") === 0 || k.indexOf(Looscid.LC_OLD_PREFIX) === 0) localStorage.removeItem(k); /* and any old-prefix key left from before build 150 */ }); } catch (e) {}
}
function LooscidIDManager({ navigate, authUser, onUpdateProfile, initialTab, onBack, title, securityExtra, fromSettings, fromPrivSec, fromRem, initialFocus }) {
  // Nov 8 2026: Connected apps joined Login methods, so its old page opens Login methods.
  const [tab, setTab] = useState(initialTab === "apps" ? "methods" : (initialTab || "home"));
  const [idn, setIdn] = useState(getIdentity());
  const [, bump] = useState(0);
  useEffect(function () { const f = function () { setIdn(getIdentity()); bump(function (n) { return n + 1; }); }; window.addEventListener("looscid-methods", f); return function () { window.removeEventListener("looscid-methods", f); }; }, []);
  const [note, setNote] = useState("");
  const ed = useProfileEditor(authUser, onUpdateProfile, navigate);
  const wrapRef = useRef(null);
  // Round 6 fixes: Back from a section opened with a Home card goes back to Home, on that card (it left LooscidID).
  const fromCard = useRef(null);
  // Oct 31 2026 (iOS 27 redesign): where each page came from, so Back returns to that page and that row.
  const stack = useRef([]);
  if (Looscid.useServerTick) Looscid.useServerTick(); else useState(0);
  const nst = Looscid.useNostrState ? Looscid.useNostrState() : null;
  // Nov 8 2026: a page opened on one part (Passcode opens Keys and IDs on its passcode heading) puts focus there.
  useEffect(function () { const el = initialFocus && document.getElementById(initialFocus); if (el) { el.focus(); return; } const h1 = wrapRef.current && wrapRef.current.querySelector("h1"); if (h1) h1.focus(); }, []);
  // Nov 9 2026: Create a LooscidID opens the one-step flow (Looscid.LcMakeId: passcode, profile and key together). It stays
  // open until "I saved my key", even though you stop being a Guest halfway through. LC_LID_MAKE opens it from elsewhere.
  const [making, setMaking] = useState(function () { const v = !!Looscid.LC_LID_MAKE; Looscid.LC_LID_MAKE = false; return v && !!(Looscid.lcIsGuest && Looscid.lcIsGuest()); });
  if (ed.editing) return ed.screen;
  const u = authUser || {};
  const name = u.displayName || "Dreamor";
  const handle = u.handle || "@dreamor";
  const isGuest = !!(Looscid.lcIsGuest && Looscid.lcIsGuest());
  // Nov 8 2026: the arrow-key tab switching (onTabKey) is gone; LooscidID has had no tab bar since the iOS 27 rows.
  // A row opens its page and focus lands on the page's heading (or on focusId, like Passcode's own heading).
  const focusH1 = function () { const h = wrapRef.current && wrapRef.current.querySelector("h1"); if (h) h.focus(); };
  const go = function (t, focusId) {
    // Nov 8 2026 (LooscidID cleanup): these pages moved out of LooscidID; going to one opens its new home.
    if (t === "backup") { navigate("settings_backup"); return; }
    if (t === "devices") { navigate("settings_privacy"); return; }
    if (t === "apps") t = "methods";
    const a = document.activeElement; stack.current.push({ tab: tab, focus: a && a.id ? a.id : null });
    fromCard.current = null; setNote(""); setTab(t);
    setTimeout(function () { const el = focusId && document.getElementById(focusId); if (el) el.focus(); else focusH1(); }, 0);
  };
  const tabLabel = function (t) { return t === "home" ? (title || "LooscidID") : (LID_TABS.find(function (x) { return x[0] === t; }) || [t, "LooscidID"])[1]; };
  // Nov 8 2026 (Carter: one Privacy & Security, like iOS): the Security pages (Keys and IDs, Login methods, Backup file,
  // Devices, Security checkup) belong to Privacy & Security, and so does any page opened from there. Opened straight
  // (from there, Search or a link), Back goes to Privacy & Security, onto the row that opened it.
  // Nov 8 2026: a page opened from the Rem screen (Keys and IDs, Backup file) goes Back to Rem.
  const toRem = !stack.current.length && tab !== "home" && !Looscid.LC_LID_RETURN && !!fromRem;
  const toPrivSec = !toRem && !stack.current.length && tab !== "home" && !Looscid.LC_LID_RETURN && (fromPrivSec || LID_PARENT[tab] === "privsec");
  const leaves = !toRem && !toPrivSec && !stack.current.length && (tab === "home" || ((fromSettings || Looscid.LC_LID_RETURN) && initialTab && tab === initialTab));
  const backTo = stack.current.length ? stack.current[stack.current.length - 1].tab : (LID_PARENT[tab] && LID_PARENT[tab] !== "privsec" ? LID_PARENT[tab] : "home");
  const backLabel = toRem ? "Back to Rem" : toPrivSec ? "Back to Privacy & Security" : leaves ? (Looscid.LC_LID_RETURN ? "Back" : "Back to Settings") : "Back to " + tabLabel(backTo);
  const back = function () {
    setNote("");
    if (toRem) { navigate("settings_rem"); return; }
    if (toPrivSec) { navigate("settings_privacy"); return; }
    if (leaves) { if (onBack) onBack(); else navigate("settings"); return; }
    const prev = stack.current.pop(), was = tab;
    setTab(prev ? prev.tab : backTo);
    setTimeout(function () { const b = document.getElementById((prev && prev.focus) || ("lid-row-" + was)); if (b) b.focus(); else focusH1(); }, 0);
  };
  const methods = getMethods();
  const sk = getStoredNostrSk();
  const suggestions = [];
  if (!methods.length) suggestions.push("Add a login method so you can log in on other devices");
  if (idn && idn.method === "local" && sk) suggestions.push("Keep a copy of your Nostr secret key somewhere safe");
  if (idn && idn.method === "local" && sk) suggestions.push("Lock your Nostr key with a passcode, in Keys and IDs, so nothing else on this site can copy it");
  const summary = localDataSummary();
  // Each page's name is its h1 (iOS 27 header), so the section heading isn't repeated; its short help line stays.
  const PH = function (text, help) { return help ? lh('p', { className: "lid-help lid-i27-help", id: "lid-panel-h", tabIndex: -1 }, help) : null; };
  const R = Looscid.lcI27Cards;
  const srvM = Looscid.lcServer && Looscid.lcServer.mode ? Looscid.lcServer.mode() : { on: false, sync: false, host: "", handle: "" };
  const srvWords = Looscid.lcModeSub ? Looscid.lcModeSub(srvM) : "";
  let panel;
  if (tab === "home") panel = lh(React.Fragment, null,
    // Nov 7 2026 (Guest mode): a Guest has no LooscidID yet; one plain button makes it, and Restore brings one back.
    making && Looscid.LcMakeId ? lh(Looscid.LcMakeId, { idPrefix: "lid-mk", onCancel: isGuest || (nst && nst.mode === "none") ? function () { setMaking(false); lcFocusId(isGuest ? "lid-guest-create" : "lid-nokey-make"); } : undefined,
      onDone: function () { setMaking(false); lcFocusId("lid-row-rem"); } }) :
    // Nov 9 2026: a LooscidID made before today could have no key (the old Create a LooscidID made none). It gets the same flow.
    !isGuest && nst && nst.mode === "none" && Looscid.LcMakeId ? lh('div', { id: "lid-nokey", className: "lc-card", style: { padding: 14, margin: "8px 0 12px" } },
      lh('h2', null, "Your LooscidID needs a key"),
      lh('p', null, "Without a key, your Dreams can't reach Rem, and you can't like or follow. Make your key here in one step, or add a key you already have in Keys and IDs."),
      lh('div', { style: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 } },
        lh('button', { type: "button", id: "lid-nokey-make", className: "btn bp", onClick: function () { setMaking(true); } }, "Make my key"))) :
    Looscid.lcIsGuest && Looscid.lcIsGuest() ? lh('div', { id: "lid-guest", className: "lc-card", style: { padding: 14, margin: "8px 0 12px" } },
      lh('h2', null, "You're a Guest"),
      lh('p', null, "There's no LooscidID on this device yet. Guests can look around everything. To Dream, reply, like or follow, make a LooscidID. It takes one step, with no email or phone number."),
      lh('div', { style: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 } },
        lh('button', { type: "button", id: "lid-guest-create", className: "btn bp", onClick: function () { setMaking(true); } }, "Create a LooscidID"),
        lh('button', { type: "button", className: "btn bgb", onClick: function () { navigate("settings_backup"); setTimeout(function () { const h = document.getElementById("bk-restore-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }, 500); } }, "Restore from a backup file"))) : null,
    lh('ul', { className: "mlist lc-i27-list", role: "list", id: "lid-rows" }, R([
      // Nov 8 2026 (Carter: "We have a security in 2 place"): the Security row moved out; it's in Privacy & Security now.
      [{ id: "lid-row-info", g: "person", c: "#8e8e93", label: "Profile", sub: isGuest ? "Name Guest" : "Name " + name + ", username " + handle, onClick: function () { go("info"); } }],
      // Nov 7 2026 (Carter): Connectionbase holds the connections, the bridges Nostr, Mastodon and Bluesky (coming soon).
      // Nov 8 2026 (Carter: "Rem should get it's own settings section ... the thing by LooscidID should get removed"): Rem
      // isn't here anymore; it has its own Settings screen (RemSettings), so this row only says which bridges are on.
      // Nov 8 2026 (Carter, 8:47 PM: "Yes for both"): Rem's own screen lives here, as a row of LooscidID, not in Settings.
      // Nov 8 2026 (Carter, 8:55 PM: "Like all ideas"): Connectionbase is called Bridges (same page, same checkboxes), and
      // Connected apps is gone: it showed your login methods again, plus a list of apps that was always empty. Its old
      // page opens Login methods. Download and back up is one screen for every way to save your stuff (BackupSettings).
      [{ id: "lid-row-rem", g: "mode", c: "#34c759", label: "Rem", value: srvM.sync ? "Syncing" : srvM.why === "locked" ? "Locked" : "Needs a key", sub: srvWords, onClick: function () { navigate("settings_rem"); } },
       { id: "lid-row-connectionbase", g: "cloud", c: "#30b0c7", label: "Bridges", value: Looscid.lcNet && Looscid.lcNet.bridgeOn("nostr") ? "Nostr" : "Off", sub: "Share your public Dreams to Nostr, Mastodon and Bluesky too", onClick: function () { go("connectionbase"); } }],
      // Nov 9 2026 (Carter approved item 13): Data and Download and back up are one row and one screen, Your data.
      [{ id: "lid-row-backup", g: "data", c: "#8e8e93", label: "Your data", sub: summary.length + " kinds of data on this device. Download, back up or delete it", onClick: function () { navigate("settings_backup"); } }]])));
    // Nov 7 2026 (Carter, 6:10 PM) Download my Dreams and Delete my Rem data were here. Nov 8 2026: they're on the Rem screen now.
  else if (tab === "info") panel = lh(React.Fragment, null,
    PH("Profile", "Your name, username, avatar and bio. Choose a field to change it."),
    ed.list);
  // Nov 9 2026 (item 13): the Data page is part of Your data now (BackupSettings): what's stored, every way to download or
  // back it up, and Delete local data. Anything that still opens the Data page lands there.
  else if (tab === "data") panel = lh(LcGoRem, { navigate: navigate, to: "settings_backup", focus: "bk-store-h" });
  // Oct 31 2026 (Carter: "the key and login should be in Security"): Security was its own page here, with rows for the key,
  // passcode, login methods, backup file, Rem and devices. Nov 8 2026 (Carter: "Privacy is in security like iOS"): those
  // rows are in Privacy & Security now (LcPrivSecRows), and this page is Security checkup: the suggestions, your secret key,
  // recent security activity and the local profile reset, all the same as before.
  else if (tab === "security") panel = lh(React.Fragment, null,
      PH("Security checkup", "I check how safe your LooscidID is. Your secret key and what happened lately are here too."),
      lh('section', { 'aria-labelledby': "lid-checkup-h", className: "lid-panel lid-i27-card" },
        lh('h2', { id: "lid-checkup-h", className: "lid-label", tabIndex: -1 }, "Suggestions"),
        suggestions.length ? lh('ul', { className: "lid-help", style: { paddingLeft: 20, margin: 0 } }, suggestions.map(function (s2) { return lh('li', { key: s2 }, s2); }))
          : lh('p', { className: "lid-help" }, "No issues found.")),
      idn && idn.method === "nip07" && lh('p', { className: "lid-help lid-i27-note" }, "Your Nostr key stays in your signer extension. Looscid never sees it."),
      idn && idn.method === "local" && sk && lh('section', { 'aria-labelledby': "lid-sec-key-h", className: "lid-panel lid-i27-card" },
        lh('h2', { id: "lid-sec-key-h", className: "lid-label" }, "Your Nostr key"),
        lh('p', { className: "lid-warn", id: "lid-sec-warn" }, "Your secret key is saved only in this browser on this device. Anyone with it can Dream as you."),
        lh(SecretField, { id: "lid-nsec-view", label: "Your secret key (nsec)", value: (window.NostrTools ? window.NostrTools.nip19.nsecEncode(hexToBytes(sk)) : sk), readOnly: true, describedBy: "lid-sec-warn" })),
      lh('section', { 'aria-labelledby': "lid-act-h", className: "lid-panel lid-i27-card" },
        lh('h2', { id: "lid-act-h", className: "lid-label" }, "Recent security activity"),
        (function () { const acts = getActivity().slice(0, 8); return acts.length
          ? lh('ul', { className: "lid-links", 'aria-label': "Recent security activity" }, acts.map(function (a2, i2) { return lh('li', { key: i2 }, lh('span', null, a2.what + ", " + lidWhen(a2.at))); }))
          : lh('p', { className: "lid-help" }, "No security activity yet."); })()),
      securityExtra ? lh('section', { className: "lid-panel lid-i27-card", 'aria-labelledby': "lid-local-h" }, securityExtra) : null);
  else if (tab === "methods") panel = lh(React.Fragment, null,
    PH("Login methods", "Optional ways to log in with your LooscidID, and the IDs you link to it. Link one by pasting it: no password, nothing shared."),
    lh(LoginMethods, null),
    lh('section', { className: "lid-panel", "aria-labelledby": "lc-keys-list-h", id: "lid-ids" }, lh(LcKeysPanel, { inMethods: true })));
  else if (tab === "keys") panel = lh(React.Fragment, null,
    PH("Keys and IDs", "Your Nostr key, its passcode and your relays. The IDs you link are in Login methods."),
    lh(NostrKeySection, null),
    // Nov 9 2026 (item 3): one place to link an ID, Login methods. This is a real link there, with how many are linked.
    lh('section', { className: "lid-panel", "aria-labelledby": "lc-keys-ids-h" },
      lh('h2', { id: "lc-keys-ids-h", className: "lid-label" }, "Linked IDs"),
      lh('p', { className: "lid-help", id: "lc-keys-ids-n" }, (function () { const n = lcGetIds().length; return n ? Looscid.fmt(n) + (n === 1 ? " ID is" : " IDs are") + " linked to your LooscidID." : "No IDs linked yet."; })()),
      lh('button', { type: "button", id: "lc-keys-open-methods", className: "btn bgb lid-wide", onClick: function () { go("methods"); setTimeout(function () { const h = document.getElementById("lc-link-id-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }, 450); } }, "Link an ID in Login methods")));
  // Oct 31 2026 (Carter): the Looscid server (sign in with your key, put your Dreams on it) and the backup file (everything
  // plus your key, locked with a passcode) each have their own page here. They live in js/remsync.js.
  // Nov 7 2026 (Rem v1 merge): the old "Looscid server" page (tab "server") became Rem in Connectionbase. Nov 8 2026: Rem has
  // its own Settings screen (RemSettings below), and the "server" tab opens it (AccountSettings). Connectionbase is the bridges.
  else if (tab === "connectionbase") panel = lh(React.Fragment, null,
    PH("Bridges", "Bridges share your public Dreams to other networks too. They're off unless you turn them on."),
    Looscid.lcNet && Looscid.lcNet.LcConnectionbase ? lh(Looscid.lcNet.LcConnectionbase, null) : lh('p', { className: "lid-help" }, "The Bridges page didn't load. Reload Looscid and try again."));
  // Nov 8 2026 (LooscidID cleanup): Backup file is part of Download and back up (BackupSettings), and Devices is hidden until
  // it's real; both open their new place (go and AccountSettings). Connected apps joined Login methods: anything else lands there.
  else panel = lh(React.Fragment, null,
    PH("Login methods", "Optional ways to log in with your LooscidID, and the IDs you link to it. Link one by pasting it: no password, nothing shared."),
    lh(LoginMethods, null),
    lh('section', { className: "lid-panel", "aria-labelledby": "lc-keys-list-h", id: "lid-ids" }, lh(LcKeysPanel, { inMethods: true })));
  // Round 7.37 (#176) / Oct 31 2026 (iOS 27): every section is its own page with the round Back button and its name as the
  // h1. Back returns to the page and row you came from (Security's pages come back to Security). Escape is Back too (the
  // Touch-style keys press the header's Back button).
  if (tab !== "home") return lh('div', { className: "pg lc-ios-page lc-i27 lid-i27", ref: wrapRef },
    lh(Looscid.LcI27Header, { title: tabLabel(tab), onBack: back, backLabel: backLabel }),
    lh('div', { id: "lid-panel", className: "lid-body" }, panel));
  // Home: like iOS 27's Apple Account page. Your avatar, name, @handle and npub (with Copy), then rows.
  const np = Looscid.lcMyNpub ? Looscid.lcMyNpub() : "";
  return lh('div', { className: "pg lc-ios-page lc-i27 lid-i27", ref: wrapRef },
    lh(Looscid.LcI27Header, { title: title || "LooscidID", onBack: back, backLabel: backLabel }),
    lh('div', { className: "lid-ghead lid-i27-head" },
      lh('div', { className: "lid-gavatar lc-i27-bigav", 'aria-hidden': "true" }, u.initials || "D"),
      lh('p', { className: "lid-gname lid-i27-name" }, isGuest ? "Guest" : name),
      // Nov 8 2026 (Carter, 8:55 PM: "Guest get no ID"): a Guest has no LooscidID, so no handle and no npub line here.
      isGuest ? null : lh('p', { className: "lid-ghandle lid-i27-handle" }, handle + ", LooscidID"),
      !isGuest && Looscid.LcNpubLine ? lh(Looscid.LcNpubLine, { np: np, id: "lid-npub" }) : null),
    panel,
    // Nov 8 2026: Security moved to Privacy & Security; one real link goes there (Carter: "give links", not where to look).
    // Nov 8 2026 (LooscidID cleanup): the same words describe LooscidID everywhere (LC_LID_DESC in core.js).
    lh('p', { className: "lc-i27-foot" }, (Looscid.LC_LID_DESC || "Profile, Bridges, Rem and your data") + ". ",
      lh('a', { className: "lc-link", id: "lid-privsec-link", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_privacy") : "#"), style: { display: "inline-flex", alignItems: "center", minHeight: 44 },
        onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_privacy"); } }, "Keep your key and logins safe")));
}
// Which page each LooscidID page comes back to when it was opened straight (from Search, a link or another screen).
// Nov 8 2026: "privsec" is Privacy & Security (a Settings screen, not a LooscidID page), where the Security pages live now.
const LID_PARENT = Looscid.LID_PARENT = { keys: "privsec", methods: "privsec", security: "privsec" };
/* Nov 8 2026 (Carter, 7:57 PM: "We have a security in 2 place and Privacy is in security like iOS"): the Security half of
   Privacy & Security. Security used to be a Settings row AND a LooscidID row; now its pages are rows here, under Privacy,
   like iOS. Each row opens the same LooscidID page as before (same settings, same behavior), and Back comes back here, on
   that row. The rows look and read like the Privacy rows above them: the name, then its value ("Passcode, Off"). */
// Nov 8 2026 (Carter: "Rem should get it's own settings section"): the Rem row moved out to its own Settings screen, Rem.
// Nov 8 2026 (LooscidID cleanup): Devices is hidden until it's real, and Backup file opens Download and back up, on its part.
// Nov 9 2026 (Carter approved item 4): the Passcode row opened the same Keys and IDs page as the Keys row, so it's gone; the
// Keys row says the passcode's state ("Keys and IDs, Passcode Off"), and /Privacy-and-Security/Passcode still opens it there.
const LC_PRIVSEC_ROWS = [["keys", "Keys and IDs"], ["backup", "Backup file"], ["methods", "Login methods"], ["security", "Security checkup"]];
Looscid.LC_PRIVSEC_ROWS = LC_PRIVSEC_ROWS;
function lcSecSuggestions() {
  const methods = getMethods(), sk = getStoredNostrSk(), idn = getIdentity(), out = [];
  if (!methods.length) out.push("Add a login method so you can log in on other devices");
  if (idn && idn.method === "local" && sk) out.push("Keep a copy of your Nostr secret key somewhere safe");
  if (idn && idn.method === "local" && sk) out.push("Lock your Nostr key with a passcode, in Keys and IDs, so nothing else on this site can copy it");
  return out;
}
function LcPrivSecRows({ navigate }) {
  if (Looscid.useServerTick) Looscid.useServerTick(); else useState(0);
  const nst = Looscid.useNostrState ? Looscid.useNostrState() : null;
  const methods = getMethods(), linkedN = lcGetIds().length, sug = lcSecSuggestions();
  const val = {
    keys: nst && nst.encrypted ? "Passcode On" : "Passcode Off", backup: "",
    methods: methods.length + linkedN ? String(methods.length + linkedN) : "None",
    security: sug.length ? Looscid.fmt(sug.length) + (sug.length === 1 ? " suggestion" : " suggestions") : "No issues" };
  const open = { keys: { tab: "keys" }, passcode: { tab: "keys", focus: "nostr-lock-h" }, backup: { tab: "backup" }, methods: { tab: "methods" },
    security: { tab: "security" } };
  return lh('ul', { className: "mlist lc-catlist lc-ios-list", role: "list", id: "priv-sec-rows" }, LC_PRIVSEC_ROWS.map(function (r) {
    const v = val[r[0]];
    return lh('li', { key: r[0], className: "mli" },
      lh('button', { type: "button", id: "priv-sec-" + r[0], className: "mitem lc-cat lc-ios-row", onClick: function () { if (r[0] === "backup") { Looscid.LC_BK_FROM = "privsec"; navigate("settings_backup"); setTimeout(function () { const h = document.getElementById("bk-save-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }, 450); return; } navigate("settings_account", Object.assign({ from: "privsec" }, open[r[0]])); } },
        lh('span', { className: "mitem-lbl" }, r[1], v ? lh('span', { className: "sr-only" }, ", ") : null),
        v ? lh('span', { className: "mitem-val" }, v) : null,
        lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true" })));
  }));
}
Looscid.LcPrivSecRows = LcPrivSecRows;

/* Nov 8 2026 (Carter, 8:10 PM: "Rem should get it's own settings section or already Imbeddedd. So the thing by LooscidID
   should get removed"): Rem, its own screen. At 8:47 PM Carter put its row inside LooscidID (the Rem row on LooscidID's
   home page), so Back goes to LooscidID, onto that row. Everything about Rem is here now, in
   this order: what Rem is and if it's online, the Mode line, Put your Dreams on Rem (js/remsync.js), your synced lists
   (js/remlists.js), a placeholder for the per-device sync switches (not built yet), and Download my Dreams / Delete my Rem
   data. It all used to be split up: the Mode row under the LooscidID card, LooscidID's Connectionbase page and home page,
   and a Rem row in Privacy & Security. Those are gone, and their old ways in open this screen. Only the place changed: every
   control is the same component as before, with the same saved choices (looscid_server, looscid_rem_lists) and behavior.
   Bridges stay in LooscidID, Bridges (it was Connectionbase). Address: /More/Settings/LooscidID/Rem (old: /Settings/Rem, /Settings/Server and more). */
function RemSettings({ navigate, from }) {
  if (Looscid.useServerTick) Looscid.useServerTick(); else useState(0);
  // Opened from Customization's Mode row, Back goes back there (onto that row); otherwise to LooscidID.
  const fromCz = from === "cz";
  const N = Looscid.lcNet || {};
  // Keys and IDs and Backup file (from Put your Dreams on Rem) are LooscidID pages; Back from them comes back here.
  const toLid = function (t) { navigate("settings_account", { tab: t, from: "rem" }); };
  const sec = function (id, title, kids) { return lh('section', { className: "lid-panel", id: "rem-" + id, "aria-labelledby": "rem-h-" + id },
    lh('h2', { className: "lid-label", id: "rem-h-" + id, tabIndex: -1 }, title), kids); };
  const link = function (id, page, data, words, before) { return lh('a', { className: "lc-link", id: id, href: Looscid.lcPathFor ? Looscid.lcPathFor(page, data) : "#", style: { display: "inline-flex", alignItems: "center", minHeight: 44 },
    onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); if (before) before(); navigate(page, data); } }, words); };
  return lh('div', { className: "pg lc-ios-page lc-i27 lid-i27", id: "rem-page" },
    lh(Looscid.LcI27Header, { title: "Rem", onBack: function () { if (fromCz) navigate("settings_customizability"); else navigate("settings_account", { focus: "lid-row-rem" }); }, backLabel: fromCz ? "Back to Customization" : "Back to LooscidID" }),
    lh('div', { id: "rem-body", className: "lid-body" },
      lh('p', { className: "lid-help lid-i27-help", id: "rem-intro" }, "Rem is the Looscid protocol and its server: the home of cooked Dreams. Each Dream with Audience Everyone is signed with your LooscidID key and saved on Rem, which checks the signature first. It's open source, so your Dreams can be downloaded and moved anytime."),
      N.LcRemStatus ? lh(N.LcRemStatus, null) : null,
      Looscid.LcModeLine ? lh(Looscid.LcModeLine, null) : null,
      // Nov 9 2026 (Carter: "they could revisit the RAM thing at a later date"): About Rem, the same words as the "Your Dreams
      // were synced to Rem" notice's Learn more, plus what the first sync put on Rem. The notice links here. Nov 9 2026: the long,
      // funny version (long: true); the notice keeps the short one.
      sec("about", "About Rem", Looscid.LcAboutRem ? lh(Looscid.LcAboutRem, { long: true, synced: Looscid.lcRemSynced ? Looscid.lcRemSynced() : null, idp: "rem-about" },
        lh('p', { className: "lid-help" }, link("rem-help-link", "helpcenter", null, "About Rem in the Help Center", function () { Looscid.LC_HELP_NEXT = { kind: "art", id: "rem" }; }))) : null),
      sec("dreams", "Syncing your Dreams", Looscid.LcServerPanel ? lh(Looscid.LcServerPanel, { go: toLid }) : lh('p', { className: "lid-help" }, "This part didn't load. Reload Looscid and try again.")),
      sec("lists", "Your lists", N.LcRemLists ? lh(N.LcRemLists, null) : null),
      // Carter asked for "Sync to my other devices / just this device" switches (Nov 8 2026). Not built yet, so just a line.
      sec("devices", "Sync to my other devices",
        lh('p', { className: "lid-help", id: "rem-soon" }, "Coming soon: I'm working on switches so you can pick Sync to my other devices or Just this device for your settings. Nothing's switched yet, so everything above works like it always did.")),
      // Nov 8 2026 (LooscidID cleanup): Download my Dreams lives on Download and back up now; this links there.
      sec("data", "Your Dreams on Rem", N.LcRemData ? lh(N.LcRemData, { downloadLink: link("rem-download", "settings_backup", null, "Download my Dreams, with your other backups", function () { Looscid.LC_BK_FROM = "rem"; setTimeout(function () { const h = document.getElementById("bk-d-h"); if (h) h.focus(); }, 450); }) }) : null),
      lh('p', { className: "lc-i27-foot" }, "Want your public Dreams on other networks too? ", link("rem-bridges-link", "settings_account", { tab: "connectionbase", from: "rem" }, "Turn on Bridges"))));
}
Looscid.RemSettings = RemSettings;
// Opens the Rem screen (or another screen, "to") in place of a LooscidID page that moved.
function LcGoRem({ navigate, to, focus }) {
  useEffect(function () { navigate(to || "settings_rem");
    if (focus) setTimeout(function () { const el = document.getElementById(focus); if (el) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus(); } }, 500); }, []);
  return null;
}
Looscid.LC_FORCED = {}; // Private account forces two Permissions
// What each event is called, for previews, mapping and captions.
// Preview button names in sentence case without losing proper terms: "Preview new Dream sound", never "new dream".
// Build 152 fix: an unavailable radio or checkbox, instead of native disabled: VoiceOver still finds it (aria-disabled),
// choosing it changes nothing, and it says why once through #looscid-live.
// The same pass: the messages under Words, Section names, Soundpack import, Keyboard and Backup were role="status" live
// regions as well as being said through announce(), so they were spoken twice; they're plain text now.
function lcOffInput(why) { return { "aria-disabled": "true", onChange: function () {}, onClick: function (e) { e.preventDefault(); announce(why); } }; }
function lcLowerFirst(s) { s = String(s || ""); return /^(Dream|Redream|Looscid|Cherry|Nostr)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); }
const LC_EVENTS = [["send", "Send"], ["like", "Like"], ["newDream", "New Dream"], ["error", "Error"], ["alerts", "Alert"], ["feedSwitch", "Feed switch"], ["focus", "Focus move"], ["open", "Open"], ["close", "Close"], ["run", "Done"], ["link", "Link"], ["boot", "Boot chime"]];
Looscid.LC_EVENTS = LC_EVENTS;
const LC_AUDIO_EXT = { wav: "audio/wav", mp3: "audio/mpeg", ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/ogg", m4a: "audio/mp4", aac: "audio/aac", webm: "audio/webm", flac: "audio/flac" };
Looscid.LC_AUDIO_EXT = LC_AUDIO_EXT;
const LC_PACK_LIMITS = { fileBytes: 1024 * 1024, totalBytes: 8 * 1024 * 1024, files: 24, seconds: 3 };
Looscid.LC_PACK_LIMITS = LC_PACK_LIMITS;
const lcPackPut = function (v) { return lcIdbDo("readwrite", function (s) { return s.put(v, "custom"); }); };
Looscid.lcPackPut = lcPackPut;
const lcPackDel = function () { return lcIdbDo("readwrite", function (s) { return s.delete("custom"); }); };
Looscid.lcPackDel = lcPackDel;
// A small zip reader: stored and deflated entries (DecompressionStream "deflate-raw").
async function lcUnzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf); let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("That file isn't a zip.");
  const count = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); const out = [];
  for (let n = 0; n < count && n < 200; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
    const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), loc = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen)); p += 46 + nlen + xlen + clen;
    if (/\/$/.test(name) || /(^|\/)(__MACOSX|\.)/.test(name)) continue;
    const ds = loc + 30 + dv.getUint16(loc + 26, true) + dv.getUint16(loc + 28, true), raw = u8.slice(ds, ds + csize);
    let data;
    if (method === 0) data = raw.buffer;
    else if (method === 8) {
      if (typeof DecompressionStream === "undefined") throw new Error("This browser can't open compressed zips. Add the files one by one instead.");
      data = await new Response(new Response(new Blob([raw])).body.pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();
    }
    else { out.push({ name: name.split("/").pop(), size: usize, bad: "uses a zip method Looscid can't open" }); continue; }
    out.push({ name: name.split("/").pop(), size: data.byteLength, data: data });
  }
  return out;
}
// Check files: audio type by extension and header, size, and that it decodes and is short.
async function lcCheckPackFiles(entries) {
  const ok = [], bad = []; let total = 0;
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  for (const f of entries) {
    if (f.bad) { bad.push(f.name + ": " + f.bad); continue; }
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    if (!LC_AUDIO_EXT[ext]) { bad.push(f.name + ": not an audio file"); continue; }
    if (f.size > LC_PACK_LIMITS.fileBytes) { bad.push(f.name + ": bigger than 1 MB"); continue; }
    if (ok.length >= LC_PACK_LIMITS.files) { bad.push(f.name + ": more than " + LC_PACK_LIMITS.files + " files"); continue; }
    if (total + f.size > LC_PACK_LIMITS.totalBytes) { bad.push(f.name + ": the pack would pass 8 MB"); continue; }
    let dur = null;
    try { if (AC) { const ctx = new AC(1, 44100, 44100); const b = await ctx.decodeAudioData(f.data.slice(0)); dur = b.duration; } }
    catch (e) { bad.push(f.name + ": couldn't be played as audio"); continue; }
    if (dur !== null && dur > LC_PACK_LIMITS.seconds) { bad.push(f.name + ": longer than 3 seconds"); continue; }
    total += f.size; ok.push({ name: f.name, type: LC_AUDIO_EXT[ext], size: f.size, data: f.data, dur: dur });
  }
  return { ok: ok, bad: bad };
}
function lcAutoMap(files) {
  const map = {}, words = { send: ["send", "sent", "post"], like: ["like", "heart", "fav"], newDream: ["new", "dream", "incoming", "notify"], error: ["error", "fail", "bad", "wrong"], alerts: ["alert", "notification", "ding", "bell"], feedSwitch: ["feed", "switch", "tab"], focus: ["focus", "tick", "swipe", "move"], open: ["open"], close: ["close"], run: ["done", "run", "ok", "success"], link: ["link", "chirp"], boot: ["boot", "startup", "chime"] };
  LC_EVENTS.forEach(function (ev) { const f = files.find(function (x) { const n = x.name.toLowerCase(); return (words[ev[0]] || []).some(function (w) { return n.indexOf(w) >= 0; }); }); if (f) map[ev[0]] = f.name; });
  return map;
}
const LOOSCID_FEATURE_BUILDS = 137; // builds without the fix updates
Looscid.LOOSCID_FEATURE_BUILDS = LOOSCID_FEATURE_BUILDS;
const LOOSCID_FIXES = 57;
Looscid.LOOSCID_FIXES = LOOSCID_FIXES;
/* Round 7.41 (Carter, Oct 26 2026): What's new is written in my voice ("I fixed...", "I added..."), short.
   Round 7.42 (Carter, Oct 26 2026 7:11 and 7:15 PM: "code names for all builds no matter what past also", "The code names comes
   before the build info"): EVERY build has a codename (the codename field), and this list is the one place they live. Shown
   everywhere. Round 7.43 (Carter: "Never abandon the old version text"): shown as the codename, a colon, then build 191's
   exact version text: "Midnight Snack: Looscid 2026.135.56 (191)", no Round (lcCodenamed in core.js). A new build needs a
   new codename here, in LOOSCID_CODENAME (core.js), version.json and the CHANGELOG.md heading. No repeats. */
const LC_VERSION_HISTORY = [
  { version: LOOSCID_VERSION, build: 200, released: LOOSCID_RELEASED, title: (window.Looscid && Looscid.LOOSCID_CODENAME ? `${Looscid.LOOSCID_CODENAME}: Looscid ${Looscid.LOOSCID_VERSION} (${Looscid.LOOSCID_BUILD})` : "Looscid"), codename: (window.Looscid && Looscid.LOOSCID_CODENAME) || "", notes: [
    "Friends and Local are feed tabs again, and Federated is no longer a tab.",
    "The Feed mode choices above the tabs are gone, so the tab strip is right at the top.",
    "Each feed keeps its own sort controls under the tabs."
  ] },
  { version: "2026.139.57", build: 196, released: LOOSCID_RELEASED, title: "Round 7.52", codename: "Welcome Mat", notes: [
    "I moved follows to Rem, added Dream controls and updated the Help Center."
  ] },
  { version: "2026.138.57", build: 195, released: "2026-10-29T04:17:44Z", title: "Round 7.51", codename: "Recipe Card", notes: [
    "The Help Center is brand new, for total beginners. Step-by-step articles in four collections: Getting Started; Dreams, replies and threads; Chats, Circles and Cherry; and Settings, privacy and backup.",
    "When an article says to go somewhere, it's a real link that opens that screen, with the way to get there after it, like Open Backup (Profile, More, Settings, General).",
    "New course: Looscid Basics. Nine short lessons with a Next button. Your progress is saved only on your device.",
    "Contact Us is in the Help Center: Report a bug on GitHub, or tell us on the Looscid Discord. No email.",
    "The Help Center has its own website now, at looscid.github.io/Looscid/help/, and every collection and article has its own link you can share.",
    "Create only shows what works: Dream, Circle, List, New Chat and New Chat with Cherry. Its close button says Close Creation Options.",
    "Options has a capital O everywhere: Dreamor Options, Thread Options, Reply Options, Chat Options, Alert Options, Create Options and Member Options.",
    "The Looscid logo's alt text is just Looscid. Looscid links show a preview card, and the Help Center's do too.",
    "Looscid is for everyone, on any phone or computer, so its descriptions say that now.",
    "This one's codename is Recipe Card, because the Help Center is step by step now, like a good recipe.",
  ] },
  { version: "2026.137.57", build: 194, released: "2026-10-27T00:59:52Z", title: "Round 7.44", codename: "Night Badge", notes: [
    "The Looscid logo now shows at the top of every page and on the welcome screen.",
    "It sits at the top left, next to Create. VoiceOver says it once, as Looscid, image. On the first welcome screen it's hidden from VoiceOver, because the heading right under it already says Welcome to Looscid.",
    "The changelog page and the status page show it too.",
    "This one's codename is Night Badge, because Looscid finally wears its badge.",
  ] },
  { version: "2026.136.57", build: 193, released: "2026-10-26T23:41:44Z", title: "Round 7.43", codename: "Old Pajamas", notes: [
    "Codenames now sit up top, and the old version style is back. Like Midnight Snack: Looscid 2026.135.56 (191). No more Round text in the name.",
    "The version text is exactly how it was before build 192. The codename just goes in front of it, with a colon. Same in About, the version history, What's new, Updates, System info, the changelog page, the Dev menu, Report a bug, Send Feedback and the update banner.",
    "This one's codename is Old Pajamas, because the old style is the comfy one.",
  ] },
  { version: "2026.136.56", build: 192, released: "2026-10-26T23:24:42Z", title: "Round 7.42", codename: "Name Tag", notes: [
    "I gave every build a codename, all the way back to Round 6. Build 136 is Fresh Pillow, 186 is Robot Lullaby, 188 is Lights Out, and this one is Name Tag.",
    "The codename comes first now, then the build: like Midnight Snack (Build 191, Round 7.41). Same everywhere: About, the version history, What's new, the changelog page, the Dev menu, Report a bug and the update banner.",
    "The Dev menu countdown says 3 more taps, 2 more taps and 1 more tap now. The 2 and the 1 were getting swallowed.",
    "Reset on the Appearance page puts your heading character back to the Robot, surrounding the label, on everything. Even if you picked None before.",
  ] },
  { version: "2026.135.56", build: 191, released: "2026-10-26T23:08:43Z", title: "Round 7.41", codename: "Midnight Snack", notes: [
    "I gave Looscid some personality. It's a side project made by one kid (me) and Tab, so now it sounds like it, not like a big company.",
    "I rewrote the empty screens, error messages and loading lines. They're a little funny now, and they still tell you what to do.",
    "About tells my story now, and there's a public Known bugs list. No hiding stuff.",
    "Terms and Privacy are in plain English. Same promises, fewer big words.",
    "I added Report a bug, in Help Center and in About. It opens a new GitHub issue with your build and device already filled in, and there's a link to the Discord too.",
    "Credits thanks the testers and the Discord now, and the footer says Co-written with Tab.",
    "Home has a Now working on line, so you can see what I'm building next.",
    "You can pick the heading character now, in Settings, Customization, Appearance: Robot, Bullet, Star, Sparkle, Diamond or None. You also pick where it goes (before, after or both sides) and what it shows on (page headings, section headings, tabs, buttons, links). Still one space between it and the label.",
    "Every Round gets a codename now. This one is Midnight Snack.",
    "There might be a secret or two hidden in here. I'm not saying where."
  ] },
  { version: "2026.134.56", build: 190, released: "2026-10-26T22:29:20Z", title: "Round 7.40", codename: "Tucked In", notes: [
    "I tightened up the robots. On Home they sit inside the heading now, so it reads as one heading: robot, Home, robot. Every page title and section heading works the same way. On For You and the other tabs there's one space between each robot and the label, not two, and buttons and links got the same fix."
  ] },
  { version: "2026.134.55", build: 189, released: "2026-10-26T22:08:59Z", title: "Round 7.39", codename: "Daydream", notes: [
    "New slogan: Just Dream. Home is now called \u201cLooscid - Just Dream\u201d, and the slogan is on the startup screen, Welcome, About, the changelog page and the link previews when you share Looscid. Accessibility first is still how Looscid is made."
  ] },
  { version: "2026.133.55", build: 188, released: "2026-10-26T21:31:08Z", title: "Round 7.38", codename: "Lights Out", notes: [
    "New: Logout is the last row of Settings, in its own group, like Sign Out on iPhone. It asks first, then does the same thing as Logout in your profile's More: it removes your login methods from this device (a Nostr key saved here is deleted) and your LooscidID starts fresh. Your Dreams and settings stay. Settings Order keeps it last, and Search and the Commandbar find it when you type logout or sign out.",
    "Logout is one word everywhere now, like Login (Carter: it's Logout, not two words): your profile's More, the confirmation, Help Center, What's new and what Looscid says when it's done.",
    "Your LooscidID card in Settings reads like the account row on iPhone: your name, your @handle, then \u201cLooscidID, keys, logins and devices\u201d. It's still the only row that shows values.",
    "Settings looks more polished: a bigger title, a rounder search field, rounder cards, a little more space and no gradients, in Looscid's own colors (visual polish inspired by VoltAgent's awesome-design-md)."
  ] },
  { version: "2026.132.55", build: 187, released: "2026-10-26T21:09:03Z", title: "Round 7.37", codename: "Apple Pie", notes: [
    "New: Settings looks and works like iOS Settings (full Apple Mode). Search is at the top, then your LooscidID card, then short grouped lists: Alerts, Chats and Earcons; Accessibility, Customization, Privacy and Cherry; General; and Help Center. Every row opens its own page, Back comes right back to that row, and each group has a short footer saying what it's for.",
    "Moved and renamed, with every setting and every saved value kept: Customizability is now Customization, and Tab Bar and Profile Tabs live in it. Intelligence is now Cherry. The new General page holds About, a new Updates page, Keyboard (was Keyboard shortcuts), Commandbar (was in Accessibility), Backup (was Settings backup), Labs (was Looscid Labs) and Reset. In Customization: Appearance (was Theme and colors), Feeds (was Feeds and home) and Media (was Media and translation). In Accessibility: Motion (was Motion and seizure) and Motor (was Motor and switch). Earcons is at the top of Settings only.",
    "New: Privacy's sections, Sense's General, Speech, Verbosity and Braille, and LooscidID's sections are now rows that each open their own page, instead of an accordion or tabs. Private account and Let others share my Dreams sit at the top of Privacy.",
    "New: Settings Order, in Customization: Default (grouped), Alphabetical, or Custom with Move up and Move down on each row. LooscidID stays first and Help Center stays last. It's saved in Settings backup.",
    "Fix: Settings search results read their name and their path apart, like \u201cText size, Accessibility, Vision\u201d (they ran together). Search also lists every page, understands words like notifications, DMs and dark mode, still finds things by their old names, and keeps what you typed when you come Back.",
    "Tab Bar and Profile Tabs now say where a tab moved, like \u201cHome, moved to (2 of 5)\u201d."
  ] },
  { version: "2026.131.55", build: 186, released: "2026-10-26T20:00:54Z", title: "Round 7.36", codename: "Robot Lullaby", notes: [
    "New: Unspeakable characters around headings and buttons, with a switch in Settings. A small robot character (the Font Awesome robot, U+F544) now sits before and after the text of headings, buttons (collapsibles too), tabs, links, menu buttons and menu items. VoiceOver reads it as \u201cunspeakable\u201d and braille shows a dot pattern; on screen it's a small robot. It's on by default. Turn it off in Settings, Accessibility, Sense, General: \u201cUnspeakable characters\u201d, and it's gone everywhere. Radio buttons, switches and checkboxes never get it.",
    "New: The Feed picker in Pop-up button mode (Settings, Customizability, Feeds, Feed switching) shows the feeds as real radio buttons, built just like the ones in Privacy settings: a Feeds group with one radio per feed. Opening it puts you on the current feed, the arrow keys switch feeds, and Enter or Escape closes it and goes back to the Feed button.",
  ] },
  { version: "2026.130.55", build: 185, released: "2026-10-26T11:24:49Z", title: "Round 7.35", codename: "Sleepover", notes: [
    "New: the footer's Social links include Discord, after YouTube. It opens the Looscid Discord in a new tab, where you can hang out, share feedback and talk accessibility.",
  ] },
  { version: "2026.129.55", build: 184, released: "2026-10-26T10:52:33Z", title: "Round 7.34", codename: "Cherry on Top", notes: [
    "Fix: Cherry's \"Cherry settings\" button opens Settings, Intelligence as before, and Back now comes right back to Cherry, on that button (it went to the top of Settings). Cherry's own Back still goes where you opened Cherry from.",
  ] },
  { version: "2026.129.54", build: 183, released: "2026-10-26T10:46:12Z", title: "Round 7.33", codename: "Yarn Ball", notes: [
    "New: a Followed Threads tab on your profile, right after Lists, listing every thread you follow, newest first, each with Unfollow Thread. It uses the same list as Follow Thread, so following or unfollowing anywhere updates it right away.",
    "New: Settings, Privacy, Followed Threads has \"Show followed threads on my profile\". It's off until you turn it on. You always see your own tab; with it on, others see it too (try View as others).",
  ] },
  { version: "2026.128.54", build: 182, released: "2026-10-26T10:41:58Z", title: "Round 7.32", codename: "Quiet Hours", notes: [
    "Fix: Inbox shows the Send a message button only when Chats is selected. On Alerts it's gone, so Alerts has just Mark all read and Alerts settings.",
  ] },
  { version: "2026.128.53", build: 181, released: "2026-10-26T10:40:51Z", title: "Round 7.31", codename: "Grocery List", notes: [
    "Fix: Create's Custom Feed is now List, and it works. It opens Lists with focus in New list name (a list is a custom feed you can pin to Home). Back goes to where you opened Create.",
  ] },
  { version: "2026.128.52", build: 180, released: "2026-10-26T10:39:39Z", title: "Round 7.30", codename: "Late Night Call", notes: [
    "Fix: Create, New Chat works now. It opens the same Send a message form as Inbox, Chats, with focus in To. Back goes to Inbox, Chats.",
  ] },
  { version: "2026.128.51", build: 179, released: "2026-10-26T05:55:52Z", title: "Round 7.29", codename: "Locked Diary", notes: [
    "Fix: Settings, Privacy says why it matters and links to the policy. Under the intro: \"We care about your privacy. Your Dreams, settings and chats stay on this device until you choose to send or share them. We don't sell your data, track you or show ads.\" Then a Privacy Policy link that opens the policy page, and Back comes right back to Privacy.",
  ] },
  { version: "2026.128.50", build: 178, released: "2026-10-26T05:53:26Z", title: "Round 7.28", codename: "Comfy Blanket", notes: [
    "Fix: collapsible buttons are plain buttons now, not headings. VoiceOver on iPhone reads just the name and collapsed or expanded, like \"Permissions, button, collapsed\". This covers the Privacy sections, the Reset groups and Commandbar's output toggle.",
  ] },
  { version: "2026.128.49", build: 177, released: "2026-10-26T05:01:30Z", title: "Round 7.27", codename: "Fridge Magnet", notes: [
    "Feature: pin someone's profile as a tab. Their profile's More has Pin as a feed tab (a tab on Home with just their Dreams) and Add to tab bar (their own tab at the bottom, before Profile), with Unpin feed tab and Remove from tab bar to undo. Settings, Tab Bar orders it like any other tab.",
  ] },
  { version: "2026.127.49", build: 176, released: "2026-10-26T05:00:03Z", title: "Round 7.26", codename: "Do Not Disturb", notes: [
    "Feature: chats can be muted. A chat's More has Mute (and Unmute): its new messages still come in and count as unread, but they're never said aloud or sounded. Each chat's More is now Reply, Pin, Mute, Mark read or Mark unread, Delete and Block, and a muted chat says \"muted\" after its name.",
  ] },
  { version: "2026.126.49", build: 175, released: "2026-10-26T04:59:17Z", title: "Round 7.25", codename: "Sharing Plate", notes: [
    "Feature: Settings, Privacy, Permissions has Let others share my Dreams (on by default). Turn it off and Share is hidden for everyone but you on the Dreams you send from then on. Dreams you already sent keep sharing on, and other Nostr apps may not follow it.",
  ] },
  { version: "2026.125.49", build: 174, released: "2026-10-26T04:56:58Z", title: "Round 7.24", codename: "Dream Journal", notes: [
    "Feature: the changelog has its own page at looscid.github.io/Looscid/changelog, with its own link preview. One Version button lists every version from the first to the newest; pick one to read what changed in it. The footer's About group links to it.",
  ] },
  { version: "2026.124.49", build: 173, released: "2026-10-26T04:54:36Z", title: "Round 7.23", codename: "Musical Chairs", notes: [
    "Feature: you can reorder the tab bar from your profile's More: Reorder tab bar opens Settings, Tab Bar, and Back brings you back to your profile. The old Reorder tabs item is now called Reorder profile tabs, so the two are easy to tell apart.",
  ] },
  { version: "2026.123.49", build: 172, released: "2026-10-26T04:53:31Z", title: "Round 7.22", codename: "Alarm Clock", notes: [
    "Feature: Looscid on your Home Screen tells you when there's an update. When a new version ships, a banner at the top says \"Update available\" with the version, and an Update button and Later. It's said once, politely, and focus stays where it is.",
    "It checks when Looscid opens, every 10 minutes, and whenever you come back to it, including a Home Screen app waking up. Update gets the new files past the cache before reloading, so you really land on the new version. Anything you're writing is kept.",
  ] },
  { version: "2026.122.49", build: 171, released: "2026-10-26T04:52:23Z", title: "Round 7.21", codename: "Sneak Peek", notes: [
    "Fix: links to Looscid show a preview again, in iMessage and everywhere else. The title, description, share card and icons now come first on the page, before anything else loads, and the share card is a full-size 1200 by 630 image with the Looscid logo and name.",
  ] },
  { version: "2026.122.48", build: 170, released: "2026-10-26T04:51:06Z", title: "Round 7.20", codename: "Pizza Slices", notes: [
    "Fix: counts read the same way everywhere, in parens and said once. A filter says \"Unread (8)\", never \"Unread (8 Unread\". The Inbox tab says \"Inbox (5)\", and your profile's More says \"Inbox (5)\", \"Alerts (2)\" and \"Chats (3)\" instead of \"Inbox, 5 unread\".",
    "Profile Circle filters say \"Member (3)\" instead of \"Member, 3 circles\". A chat says \"Ava (2 unread)\". Mark all as read says \"Mark all as read (4)\". A thread's heading says \"Thread (5 Dreams)\", and Reading mode says \"Reading mode (Dream 2 of 9)\".",
  ] },
  { version: "2026.122.47", build: 169, released: "2026-10-26T04:49:40Z", title: "Round 7.19", codename: "Pillow Talk", notes: [
    "Feature: Chats has its own filters: DMs, Requests, Pinned and Deleted. There's no All and no Circles in Chats.",
    "Unread isn't a filter. DMs and Pinned have a \"Show unread only\" switch instead.",
    "Requests holds messages from people Who can message me doesn't allow. They stay silent there until you Accept, which moves them to DMs. Each request also has Open, Delete and Block.",
    "Each chat's More button has Pin or Unpin, Mark read or Mark unread, Delete and Block. Pinned chats are also first in DMs. A deleted chat waits in Deleted with Restore, and comes back by itself when a new message arrives.",
  ] },
  { version: "2026.121.47", build: 168, released: "2026-10-26T04:47:46Z", title: "Round 7.18", codename: "Noodle Trail", notes: [
    "Feature: Follow Thread. Every Dream in a thread, the first one and every reply, has Follow Thread in its More menu, and Unfollow Thread once you follow. It's one setting per thread, so every menu in that thread changes together.",
    "Followed Threads is its own filter in Inbox, Alerts. New replies in threads you follow land there, not in Replies. Manage Followed Threads at the top lists every thread you follow, each with Unfollow Thread. An alert from a followed thread has Unfollow Thread in its More menu too.",
    "A Like never follows a thread. If you like a couple of Dreams in the same thread in a row, Looscid offers once: \"You liked a few dreams in this thread. Follow it to see new ones?\" with Follow Thread and No thanks. It's said politely, and focus stays where it is.",
  ] },
  { version: "2026.120.47", build: 167, released: "2026-10-26T04:44:49Z", title: "Round 7.17", codename: "Breakfast in Bed", notes: [
    "Feature: the Alerts tab is now Inbox. Inbox has two views, Alerts (likes, replies, mentions, follows and Circles) and Chats (what was Messages).",
    "One menu button at the top picks the view. It reads \"Showing Alerts, 12\", and its menu has \"Alerts (12)\" and \"Chats (3)\". It's a button, not a tab, so the filters below it are the only tabs on the page.",
    "Alerts has one filter row: All, Unread, Circles (new), Replies, Mentions, Likes, Redreams, Quotes, New Dreamor and Deleted Dreams. A filter with something new says how many in parens, like \"Replies (3)\".",
    "The Inbox tab's badge counts Alerts and Chats together, and reads \"Inbox (5)\". Your profile's More and Commandbar say Inbox too (\"open inbox\", \"open alerts\", \"open chats\"); old Alerts addresses still open it, and a saved Messages tab opens Chats.",
  ] },
  { version: "2026.119.47", build: 166, released: "2026-10-25T05:00:10Z", title: "Round 7.16", codename: "Light Breakfast", notes: [
    "Feature: a leaner Home. The feed tabs come right after the Home heading: no Cherry button and no welcome line. Each feed has only its Sort button (Latest or Popular) above it, Federated too.",
    "For You's Show following switches, Federated's Networks and Pin a tab moved to Settings, Customizability, Feeds and home, so you set them once. Feed tabs can still be unpinned from the tab itself.",
    "Federated is Latest or Popular. Local (Dreams from around you) is gone, and a rough area it saved on this device is removed. Mastodon and Bluesky are no longer listed as Coming soon.",
    "Swipe is gone from Feed switching; Tabs and Pop-up button stay. If you picked Swipe, you get Tabs.",
    "Each Dream's More menu is shorter: no Like (the Like button is right there), no View profile (the name opens it), no Ask Cherry, no Pin thread as a tab (Subscribe to thread stays), and no dimmed Report. Read this Dream and Hear thread show only with Read aloud in Dream menus on, in Settings, Accessibility, Speech.",
    "No more Cherry cards or Cherry insights in the feed. An empty Following feed offers Find people in Discover.",
    "Discover: Filters has only Verified, the one that works. Join on a Circle result works, and Follow always works. Your profile's More has Circles instead of a Discover page, and Settings no longer has an Apps row.",
  ] },
  { version: "2026.118.47", build: 165, released: "2026-10-25T04:45:12Z", title: "Round 7.15", codename: "Fuzzy Slippers", notes: [
    "Fix: a cleaner footer. Four short groups: Social (GitHub, X, YouTube), Legal (Terms, Privacy, Rules, Child Safety, License), About (About Looscid, Accessibility, Credits) and Download. They sit side by side when there is room.",
    "The Linux edition is no longer offered, so it's gone from the footer.",
  ] },
  { version: "2026.118.46", build: 164, released: "2026-10-24T16:04:37Z", title: "Round 7.14", codename: "Selfie Toast", notes: [
    "Feature: the More tab is now Profile, and it opens your own profile. It is still the last tab, always shown.",
    "Feature: profiles have a More button after the name. On your profile it holds Edit profile, Share profile, Copy link, Copy username, View as others see it, Reorder tabs, Lists and Drafts; then Cherry, Discover, Create, Alerts, Settings, Commandbar, Help and Commands; then Credits, Feedback and Logout, last. Logout asks first.",
    "Feature: on someone else's profile, More starts with Share profile, Copy link, Add to list, Mute, Block and Report (Report stays unavailable until Looscid has somewhere to send reports), then Follow, Message and the other options it already had.",
    "Liked is a tab on your profile. The Liked address and the liked command open that tab.",
    "Back from a page opened from More (like Settings or Discover) goes to your profile, on its More button.",
    "Loostore is no longer linked anywhere in Looscid: not in More, Help Center or Commandbar.",
    "Fix: a pop-up menu with groups names each group the right way for screen readers.",
  ] },
  { version: "2026.117.46", build: 163, released: "2026-10-24T15:38:57Z", title: "Round 7.13", codename: "Candy Shop", notes: [
    "Fix: More has one Loostore link instead of Apps and Projects. Loostore lists every app and project in one place, each on its own site, and opens in a new tab.",
  ] },
  { version: "2026.117.45", build: 162, released: "2026-10-23T23:30:02Z", title: "Round 7.12", codename: "Taco Tuesday", notes: [
    "Fix: every set of tabs tells screen readers each tab's place, like \u201cHome, tab, 1 of 5\u201d, so VoiceOver on iPhone can say it. Tab names don't change.",
    "Fix: Circles tabs work with the arrow keys, Home and End, like the other tabs.",
    "Fix: clearing the Discover search on All or Dreams goes back to Trending.",
  ] },
  { version: "2026.117.44", build: 161, released: "2026-10-20T19:17:55Z", title: "Round 7.11", codename: "Cereal Box", notes: [
    "Fix: the NexOS download now uses the name Carter.",
  ] },
  { version: "2026.117.43", build: 160, released: "2026-10-20T18:39:41Z", title: "Round 7.10", codename: "Warm Milk", notes: [
    "Fix: credits on the Legal page now use the name Carter.",
  ] },
  { version: "2026.117.42", build: 159, released: "2026-10-14T21:38:44Z", title: "Round 7.9", codename: "Shooting Star", notes: [
    "Fix: in Insomnia, the first tap or double tap after closing the Starfield screensaver works right away. Only the touch or key that closed it is held back, so it still can't press what's underneath or reopen the screensaver.",
  ] },
  { version: "2026.117.41", build: 158, released: "2026-10-14T21:37:53Z", title: "Round 7.8", codename: "Desk Nap", notes: [
    "Fix: on a computer, Insomnia inside Looscid looks the way it did before Round 7.3 again: the taskbar sits at the bottom of its frame and windows like Soundscape.exe open over the desktop. The scrolling phone layout is for touch screens only.",
  ] },
  { version: "2026.117.40", build: 157, released: "2026-10-14T21:37:26Z", title: "Round 7.7", codename: "Counting Sheep", notes: [
    "Fix: on someone else's Liked tab, your Dreams that are saved on this device no longer say 0 Likes. They count at least that Dreamor's like and show their real age.",
  ] },
  { version: "2026.117.39", build: 156, released: "2026-10-14T21:37:09Z", title: "Round 7.6", codename: "Leftovers", notes: [
    "Fix: the Liked tab switches are gone from Settings, Privacy, and your own Liked tab no longer mentions them. They did nothing any more: on your profile, other people only ever see the Dreams of theirs that you liked.",
  ] },
  { version: "2026.117.38", build: 155, released: "2026-10-14T21:36:22Z", title: "Round 7.5", codename: "Snooze Button", notes: [
    "Fix: Sense is no longer pinned at the top of Settings. It lives in one place, Settings, Accessibility, Sense, and open sense, Find a setting and Help still go straight there.",
  ] },
  { version: "2026.117.37", build: 154, released: "2026-10-14T20:07:53Z", title: "Round 7.4", codename: "Main Course", notes: [
    "Fix: the accessibility commitment, About and license links point at the main branch, now that preview is main.",
  ] },
  { version: "2026.117.36", build: 153, released: "2026-10-14T20:07:06Z", title: "Round 7.3", codename: "Insomnia Cookies", notes: [
    "Fix: Insomnia opened from Apps works on phones. Looscid now tells it it's inside Looscid, so its own flash notice no longer covers the desktop and Escape goes back. On a phone the page scrolls normally instead of nesting scroll boxes, so tapping an icon or a control opens it instead of only scrolling to it. Back and Escape return to the Apps page you came from, on the Insomnia row. Memeprojects is opened the same way, and in Desktop a soundscape you leave playing keeps playing after you close Insomnia OS.",
  ] },
  { version: "2026.117.35", build: 152, released: "2026-10-14T19:55:33Z", title: "Round 7.2", codename: "Two Scoops", notes: [
    "Fix: Liked and Mutual likes are one tab now, Liked. On your own profile it shows everything you liked. On someone else's it shows only the Dreams of yours that they liked, read from their likes on Nostr, or says they haven't liked any yet; when you're not logged in it says so. Saved Dreams there show their real time and likes, not 1 minute ago and 0 Likes. A saved tab order or backup with Mutual likes still loads.",
  ] },
  { version: "2026.117.34", build: 151, released: "2026-10-14T19:46:17Z", title: "Round 7.1", codename: "Pajama Party", notes: [
    "Fix: the made-up Admin Panel is gone. Looscid is a Nostr app with no central admin, so nobody is shown as an administrator any more: no Admin Access on More, no ADMIN badge or star by your name, and the /Admin address now opens Home like any address that has no page.",
  ] },
  { version: "2026.117.33", build: 150, released: "2026-10-14T06:38:46Z", title: "Round 7", codename: "Moonrise", notes: [
    "Round 7: a feature update, asked for by 2three1y. Built in steps, one commit each.",
    "Every menu, sheet, dialog and pop-up is truly modal (2three1y: after the last item in Create, VoiceOver read Home and the status page behind it). While one is open, everything outside it is hidden from VoiceOver, braille and the keyboard; Tab and Shift+Tab stay inside a dialog; when it closes, focus goes back to the button that opened it. The live announcer still speaks. Covers Create, More, the Commandbar, pop-up menus, Dream options, alerts, Circle sheets and Reset. Escape now closes More too.",
    "Fix (2three1y, testing on iPhone): VoiceOver read a whole menu's contents as its hint. Every menu, sheet and dialog now has one short hint of its own: menus say Swipe to choose. Escape or a two-finger scrub closes; sheets and dialogs say Swipe to move through it. Escape or a two-finger scrub closes. Only the menu or dialog itself has a hint, never a button or other control.",
    "Braille roles like a BrailleNote (KeySoft): every button shows edbt instead of btn, a radio button shows ⠺⠿⠗ when it's on and ⠺⠤⠗ when it's off, and a checkbox shows ⠸⠿⠇ when it's on and ⠸⠤⠇ when it's off. BrailleNote is the new Button style on braille and the default (iPhone btn moves to it once). Braille only: nothing changes on screen, and speech still says button, radio button and checkbox with their state. Still to be checked on a real iPhone with a braille display.",
    "The settings page for screen readers and braille is called Sense now, everywhere: Settings, Accessibility, Find a setting, the Commandbar (open sense works, and the old words still work), Help Center and status. The tabs inside are the same.",
    "Pitch cues moved from the Verbosity tab to the Speech tab: the switch, the Pitch cue for checkboxes and Preview every pitch cue. Moved only: the cues, the settings and what they sound like are exactly the same.",
    "Settings are laid out like Feditext's Preferences: rows that follow each other join into one rounded group with thin lines between them, the value (On, Off) sits on the right in grey, and section headings are small and grey above their group. Only the look changed.",
    "Profiles: the header count is in parentheses, like Dreams (400), and it updates live. If the Dreamor publishes while you're on their profile (your own too), Looscid says “<their name> just published”. Focus never moves.",
    "Profiles: the header shows the exact moment you joined, like Joined Sunday, October 11, 2026 at 3:12 PM (Eastern Time), in your own time zone, the same as About. Older LooscidIDs that only kept the month now show the full date and time too.",
    "Profiles: the top button is called Dreamor options instead of More. Same list, same behavior.",
    "The Home tab before the feed tabs is gone: the feed tabs start at For You. If you were on Home, you land on For You.",
    "Thread view, like 2three1y's Feditext idea: opening a Dream's replies shows just that Dream. Expand thread shows the whole thread, the Dreams above it and every reply; the same button then says Collapse thread. The words change in place and focus stays on the button.",
    "Each Dream's options button is Feditext's More button now. Its pop-up starts with Feditext's items in Feditext's order: Like (Feditext's Bookmark), Mute, Block, and Report (coming soon) for someone else's Dream, then Looscid's own (Read, Hear thread, Translate, Share, profile, Ask Cherry). Closing it says Close More.",
    "Help in More is a real pop-up menu button now (2three1y, 4:36 PM): it opens a menu with Help Center and Commands. Up and Down move, Enter opens, Escape closes it and puts you back on Help. Commands isn't its own section in More anymore. Back from Commands puts you on Help.",
    "Liked: the Images only checkbox is gone. Liked has a Media tab (after Dreams) that starts with Show: Photos, GIFs and Videos, three checkboxes, all on; turn any off and Looscid says how many liked Dreams are left.",
    "Back sounds (2three1y: Liked's Back played no sound): every Back was checked. Liked, your own profile and Apps now go Back the same way Settings screens do: More opens again on the button you came from, with the same Back sound.",
    "Undo words: Unredream, Unquote Dream, and Unlike / Unliked, everywhere they appear (the old two-word Undo labels are gone).",
    "Memeprojects is one word everywhere now (2three1y: it is Memeprojects, not Meme Projects): Apps, Projects, the Commandbar (open memeprojects; the old words still work), Find a setting, Help Center, Credits and Looscid OS.",
    "Cherry has its own page called Cherry - DO IT YOUR WAY (More just links to it). The Try asking suggestions and the canned answer are gone: when Cherry doesn't understand, it says so and changes nothing. New Chat is at the top, then Your History with All and Pinned, then the chat you're in. Each chat has a Chat options pop-up menu: Pin or Unpin, Edit name, Project and Share access (both coming soon), Delete (asks first), New Chat, History and Close Menu. Capitals never matter to Cherry.",
    "Settings, Intelligence has three new pages for Cherry, kept apart from the feed settings: Memory (save chats in Your History on or off, Delete all chats), Tools (what Cherry may do for you, all on to start; a tool that's off is never run) and What Cherry did (everything Cherry did, with Undo; it used to be on the Cherry page).",
    "Credits and open source is rewritten in my own words: it starts with \"This page is where I say thanks\", my own projects have their own section, every license is a link to that project's real license, and every project has a link like \"NexOS on GitHub\" instead of a raw web address.",
    "Create Circle makes a real Circle now (2three1y: it just closed the sheet). It opens your new Circle with focus on its name and says \"Circle created\" once. Circles you make stay after a reload: they're kept on this device as looscid_circles, and Settings backup exports and imports them (older backups still import).",
    "The old Dream Board name is gone, even under the hood (2three1y): everything Looscid saves on your device is named looscid_ now. The first time you open this build, it moves your Dreams, Liked, Cherry chats, settings, Nostr key and Soundpacks over by itself and deletes the old copies. Nothing is lost, and older settings backups still import.",
    "Fix (2three1y: VoiceOver kept saying description on every item): the short hints on every menu, sheet and dialog are gone. VoiceOver read each one as \"description\" and repeated it on every move inside More, Create, menus, sheets and Circle steps. Menus and dialogs say only their name now; Escape or a two-finger scrub still closes them.",
    "Fix (2three1y: VoiceOver said description after every value): profile About and fields, Built-in shortcuts, the LooscidID data summary and the welcome glossary are plain list rows now, read as \"Label: value\". They looked like definition lists, which VoiceOver on iPhone calls \"description\". They look the same as before.",
    "Fix (2three1y): Dreamor options is a real pop-up menu now, after the name and @handle. It opens on the first item, closes with Escape or a two-finger scrub, closes after you choose, and never stays open from one profile to the next. Someone else's profile: Follow, Message, Ask Cherry for a summary, Share, Copy LooscidID link, Hide Redreams, Add note, Mute, Block, Report. Yours: Edit profile, Share, Copy LooscidID link, View as others see it, Settings. The header no longer repeats \"Dreams (N)\" and Joined, About says \"About\" and the name, and \"just published\" no longer fires for old Dreams.",
    "Fix (2three1y): Create Circle reads properly now. Each step's heading says \"Step 1 of 3\" and gets focus when you go to the next or previous step. Icon, Category and Privacy are radio buttons that say when they're checked, and Privacy reads its explanation as part of each choice. No more \"star\", \"slash\" or \"right arrow\", and Escape closes the sheet.",
    "Real hints, like a Swift app's (2three1y): only controls whose action isn't obvious get one, and VoiceOver reads it after a short pause, following your Hints setting. A Dream's replies count says \"Opens the thread.\", Redreams \"Opens Redream and Quote.\", More \"Opens actions for this Dream.\", Expand thread and Collapse thread say what they show, and the Following and Followers counts say \"Opens the list.\" Unavailable items say just their name, with the reason as the hint. No hints on menus, dialogs, lists, tabs or obvious buttons like Like.",
    "Words, per 2three1y's rule: the status page now says \"Publishing, viewing and interacting with Dreams\", and the community rules say \"Share authentic Dreams\" and \"Do not publish\". Every word you read in Looscid uses publish or Dream, and so do the new hints.",
    "Restored the terminology guide and added the post rule.",
    "Cleaner repository: docs that covered the same subject are merged, docs live in docs/guides and docs/dev, and the app's files are in an app folder. Looscid's address and every page in it stay the same.",
    "Looscid says 2three1y everywhere now: About Looscid (\"I'm 2three1y, a blind developer\"), the project pages, the Commandbar and the docs. License copyright lines are unchanged for now.",
    "Credits looks like a normal credits page now: a centered roll grouped by role (Created by, Design references, Open-source libraries and licenses, Voices and sounds, Special thanks) with plain headings and lists. Every credit and license link is still there, and nothing scrolls by itself.",
    "More reads cleaner with VoiceOver: no item in More is a heading anymore. Each section and each item is one plain button or link in a list, so VoiceOver reads just its name and \"button\".",
    "The site footer is back, at the end of every page: Social (GitHub, X and YouTube), Legal (Terms, Privacy, Rules and a new Child Safety page), Values (our accessibility commitment) and Download. It is a real footer landmark with a heading per group, and it never covers anything.",
    "Edit profile opens again: when VoiceOver brings a control into view, it now lands below the page header instead of under it, so a double tap on Edit profile can no longer land on the Commandbar button.",
    "Commandbar lives in More now: \"Open Commandbar\" is a plain button there, and Control K or Command K still open it anywhere. The floating Commandbar button at the top is gone, so it can't catch taps meant for Edit profile or anything else.",
    "Discover is search and browsing only: Ask Cherry is gone from it (the Trending button, the Ask Cherry row above results, Draft on trending tags and Ask Cherry when nothing is found).",
    "Numbers are never shortened: Looscid and Cherry always show the whole number, like 19,637, never 19.6K. Cherry only reports trending tags that really exist.",
    "Save in Edit profile and in the Circle forms stays dimmed until you actually change something, and dims again if you undo it. VoiceOver still finds it and tells you why it's dimmed.",
    "Bios and Circle descriptions have no length limit and support Markdown: headings, lists, quotes, links, bold, italic, inline code and code blocks. Code blocks are their own readable block for VoiceOver and braille, and raw HTML never runs.",
    "More holds only Looscid features now. About Looscid, Credits, Legal and the social links live in the site footer at the end of every page, and their pages work as before.",
    "Every page has its own address now, like looscid.github.io/Looscid/Settings/Sense, and letter case doesn't matter (/settings/sense works too, and so does /@avatest for a profile). Every More item opens its own page: Settings is \"Settings - Adjust your life\", and Discover, Apps, Create, Alerts and Projects each have one. Help is still its pop-up menu.",
    "NexOS inside Looscid is Looscid OS now: the desktop, the Looscid terminal with its looscid> prompt, the boot text, the beats and the Looscid OS classic Soundpack (same sounds). Its pages moved to looscid.github.io/Looscid/os/, and old nexos addresses still open the same page there. Your saved settings and backups don't change.",
    "Shared Looscid links show a preview card now, with the Looscid logo and a short line about Looscid, on X, iMessage, Discord and other apps.",
    "Cherry says what she did, once (\"Cherry followed Ava\"), and shows it in the chat as a row like \"Followed 1 Dreamor, Expand\" that opens to the details. When there's nothing to act on, she says so instead of saying Done.",
    "Menus and sheets say only their name when they open, like Spring: More says \"More\", Create says \"Create\", and a pop-up menu says its name. Swipe or press Down to reach the items.",
    "The feed has For You, Following and Federated tabs now. Federated has Popular, Latest and Local, and you choose which networks it reads (Looscid and Nostr today). Local is Dreams from around you, and it stays off until you turn it on. For You has Show following with its own switches, For You and Following have a Sort (Latest or Popular), and you can pin a Circle, a person, a hashtag or a thread as its own tab.",
    "The tab bar comes before the footer now: swipe from the content to the tab bar, ending with More, and the footer is the very last thing on every page. And no more stray \"Looscid, page\" at the very end: what Looscid says no longer stays behind as text after it's spoken.",
    "Rotor Actions on Dreams and Cherry chats are gone: VoiceOver on iPhone doesn't offer them from web pages, so they only added noise. Like, Redream (with Quote inside), Reply and More stay as the buttons on every Dream, and Chat options still has Pin and Delete.",
    "No more Image Recognition offers from VoiceOver: every icon inside a button or row is hidden from screen readers now, since its button already says what it is. Avatars keep their names.",
    "Settings looks like Spring now: Sense is pinned alone at the top, every row says its current value after its name (like \"Customizability, Dark theme\" or \"Intelligence, Cherry off\"), and the new Settings, Tab Bar page lets you show or hide each tab and move it up or down with plain buttons. Tabs you pinned on the feed can be added as custom tabs. More is always last.",
    "Subscribe to thread: a Dream's More menu has Subscribe to thread (and Unsubscribe from thread). New replies in a thread you follow show up in Alerts as \"New reply in a thread you follow\", whether they reach Looscid directly or come from Nostr relays that tag the thread. On the web it's in the app only; the native apps can make it a push notification.",
    "Profiles: the second tab is just \"Replies\" now, and it shows only your replies, no top-level Dreams (those stay in the Dreams tab). When there are none it says \"No Replies yet\" and \"Your Replies will show up here.\"",
    "Replies tab: each reply now says what it answers, first thing inside it, like \"Replying to Tomo: \" and the start of Tomo's Dream (or the reply it answers). When that Dream isn't on your device it says \"Replying to @tomo\". A hidden or blocked Dream shows no text, and one with a content warning shows the warning.",
    "Alerts is an Inbox now, laid out like Reddit's: one row of tabs (All, Unread, Messages, Replies, Mentions, Likes, Redreams, Quotes, New Dreamor), Send a message and Mark all read at the top, similar alerts grouped (\"Liked by Ava and 3 others\"), and a More button on every row with Reply, Mark read and Block. Replies has an \"Only threads I follow\" checkbox. Messages are real private messages on Nostr (NIP-17), end-to-end encrypted: write to anyone by their npub, and a new message is read out once without moving your focus. Likes, Redreams, Quotes, mentions, replies and new Dreamors come from Nostr too, with no server.",
    "Who can message me now really applies to private messages: a message from someone the setting doesn't allow stays hidden and silent on your device (the Messages tab says how many Dreamors are waiting, with a Message settings button), and changing the setting shows them. A conversation you started always shows.",
    "Home on small screens: only the feed tabs stay pinned at the top while you scroll. The title, welcome line and feed options scroll away, so they no longer cover the first Dream's buttons.",
    "Profile Tabs: put the tabs on profiles in your own order (Dreams, Replies, Redreams, Media, Liked, Mutual likes, About) in Settings, Profile Tabs, with plain Move up and Move down buttons like the Tab Bar. Also in a profile's options as Reorder tabs. Saved in your settings backup.",
    "Security: React now loads from Looscid itself, not from an outside code site, and the browser checks it wasn't changed.",
    "Dream options: Copy link, Open original on Nostr or Mastodon, Liked by and Redreamed by (who, from Nostr, each signature checked), and Dream info (when it was published, its network and the app it came from).",
    "Dream options: Pin to profile (up to 5 of your Dreams, shown first on your Dreams tab and read as \"Pinned\"), Mute this conversation (no more alerts from that thread) and, on For You, Not interested in this Dream (hides it there and moves you to the next Dream).",
    "Fixed: on Home, Federated, a Networks checkbox could open Create instead. The page used to scroll underneath the tab bar, so a control VoiceOver moved to could sit behind it, and a double tap landed on the tab bar's middle button, Create. Now every page ends at the top of the tab bar, so nothing is ever behind it.",
    "Edit Dream: change the text of your own Dream or reply from its options. It shows \"Edited\" everywhere, Edit history keeps every earlier version readable, and a Dream on Nostr gets its edit published there too (kind 1010, so apps that support edits show it). Edited Federated Dreams from Nostr show their author's edit as well.",
    "Inbox earcons: Messages, Replies, Mentions, Likes, Redreams, Quotes and New Dreamor each have their own new, gentle earcon instead of the plain Alert earcon. They follow the Alert switch, volume, Calm mode and quiet hours, and you can preview each one in Settings, Earcons, Event earcons, under Inbox earcons. No existing earcon changed.",
    "Security: Looscid OS apps and Projects now run in a locked-down sandbox, so none of them can reach your Nostr key. Their saved settings come along.",
    "Profile options: Share profile now shares the profile's LooscidID link, and there's a QR code (with the link written out and what scanning does, for anyone who can't see it), Copy username, and Open original profile on Nostr, Mastodon or Bluesky when the Dreamor is there.",
    "Lists: make your own lists of Dreamors in More, Lists, and each one is its own feed of their Dreams. Add someone from their profile's options with Add to list (a checkbox for each list, or make a new one right there). Rename, delete and remove people anytime. Only you see them, and they're in your settings backup.",
    "Lists are custom feeds you can pin: on a list's page, Pin to Home makes it a feed tab on Home, right after your other tabs, showing that list's Dreams. Unpin and reorder it like any pinned tab. You can also pin a list from Following, Pin a tab.",
    "Profiles have a Lists tab: yours shows all your lists and whether each is shown or only yours, and others see only the lists you choose with Show on my profile on each list's page. Move the tab in Settings, Profile Tabs.",
    "Security: your Nostr key is now locked with a passcode by default, and easy passcodes like 1234 aren't accepted. A key you saved before without one keeps working, and Looscid offers to lock it.",
    "Security: when your Nostr key has a passcode, your Mastodon and Bluesky sign-ins are locked with it too.",
    "Security: Looscid now refuses scripts that aren't its own files, and it won't run if another website tries to show it inside a hidden frame. You'll get a link to open it on its own instead.",
    "Security: smaller fixes. Notes dated in the future can't jump to the top anymore, names and message settings from Nostr must be properly signed, and Cherry's on-device models are off until their code ships with Looscid itself.",
    "Fixes from a careful check: messages from Nostr people you follow show again, Mute and Pin menu items now say Unmute and Unpin right after you use them, Dream info gives the real date and time for your own Dreams, and Inbox earcons play your Soundpack's Alert sound again when the pack has no Inbox earcons of its own. Also: Liked by and Redreamed by say how many Dreamors when they open, and a few buttons keep your focus while they're busy.",
    "Share now uses your phone's share sheet, for profiles and Dreams. It has Copy and, in Chrome, a QR code, so the separate Copy LooscidID link, QR code and Copy link items are gone. Cancelling the share sheet does nothing. Copy username and Open original profile stay.",
    "VoiceOver fixes: Discover says how many results once instead of having its own announcer; the footer's Coming soon buttons, Create's Dream button, Cherry's Send, Hear thread, the Inbox tab Move buttons and Dreams from around you stay findable while unavailable and say why when pressed; unavailable menu items say why too; and it's \"Preview new Dream sound\" now.",
    "Removing your Nostr key no longer leaves your Mastodon and Bluesky sign-ins locked for good: with the key unlocked they're kept, and with it locked Looscid tells you first that they'll be signed out. And when another website shows Looscid in a frame, you get only the short message and the Open Looscid on its own link, with no error boxes on top.",
    "Share reply now opens your phone's share sheet with the reply's link, just like Share Dream. And your older Dreams show their real age on the card again instead of \"just now\"; a Dream whose time isn't known shows no time.",
    "Every way of removing or replacing your Nostr key now looks after your Mastodon and Bluesky sign-ins: Reset, the Keys and IDs list and creating, entering or signing in with a new key keep them when your key is unlocked, and tell you first that they'll be signed out when it's locked. Removing a login from the Keys and IDs list asks first, and Reset says what it reset.",
    "Discover says the tab and its count when you switch All, Dreamors, Dreams or Circles during a search, like \"Dreamors, 0 results\", and an empty tab shows No results. And it's \"Preview Redream earcon\" now, with a capital R.",
    "More buttons stay findable for VoiceOver while they can't be used, and say why when pressed: Messages Send, Attach Poll and Attach Link, Direct message on profiles, Delete all chats, Feedback and announcement Send, the read-aloud test, Use this pack, the choices set by Private account and the braille button styles. Cherry's coming-soon chat options say so, tapping a chat option no longer breaks the menu, and a few messages in Settings are no longer read twice.",
    "VoiceOver focus and speech fixes: opening any page (every Settings page, a profile from a Dream, a Dream's Replies, a chat after your first message) puts focus on its heading, Back returns to the row or button you came from, and adding a login keeps your place. Two messages in a row are both spoken instead of the second cutting off the first. Like says Liked or Like removed and tells VoiceOver whether it's on, Redream says Redreamed or Redream removed, and one like reads \"1 like\". The Messages chat Send says why when the box is empty and says Sending right away. Pasting the key you already have says so instead of signing you out of Mastodon and Bluesky, and removing a login says what the screen says. The Replies view has a heading, and the footer no longer covers the Dream when you reply.",
    "Your profile's Dreams and Redreams counts and its Redreams tab update right after a Redream or a Quote, without a reload. Direct message on a Nostr Dreamor's profile opens a private message to them, and Back returns to their profile; for anyone else it says plainly why it can't. Publishing now says \"Dream published.\" And on the status page, the ticking Last checked time isn't read out over and over, Notify me says why when the email box is empty or you're already subscribed, Back to app opens Looscid, and Private Messages and Authentication show as working.",
    "Discover: a Dreamor result and its Follow button are separate now, and Follow really follows; Join says why it isn't ready; each Dream result is one item that opens the Dream, and Back returns to your search; an empty Trending says so. Create Poll: Remove option 1, 2 and 3, no stray numbers, the chosen duration is marked, the panel titles are headings, closing Attach Link goes back to Link, Add Photo opens the photo picker straight away, and the rest of Add to Dream has its own Attach button. The Commandbar's settings command says how many results and the first one instead of reading everything at once. Each Dream's More button says whose Dream it is, a pinned thread tab's name ends at a whole word, Your imported pack says why when nothing is imported, and Looscid Labs no longer lists Mute and Block.",
    "Pages opened from the More menu (Discover, Apps, Create, Alerts, Projects, View your profile) now put VoiceOver on the page's heading. Back from a Dreamor's profile goes to where you opened it, and Discover keeps your search, tab and results, with focus on the Dreamor you opened. In Attach, Link, Poll and Location open on their heading and Escape goes back to that item; GIF, Schedule, Mood and Music say they aren't ready yet instead of adding an empty chip, and the Attach button's name starts with Attach. Announcements that come close together are each said once, in order: Like then Unlike no longer says Liked twice, and none is lost.",
    "Pasting the key you already have while it's locked says That's already your key straight away, instead of asking for a passcode first. On someone else's profile, Direct message and Follow (and Edit profile on yours) come right after the name, so swiping on from the name reaches them. A chat opened from a Nostr Dreamor's profile is titled with their name. Smaller fixes: Escape closes Dream info and Liked by; Back from a LooscidID card goes back to its Home; Back from Intelligence after More, Cherry (while Cherry is off) returns to More; Move down keeps focus on Move down; your own Quote no longer announces your name as news; Calm mode's Redream can say Quoted; Like at short verbosity no longer says liked twice; the Commandbar's settings command reads one setting first; Discover Dream names and pinned names end at a whole word; About and the Commandbar show the real release time.",
    "More's Settings link always opens Settings now, even after Liked or View your profile, with VoiceOver on its heading, and Escape on a More menu that Back reopened goes to the More tab. Back from a profile goes to where you opened it this time (a Discover search you left earlier no longer comes back), Back from a footer page lands on that footer link, and Back from the second Dream by the same Dreamor lands on that Dream's button. Tapping Like quickly now always ends on the word that matches, Liked or Like removed, and words still waiting to be read are dropped when you move to another page. Discover results say followers, and Like Search has a hint.",
    "A chat opened from a Nostr Dreamor's profile shows their name from the start, instead of Send a message and a long key. Photos, polls, links and places can't be published yet, so when something is attached and you publish, Looscid now says so first and asks: Publish text only, or Cancel. Attaching a poll, a link or a place says it was added, the new-message Send button says it can't be used until both boxes are filled, and Schedule's description says publish in lowercase. On the status page, each service's status is plain text now, not its own announcement.",
    "After a Dream's Replies, Back no longer leaves the page without its tab bar and footer. Like and Unlike (or Redream, or Follow) tapped quickly just before you leave a page now end on the word that matches, and Dream published is never lost when the page changes. Direct message without a Nostr key has its Open LooscidID button again, and no longer says Say hello. A Dream with only a photo says that only text can be published for now. Back from the footer's Legal and license lands on that link. Smaller fixes: the attachments warning reads its message when it opens, an Inbox item no longer has a double period, and Back from Dreamor options, Message lands on Dreamor options.",
    "Back goes where you were in more places. Open LooscidID from a chat (or from Send a message) comes back to that chat or form, with what you typed kept, and Settings pages no longer go Back to the Inbox afterwards. Back from a Dream's Replies opened in Liked returns to Liked, on that Dream. A footer link opened from inside Replies comes back to the Replies, on that link. Smaller fixes: Back from Legal (opened in About) lands on the Legal row; Back from Music puts VoiceOver on the page you return to; after importing a settings file, VoiceOver is on Export and import; Discover's Following and Unfollowed end with a period like on profiles; the Circles tabs no longer add a position like 1 of 4.",
    "Announcements: a word kept from the page you just left isn't said again when it's the same as the last one you heard (Like tapped three times then leaving says Liked once), and it's said on its own instead of joined to the new page's words. Sending… is no longer said on the next page, and an error still waiting to be read, like Could not save your Dream, is no longer lost when you change page.",
    "Looscid OS apps and Projects no longer use buttons that VoiceOver can skip. In Insomnia, Memeprojects, Easyconvert, Lyric Finder and MyWEB, a control that can't be used yet stays findable, is read as dimmed, and says why when you press it (for example, Easyconvert's Convert files says Add files first). Nothing else about how they work changed.",
    "New setting, Time format, in Settings, Customizability, Theme and colors: 12-hour (like 2:46 PM, the default, so nothing changes unless you pick it) or 24-hour (like 14:46). Every clock time Looscid shows or says follows it: About's release time, Dream info and edit history, your LooscidID's dates, Cherry chats, drafts, quiet hours, and the clocks in Looscid OS (Insomnia and NexOS Web). Words like just now and 5m stay the same. It's saved in your settings backup, and older backups still import fine.",
    "Back from About goes where you were, never to Legal. A Dream opened from Discover still goes Back to Discover after a footer page, and two footer pages in a row, like Terms then Privacy, come back to the Replies you were in. About and the Commandbar give this update's real release time. In 24-hour time, the quiet hours examples say 22:00. Easyconvert's Download all (ZIP) and Download work in iPhone browsers when Easyconvert is opened on its own page.",
    "Back from a footer page no longer reopens an old Replies thread after you left that page by the tab bar or More. About and the Commandbar show the release time of the Looscid you are running, never a newer one. Quiet until with no time gives 7 am as its example (07:00 in 24-hour).",
    "Your browser's Back and Forward, and the Android back arrow or swipe, now work like Looscid's own Back button. Back goes exactly where the page's Back goes, with focus in the same place. Forward opens the page you just left again, and its Back still works. Back from a Replies view closes it instead of leaving Looscid.",
    "Back from Apps, opened from About, goes back to About and then to where you were, not to Apps again. Discover keeps the search you typed when you visit a footer page and come Back. The Home tab closes an open Replies view and puts you on the Home heading.",
    "Looscid on GitHub in the footer's Social links is now the Looscid organization, and the X, YouTube and GitHub links say they open a new tab. About lists the source code and our commitments, and points to the footer for X, YouTube and GitHub.",
    "Circles on profiles: a Circles tab right after Replies, with Member and Owner filters that say how many Circles each has. In Settings, Privacy, Circles on my profile, choose which Circles others see (all off until you turn one on) and highlight the ones you run, or ones whose mods allow it. Circle settings has Members can highlight this Circle. Share Circle gives a link that shows a Looscid card in Dreams and other apps.",
    "Opening a shared profile or Circle link in a new tab, then pressing your browser's Back or the Android back arrow, goes to Home with focus on the Home heading again, instead of closing Looscid. The page's own Back still goes Home, and Back on Home leaves Looscid as before.",
    "Back from a Circle goes back to where you opened it: the profile's Circles tab (with focus on that Circle's row), the Dream whose Circle card you opened (focus on Open Circle), or Home after a shared Circle link. A Circle opened from the Circles list still goes Back to the list, now with focus on that Circle instead of the top of the page.",
    "Circles is right after Replies on profiles again for everyone who had moved their Profile Tabs. A new tab now goes in its usual place instead of at the end, and your own order for the other tabs stays the same.",
    "Your browser's Back and the Android back arrow no longer get stuck on your own profile or on Liked. From either one, Back goes to the page you were on before (Home after More or your own shared link), and Back on Home leaves Looscid as before. The page's own Back button still opens the More menu on the button you came from.",
    "Opening a Circle from the Circles list now puts focus on the Circle's name at the top, the same as opening it from anywhere else, instead of leaving it at the top of the page.",
    "Back from your own Following or Followers list returns to your profile again, on the count you opened it from, instead of skipping straight to Home.",
    "Tapping your own name on one of your Dreams opens your profile, and Back now returns to that Dream on your name instead of opening Settings.",
    "On a hardware keyboard, Enter or Space on a Circle in the Circles list now opens it, the same as tapping it.",
    "After a reload, Back to a page from before the reload now puts focus on that page's heading, like every other Back, instead of the top of the page.",
  ] },
  { version: "2026.116.33", build: 149, released: "2026-10-11T08:18:22Z", title: "Round 6.8.1", codename: "Lost Sock", notes: [
    "Round 6.8.1: a fix update, asked for by 2three1y. The stray comma on profiles is gone, the bio and fields look like Feditext's, and tab names have no position numbers.",
    "The stray comma: hidden commas stood in for the bullet between N Dreams and Joined, and before Follows you, Muted and Blocked. VoiceOver read each one on its own as comma. They're gone; each part is its own piece with a plain space.",
    "The bio is shown like Feditext's: paragraphs and line breaks kept, links, mentions and hashtags as real links. A mention opens that Dreamor's profile, a hashtag opens Discover.",
    "Fields are shown like Feditext's: a table of label and value, a verified value in green with a checkmark, read as Verified and the date.",
    "Your LooscidID line is like Feditext's: @handle, a lock for a private account (read Locked account), then Follows you, which turns into Mutuals in place when you follow back.",
    "Joined shows the full date and time, in your own time zone, named, like Joined Wednesday, October 2, 2024 at 5:01 PM (Eastern Time). Same in About.",
    "Tab names have no position numbers anymore (iPhone already says tab, 1 of 4). Profile tabs show their count in parentheses, like Dreams (106).",
    "The profile Media tab has Show: Images, Videos or Both, Both to start, remembered on this device.",
    "Following and Followers lists say Mutuals, Following or Follows you, like Feditext.",
  ] },
  { version: "2026.116.32", build: 148, released: "2026-10-11T03:45:29Z", title: "Round 6.8", codename: "Pancake Stack", notes: [
    "Round 6.8: a feature update. Liked in More, Like Search, and Create with nine options.",
    "More has Liked: the same Liked as your profile's Liked tab, with Dreams, Circles, Apps, Marketplace, Chats and Searches, and an Images only filter. Only you can see it.",
    "Like and Unlike on Circles, Apps and Cherry chats too. Cherry chats are in Chats.",
    "Like Search: on a search in Discover, or say like search in the Commandbar. Each Liked Search has an Alerts switch, off to start. With it on, Looscid checks the search when it's open, across the networks you have, and new Dreams show in Alerts under From Looscid, naming the network.",
    "Create has nine options, the same in the Create tab and in More: Dream, Circle, Custom Feed, App or Game (for developers), New Call, New Chat, New Chat with Cherry, Go Live and GIF. The ones Looscid can't do yet say Unavailable.",
  ] },
  { version: "2026.115.32", build: 147, released: "2026-10-11T02:44:37Z", title: "Round 6.7", codename: "Second Pancake", notes: [
    "Round 6.7: a feature update. Your profile, rebuilt, and Liked.",
    "Profiles are recreated from Feditext's profile layout (no Feditext code is used): the buttons, your name, your LooscidID with Follows you, your Dreams count and Joined date, fields, bio, then Following and Followers buttons that open their own pages, then the tabs Dreams, Replies, Redreams and Media.",
    "Liking is saving: one store, one name, Liked. Your own profile has a private Liked tab with Dreams, Circles, Apps, Marketplace, Chats and Searches, and an Images only filter. Anything you saved before is in Liked.",
    "Settings, Privacy, Liked tab: a Show on my profile box for each part, all off. Even when off, people can see your likes on their own Dreams, and Dreams you both liked.",
    "Other people's profiles: Mutual likes, and their Liked tab when they made part of it public or liked your Dreams.",
    "More at the top of a profile expands in place: Share, Hide Redreams, Add note, Mute, Block. Yours: Share and Edit profile, which is the same editor as Settings, LooscidID.",
    "About tab: About this account, with your LooscidID, the date it was made and your connected Logins. Only what's really there.",
    "The Redreams tab has Show: Quotes only, Redreams only or Both.",
    "A Dream that tags you has Remove me from this Dream in its options. More has View your profile near the top.",
  ] },
  { version: "2026.114.32", build: 146, released: "2026-10-11T01:25:26Z", title: "Round 6.6.1", codename: "Wind Chime", notes: [
    "Round 6.6.1: a fix update for Earcons on iPhone, and names that ended in a comma.",
    "Earcons no longer break up or go quiet on iPhone. The sound engine stays awake while Looscid is on screen, and every tap or key press wakes it if iPhone put it to sleep (after a lock, a call or Siri). Earcons, pitch cues and Soundpacks sound exactly the same.",
    "Many earcons at once (fast swiping, a double-tap that opens something) no longer pile up and crackle.",
    "Soundvault: if a sound can't load, or is slow, Looscid's own sound plays instead, never silence.",
    "Settings, Earcons: a Test earcons button plays a short sequence and says Earcons playing. New switch: Earcons when iPhone is on silent.",
    "Menu items no longer read with a stray comma when Verbosity is High. The position is now part of one name: Redream, 1 of 2. Tab badges and a few labels too.",
  ] },
  { version: "2026.114.31", build: 145, released: "2026-10-10T23:28:24Z", title: "Round 6.6", codename: "Waffle Workshop", notes: [
    "Round 6.6: Projects. 2three1y's own projects are built into Looscid.",
    "More has a new Projects section, near the end: Memeprojects, Lyric Finder, Vibework, Soundvault, Reactor Toolbar, Code Translator, chaoticmodel, Yapper, Alex Classic, Easyconvert, MyWEB and Agentsync. It remembers whether you left it open.",
    "Each project opens right here, with Back and Close. Projects that need a server say Coming soon instead of showing a fake control.",
    "Memeprojects: after a result, Dream Results opens the Dream composer with the result filled in. You still press Dream yourself.",
    "Commandbar: projects, open and a project's name, and lyrics and a song (lyrics imagine by john lennon). Settings, Earcons has Open Soundvault to find more Soundpacks.",
    "Projects that are Coming soon, or partly, ask for help, with a link to their GitHub repo. The Projects section ends with Help build Looscid on GitHub.",
    "Music has a Lyrics section with Open Lyric Finder.",
    "Sounds are now called Earcons: Settings, Earcons. Storage and backups are unchanged.",
    "Command earcons, on by default: every Commandbar command plays its own short sound, and commands in the same area sound related. A command that fails plays the error sound, the same one as before.",
    "Keyboard earcons, on by default: a click for each key you type in a text field, with their own sounds for Space, Delete and Enter. Throttled, so typing and braille input never lag.",
    "New opt-in Soundpack, FastSM-inspired: soft, round blips and airy swooshes, inspired by FastSMRW by masonasons (no code or audio copied). Looscid's own earcons stay the default.",
    "Both earcon switches follow the Earcons switch and the master volume, and still play in Calm mode. No existing earcon or pitch cue changed.",
    "Soundpacks (one word now) work everywhere: before, a Soundpack other than Looscid only played on the tab bar and a few events. Now it plays on menus (opening, choosing, Escape), Redream or Quote, Replies and other pages, switches and checkboxes, and Back and Close, and keyboard and command earcons use it too. The Looscid pack and pitch cues are unchanged.",
    "Choosing a Soundpack switches everything to it right away and says \u201cSoundpack: Insomnia.\u201d once. Moving to a choice plays a short preview of it. It stays after a restart.",
    "New Soundpack, Soundvault: sounds from the Soundvault catalog, loaded from there when they play; anything it doesn't have plays Looscid's own. The soundvault command switches to it.",
    "help is now a short list of the top commands. An area and help reads just that area: cherry help (or cherryhelp), projects help, earcons help, braille help. help list reads every command. new dream opens the Dream composer.",
    "Help Center, in More and with the help center command: getting started, commands, Cherry, earcons, accessibility, projects, legal, backup, and Getting help: Send Feedback, GitHub issues, helping build Looscid and quick reminders.",
    "One About Looscid page: More's About is now one button that opens it, with no submenu. Send Feedback, Legal and the Welcome intro are on the page.",
    "Legal, from About Looscid and the legal command: Terms, Privacy, Community rules, Looscid's license (Looscid's own license back then; Looscid is GNU AGPL-3.0 now), the open source credits and the MIT notices.",
  ] },
  { version: "2026.113.31", build: 144, released: "2026-10-10T21:10:00Z", title: "Round 6.5.3", codename: "Cherry Soda", notes: [
    "Round 6.5.3: Cherry in Commandbar, and a Commands page.",
    "New Commandbar commands: open cherry, new cherry chat, cherry pinned chats and cherry history. Capitals and colons don't matter, so Cherry: Pinned chats works too. New cherry chat puts focus in the message box; the Pinned and All commands put focus on that tab and say how many chats are there.",
    "Spaces are optional: opencherry, cherrychats and pinnedchats work. Path style too: fil > Cherry pinned.",
    "The Commands page lists every command by area, each a button that runs it. Open it with commands, or from More, Commands, the new last section.",
  ] },
  { version: "2026.112.31", build: 143, released: "2026-10-10T20:15:00Z", title: "Round 6.5.2", codename: "Cherry Pie", notes: [
    "Round 6.5.2: Cherry gets its own page.",
    "Cherry is a page now, not a pop-up: open it from More, the Home button or Ask Cherry, and Back takes you to where you were. New Chat is at the top.",
    "Your History lists your chats with Cherry, with All and Pinned tabs. Pin a chat to keep it handy. Chats are saved on this device and are in Settings backup.",
    "Cherry's answers are read out as they arrive, and focus stays in the message box.",
  ] },
  { version: "2026.111.31", build: 142, released: "2026-10-10T18:42:07Z", title: "Round 6.5.1", codename: "Sleepwalker", notes: [
    "Round 6.5.1: Dreamor everywhere.",
    "A fix update: Dreamor and Dreamors are the words for you and everyone on Looscid again, in the app, the docs and the LICENSE. Redream keeps its one spelling.",
  ] },
  { version: "2026.111.30", build: 141, released: "2026-10-10T17:50:27Z", title: "Round 6.5", codename: "Bedtime Story", notes: [
    "Round 6.5: the new composer, Replies that stay, and Nostr threads.",
    "One composer for New Dream, Reply and Quote, laid out like Feditext's: the Dream you answer sits right before your text box, so one swipe left reads it. Hear Dream reads it aloud, and Read back my reply reads yours.",
    "Who gets notified is a list of checkboxes, not typed handles. A reply starts with the Dream's Audience and content warning, and you can change both. Write a whole thread in one go with Add another Dream.",
    "Replies are saved on your device and stay after a reload. With a Nostr key, a reply to a Dream on Nostr goes out as a real Nostr reply, and a Quote links the Dream it quotes.",
    "Alt text helper for photos, link previews (YouTube, Vimeo and Spotify players load only when you press Play), and a Credits and open source page in the menu.",
    "One word everywhere: Replies. Redream is spelled one way too.",
  ] },
  { version: "2026.110.30", build: 140, released: "2026-10-10T16:52:30Z", title: "Round 6.4", codename: "Secret Cookie Jar", notes: [
    "Round 6.4: Dreams on Nostr, your key in a secure field with an optional passcode.",
    "Set up a Nostr key in Settings, LooscidID, Keys and IDs: use a signer, enter your key in a secure field with a Show key button, or create a new key. An optional passcode keeps it locked on this device.",
    "With Audience Everyone, a new Dream also goes to Nostr relays, so you and anyone can see it from any device. Your own Dreams load back from the relays when you open Looscid with your key. Audience has a new choice: Only this device.",
  ] },
  { version: "2026.109.30", build: 139, released: "2026-10-10T15:40:22Z", title: "Round 6.3", codename: "Pillow Fort", notes: [
    "Round 6.3: Dreams are saved on your device, composer order and focus fixes.",
    "Your Dreams stay after a reload. They're saved only on this device for now, and the composer says so.",
    "New Dream is a dialog: the text box comes first, then attachments, then Dream and Close. Control+Enter or Command+Enter dreams it, Escape closes, and then focus moves to your new Dream.",
  ] },
  { version: "2026.109.29", build: 138, released: "2026-10-10T14:33:35Z", title: "Round 6.2", codename: "Night Light", notes: [
    "A fix update: Looscid has its icon.",
    "Add to Home Screen on iPhone and Android shows the Looscid logo, named Looscid, and the browser tab shows it too.",
  ] },
  { version: "2026.109.28", build: 137, released: "2026-10-10T14:08:08Z", title: "Round 6.1", codename: "Folded Laundry", notes: [
    "A fix update: nothing you see or hear changes.",
    "Looscid is split into files: styles in css/, code in js/, one file per tab.",
    "Alerts and Discover are plain JavaScript with native HTML elements. The other tabs follow one at a time.",
    "Settings backups from Round 6 still import, and new ones import into Round 6.",
  ] },
  { version: "2026.109.27", build: 136, released: "2026-10-10T12:41:40Z", title: "Round 6", codename: "Fresh Pillow", notes: [
    "No extra descriptions: VoiceOver reads each control's name, role and state, and explanations are plain text under headings.",
    "Verbosity is a tab on Sense.",
    "Apps are Looscid's own: Settings, Apps, and the Looscid App Store.",
    "Commandbar: the bar and full screen share one history.",
    "Alerts only for things that really happen, with settings for each.",
    "Louder sounds with a limiter, plus the Insomnia, Looscid OS classic and Hyper Synth packs.",
    "Privacy: sections that open one at a time, who can do what, Blocked and muted, Media and content.",
    "Reset: the last item in every settings list.",
    "Looscid checks for updates by itself and tells you when one is ready.",
  ] },
];
Looscid.LC_VERSION_HISTORY = LC_VERSION_HISTORY;
function lcUpdateAutoSet(v) { try { localStorage.setItem(LC_UPDATE_AUTO_KEY, v ? "on" : "off"); } catch (e) {} }
function lcPitchPreview() {
  const seq = [["link"], ["button"], ["heading", 1], ["heading", 3], ["field"], ["open"], ["close"], ["toggle", "on"], ["toggle", "off"], ["position", [0, 5]], ["position", [4, 5]], ["success"], ["error"]];
  seq.forEach(function (s, i) { setTimeout(function () { lcPitchCue(s[0], s[1], { test: true }); }, i * 260); });
  announce("Playing every pitch cue: link, button, headings, text field, open, close, on, off, top and bottom of a list, success, error.");
}
function MusicPage({ onBack }) {
  const [, tick] = useState(0);
  useEffect(function () { return Music.subscribe(function () { tick(function (n) { return n + 1; }); }); }, []);
  const g = Music.current(), on = Music.playing(), vol = Music.volume();
  const toggle = function () { if (on) { Music.pause(); announce("Paused."); } else { const x = Music.play(); announce("Now playing: " + x.label + "."); } };
  return lh('div', { className: "pg lc-music", "aria-live": "off" },
    lh(BackHeader, { title: "Music", onBack: onBack }),
    lh('p', { className: "lc-intro" }, "The beats made for Looscid OS. Nothing loads until you press Play. Try music hyperpop in Commandbar."),
    lh('section', { className: "lc-grp", "aria-labelledby": "mu-now" },
      lh('h2', { id: "mu-now", className: "lc-grp-h" }, "Now playing"),
      lh('p', { className: "lc-now" }, g.label + ", " + (on ? "playing" : "paused")),
      lh('button', { type: "button", id: "mu-play", className: "btn bp lc-big", onClick: toggle, "aria-braillelabel": Looscid.A11Y_NOW.brailleOutput ? (on ? "pause" : "play") : undefined }, (on ? "Pause " : "Play ") + g.label)),
    lh('section', { className: "lc-grp", "aria-labelledby": "mu-style" },
      lh('h2', { id: "mu-style", className: "lc-grp-h" }, "Beat style"),
      lh('fieldset', { className: "lc-fs" },
        lh('legend', { className: "sr-pause" }, "Beat style"),
        lh('div', { className: "lc-radios lc-radios-col" }, MUSIC_GENRES.map(function (x) {
          return lh('label', { key: x.id, className: "lc-radio" + (g.id === x.id ? " on" : "") },
            lh('input', { type: "radio", name: "lc-genre", value: x.id, checked: g.id === x.id, onChange: function () { Music.select(x.id); if (Music.playing()) announce("Now playing: " + x.label + "."); } }),
            lh('span', { className: "lc-q-txt" }, lh('span', { className: "lc-q-l" }, x.label), lh('span', { className: "lc-q-s" }, x.sub)));
        })))),
    lh('section', { className: "lc-grp", "aria-labelledby": "mu-vol-h" },
      lh('h2', { id: "mu-vol-h", className: "lc-grp-h" }, "Volume"),
      lh('div', { className: "lc-row lc-vol" },
        lh('label', { htmlFor: "mu-volume", className: "lc-fs-l" }, "Music volume"),
        lh('div', { className: "lc-vol-row" },
          lh('input', { id: "mu-volume", type: "range", min: 0, max: 100, step: 10, value: vol, className: "lc-range", "aria-valuetext": vol + " percent", onChange: function (e) { Music.setVolume(+e.target.value); } }),
          lh('span', { className: "lc-vol-n", "aria-hidden": "true" }, vol + "%")))),
    // Round 6.6 (2three1y): Lyric Finder, one of his projects, right next to the music.
    Looscid.lcFindProject && Looscid.lcFindProject("lyricfinder") ? lh('section', { className: "lc-grp", "aria-labelledby": "mu-lyr-h" },
      lh('h2', { id: "mu-lyr-h", className: "lc-grp-h" }, "Lyrics"),
      lh('p', { className: "lc-desc" }, "Lyric Finder finds a song's lyrics by title and artist. In Commandbar, type lyrics and a song, like lyrics imagine by john lennon."),
      lh('button', { type: "button", id: "mu-lyrics", className: "btn bgb lc-btn", onClick: function () { Looscid.lcOpenProject(Looscid.lcFindProject("lyricfinder")); } }, "Open Lyric Finder")) : null);
}
/* --- Round 6: audiences (who can do something), shared by Alerts and Privacy ----------------
   Everyone / Dreamors I follow / My followers / Followers I follow back / My circles / Only me / Custom.
   Custom is a list of handles saved under looscid_aud_custom_<key>. */
const LC_AUD = [["everyone", "Everyone"], ["following", "Dreamors I follow"], ["followers", "My followers"], ["mutuals", "Followers I follow back (mutuals)"], ["circles", "My circles"], ["nobody", "Only me / Nobody"], ["custom", "Custom"]];
Looscid.LC_AUD = LC_AUD;
function lcAudCustomSet(key, list) { try { localStorage.setItem("looscid_aud_custom_" + key, JSON.stringify(list.slice(0, 200))); } catch (e) {} window.dispatchEvent(new CustomEvent("looscid:aud")); }
function useBlocked() {
  const [, tick] = useState(0);
  useEffect(function () { const f = function () { tick(function (x) { return x + 1; }); }; window.addEventListener("looscid:blocked", f); return function () { window.removeEventListener("looscid:blocked", f); }; }, []);
}
function lcAlertPrefsSet(patch) {
  const o = lcAlertPrefs();
  if (patch.group !== undefined) o.group = !!patch.group;
  if (patch.type) o.types[patch.type] = Object.assign({}, o.types[patch.type], patch.set || {});
  try { localStorage.setItem(LC_ALERT_PREFS_KEY, JSON.stringify(o)); } catch (e) {}
  window.dispatchEvent(new CustomEvent("looscid:alerts"));
  return o;
}
/* --- Commandbar, full screen (ported from the Looscid OS terminal, which started in NexOS) --------------- */
const LC_TERM_OPEN_KEY = "looscid_term_output_open";
Looscid.LC_TERM_OPEN_KEY = LC_TERM_OPEN_KEY;
function termOutputOpen() { try { return localStorage.getItem(LC_TERM_OPEN_KEY) !== "0"; } catch (e) { return true; } }
function setTermOutputOpen(v) { try { localStorage.setItem(LC_TERM_OPEN_KEY, v ? "1" : "0"); } catch (e) {} }
const TERM_CHIPS = [["Help", "help"], ["Open feed", "open feed"], ["Open alerts", "open alerts"], ["Open circles", "open circles"], ["Settings", "open settings"], ["Accessibility", "open accessibility"], ["Status", "status"], ["Clear screen", "clear"]];
Looscid.TERM_CHIPS = TERM_CHIPS;
function lcOsName() {
  const d = navigator.userAgentData; if (d && d.platform) return d.platform + (d.mobile ? ", mobile" : "");
  const u = navigator.userAgent || "";
  const m = /iPhone OS ([\d_]+)/.exec(u) || /iPad.*OS ([\d_]+)/.exec(u); if (m) return (/iPad/.test(u) ? "iPadOS " : "iOS ") + m[1].replace(/_/g, ".");
  if (/Android ([\d.]+)/.test(u)) return "Android " + /Android ([\d.]+)/.exec(u)[1];
  if (/Mac OS X ([\d_]+)/.test(u)) return "macOS"; if (/Windows/.test(u)) return "Windows"; if (/CrOS/.test(u)) return "ChromeOS"; if (/Linux/.test(u)) return "Linux";
  return "not reported by this browser";
}
function lcAboutInfo() {
  const a = Looscid.A11Y_NOW, dpr = window.devicePixelRatio || 1;
  return {
    // Round 7.41: What's new is this Round's own notes, in my voice (it was an old fixed list).
    whatsNew: LC_VERSION_HISTORY[0].notes.slice(),
    features: [
      "LooscidID, made on this device the first time you open Looscid. Add login methods any time: Nostr, Mastodon and the fediverse, or Bluesky.",
      "Feed, Discover, Circles and Alerts, with Cherry, the built-in assistant.",
      "No ads and no algorithm hiding your Dreams. Your data stays yours.",
      "Works with touch, mouse, keyboard, switches and screen readers, on any phone or computer.",
    ],
    facts: [
      ["Version", lcCodenameLabel()],
      ["Browser", lcBrowserName()],
      ["Operating system", lcOsName()],
      ["Language", (navigator.languages && navigator.languages.length ? navigator.languages.slice(0, 3).join(", ") : navigator.language) || "not reported by this browser"],
      ["Time zone", (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "not reported"; } catch (e) { return "not reported"; } })()],
      ["Screen", screen.width + " by " + screen.height + " pixels, window " + window.innerWidth + " by " + window.innerHeight + (dpr > 1 ? ", " + Math.round(dpr * 10) / 10 + " times density" : "")],
      ["Memory", navigator.deviceMemory ? "about " + navigator.deviceMemory + " GB, as reported by the browser" : "not reported by this browser"],
      ["Processor cores", navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : "not reported by this browser"],
      ["Uptime", lcSpoken(Date.now() - LC_BOOT)],
      ["Stored on this device", lcStorageKB() + " KB in all, " + lcStorageKB("looscid_") + " KB of it in Looscid settings and lists"],
      ["Sound", (window.AudioContext || window.webkitAudioContext ? "Web Audio available. " : "Web Audio not available. ") + (a.visualCue ? "Visual cue instead of sounds" : a.earcons ? "Earcons on, volume " + a.earconVolume + " percent" : "Earcons off")],
      ["Speech", "speechSynthesis" in window ? "Read aloud available" + (function () { try { const n = window.speechSynthesis.getVoices().length; return n ? ", " + n + " voices" : ""; } catch (e) { return ""; } })() : "Read aloud not available in this browser"],
      ["Braille", a.brailleOutput ? "Braille output on: short labels go to your braille display through your screen reader" : "Braille output off"],
      ["Network", navigator.onLine === false ? "offline" : "online"],
    ],
    access: [
      "Calm motion is one switch for calmer motion. It starts out matching your device's Reduce Motion setting, until you choose, and your device asking for reduced motion always wins.",
      "Block flashing and strobes is on by default: nothing flashes, blinks or pulses, and Calm motion never turns it off. The three-flash limit is a hard rule on top: even with flash blocking off, nothing flashes more than three times in any one second.",
      "Results from Commandbar are read out through one polite live region.",
      "Braille output sends short labels to a connected braille display through your screen reader.",
    ],
    credits: [
      "Looscid is open source under the GNU AGPL-3.0 license.",
      "Commandbar's full-screen view is ported from the Looscid terminal in Looscid OS, which started as the Terminal in NexOS Web.",
      "The composer's layout is inspired by Feditext's composer (GPL-3.0); no code was used.",
      "Every sound is synthesized live with Web Audio. There are no recorded samples.",
      "Source code: github.com/Looscid/Looscid",
    ],
  };
}
/* Round 6.5 (2three1y): Credits and open source. Build 150 part 11: rewritten in 2three1y's own voice.
   Every project keeps its credit and license. Each license is a real link to that project's own license text,
   and each project's home is a link named "<project> on GitHub" (or on its own site), so no raw URLs on the page.
   Fields: n name, s short name for link names, u home, site link site name (default GitHub), l license,
   lu license link (none = plain text), w what it is. Planned items are plain text (each repo is linked above). */
const LC_CREDITS = {
  intro: ["This page is where I say thanks. Looscid is open source under the ", "GNU AGPL-3.0 license", ". Below is every project Looscid uses and every one I learned from, and each of them keeps its own license. Oh, and every sound you hear is made live with Web Audio. No recorded samples, at all."],
  licenseUrl: "https://looscid.github.io/Looscid/help/dev/license/", // Nov 7 2026: the license's own page in the Help Center docs
  uses: [
    // Nov 8 2026: the first code Looscid took from another app, once Looscid itself was AGPL-3.0.
    { n: "Communities, by Daniel Bingham", s: "Communities", u: "https://github.com/danielbingham/communities", l: "AGPL-3.0", lu: "https://github.com/danielbingham/communities/blob/staging/LICENSE", w: "Moderation reasons are adapted from its code: a mod who removes a Dream has to say why, and the Dreamor sees it. Its copyright and license notice are at the top of js/modreasons.js." },
    { n: "React and React DOM 18.2.0", s: "React", u: "https://github.com/react/react", l: "MIT", lu: "https://github.com/react/react/blob/main/LICENSE", w: "This draws every single screen of Looscid. It's served from Looscid itself (js/vendor), never from a CDN." },
    { n: "DM Sans and DM Serif Display", s: "DM fonts", u: "https://github.com/googlefonts/dm-fonts", l: "OFL-1.1", lu: "https://github.com/Looscid/Looscid/blob/main/app/assets/fonts/dm/OFL-DM-Sans.txt", w: "Looscid's two fonts. Since November 9, 2026 they're served from Looscid itself (assets/fonts/dm), not Google Fonts, with their license right next to them." },
    { n: "nostr-tools 2.25.2", s: "nostr-tools", u: "https://github.com/nbd-wtf/nostr-tools", l: "Unlicense", lu: "https://github.com/nbd-wtf/nostr-tools/blob/master/LICENSE", w: "Nostr keys, signing and checking notes, npub and nsec, and passcode-locked keys. It lives in js/vendor with its license right next to it." },
    { n: "noble curves, hashes and ciphers, and scure base, by Paul Miller", s: "noble curves", u: "https://github.com/paulmillr/noble-curves", l: "MIT", lu: "https://github.com/paulmillr/noble-curves/blob/main/LICENSE", w: "The audited cryptography inside nostr-tools. The math that keeps your keys safe." },
    { n: "v86", s: "v86", u: "https://github.com/copy/v86", l: "BSD 2-Clause", lu: "https://github.com/copy/v86/blob/master/LICENSE", w: "This is what runs the real Looscid OS kernel in Apps, right in your browser. Still blows my mind." },
    { n: "SeaBIOS and SeaVGABIOS", s: "SeaBIOS", u: "https://www.seabios.org/", site: "seabios.org", l: "LGPL-3.0", lu: "https://github.com/coreboot/seabios/blob/master/COPYING.LESSER", w: "The start-up firmware v86 uses. I didn't change it." },
    { n: "Font Awesome Free 6.7.2 (the robot icon)", s: "Font Awesome", u: "https://fontawesome.com", site: "fontawesome.com", l: "SIL Open Font License 1.1 (font), CC BY 4.0 (icon)", lu: "https://fontawesome.com/license/free", w: "The robot in Unspeakable characters (U+F544). Looscid keeps just that one character, as a tiny font called Looscid Unspeakable in assets/fonts/unspeakable, with its license right next to it." },
    { n: "DM Sans and DM Serif Display", s: "DM Sans", u: "https://fonts.google.com/specimen/DM+Sans", site: "Google Fonts", l: "SIL Open Font License 1.1", lu: "https://openfontlicense.org/open-font-license-official-text/", w: "Looscid's fonts, from Google Fonts." },
    // Nov 8 2026: it was already in js/vendor, now it's credited too.
    { n: "QR Code Generator for JavaScript, by Kazuhiko Arase", s: "QR Code Generator", u: "https://github.com/kazuhikoarase/qrcode-generator", l: "MIT", lu: "https://github.com/kazuhikoarase/qrcode-generator/blob/master/LICENSE", w: "Makes the QR code for your profile link. It lives in js/vendor and only loads when you open the QR code." },
  ],
  // Round 6.6: Projects in More. Each project's own LICENSE file is kept next to its copy in projects/ or os/.
  mine: [
    { n: "NexOS", u: "https://github.com/2three1y/nexos", l: "MIT", lu: "https://github.com/2three1y/nexos/blob/main/LICENSE", w: "My operating system project. Commandbar's full-screen view is ported from the Terminal in NexOS Web, plus the Apps, the Desktop and the Looscid OS classic Soundpack. Inside Looscid it is Looscid OS now." },
    { n: "Insomnia OS", u: "https://github.com/2three1y/insomnia-os", l: "MIT", lu: "https://github.com/2three1y/insomnia-os/blob/main/LICENSE", w: "The Insomnia app in Apps, and the Insomnia Soundpack." },
    { n: "Memeprojects", u: "https://github.com/2three1y/memeprojects", l: "MIT", lu: "https://github.com/2three1y/memeprojects/blob/main/LICENSE", w: "The Memeprojects app in Apps. Pure chaos, you're welcome." },
    { n: "Easyconvert", u: "https://github.com/2three1y/Easyconvert", l: "MIT", lu: "https://github.com/2three1y/Easyconvert/blob/main/LICENSE", w: "The Easyconvert app in Apps, and the newest Easyconvert (with the Claude export reader) in More, Projects." },
    { n: "Lyric Finder", u: "https://github.com/2three1y/lyricfinder", l: "MIT", lu: "https://github.com/2three1y/lyricfinder/blob/main/LICENSE", w: "Lyric Finder in More, Projects, and the lyrics command. The lyrics themselves come from LRCLIB and lyrics.ovh, under their own terms." },
    { n: "Vibework, by me and the Vibework contributors", s: "Vibework", u: "https://github.com/2three1y/vibework", l: "MIT", lu: "https://github.com/2three1y/vibework/blob/main/LICENSE", w: "Vibework in More, Projects." },
    { n: "Soundvault", u: "https://github.com/2three1y/soundvault", l: "MIT", lu: "https://github.com/2three1y/soundvault/blob/main/LICENSE", w: "Soundvault in More, Projects, and its button in Settings, Earcons. The Soundpacks it links to stay at MG Storage, under their own terms." },
    { n: "Reactor Toolbar", u: "https://github.com/2three1y/reactor-toolbar", l: "MIT", lu: "https://github.com/2three1y/reactor-toolbar/blob/main/LICENSE", w: "Reactor Toolbar in More, Projects." },
    { n: "Code Translator", u: "https://github.com/2three1y/codetranslator", l: "MIT", lu: "https://github.com/2three1y/codetranslator/blob/main/LICENSE", w: "Code Translator in More, Projects." },
    { n: "chaoticmodel", u: "https://github.com/2three1y/chaoticmodel", l: "MIT", lu: "https://github.com/2three1y/chaoticmodel/blob/main/LICENSE", w: "Its page in More, Projects." },
    { n: "Alex Classic", u: "https://github.com/2three1y/alexclassic", l: "MIT", lu: "https://github.com/2three1y/alexclassic/blob/main/LICENSE", w: "Its page in More, Projects." },
    // These three repos have no LICENSE file, so their license stays plain text.
    { n: "MyWEB", u: "https://github.com/2three1y/MyWEB", l: "my own code", w: "MyWEB in More, Projects. Its Nostr feedback is coming soon." },
    { n: "Agentsync", u: "https://github.com/2three1y/Agentsync", l: "my own code", w: "Its page in More, Projects." },
    { n: "Yapper website", u: "https://github.com/2three1y/yapper-site", l: "my own code", w: "The Yapper page in More, Projects. I made the website; Yapper itself is MystyDev's app, so the credit for the app goes to them." },
  ],
  ideas: [
    { n: "Feditext, by Metabolist", s: "Feditext", u: "https://github.com/feditext/feditext", l: "GPL-3.0", lu: "https://github.com/feditext/feditext/blob/develop/LICENSE", w: "Design inspiration only, no Feditext code is used anywhere in Looscid. The composer follows Feditext's layout: the Dream you're answering above your text, the toolbar order, and writing a whole thread in one go. The profile design, the More button and the Preferences-style settings are recreated from Feditext by Metabolist, again with zero code copied. Feditext is honestly one of the best accessible apps out there, go check it out." },
    // Round 6.6: FastSMRW has no license, so only the idea is borrowed.
    { n: "FastSMRW, by masonasons", s: "FastSMRW", u: "https://github.com/masonasons/FastSMRW", lead: "No license, so I only borrowed the idea.", w: "The Soft Blips earcon pack in Settings, Earcons, Soundpack is based on FastSMRW. No code or audio was copied: every sound in that pack is made fresh with Web Audio." },
    // Nov 2 2026: the TalkBack test page gave Looscid its approved link, button, heading and edit box format.
    { n: "TalkBack test", s: "TalkBack test", u: "https://2three1y.github.io/github-elements/talkback-test/", site: "GitHub Pages", w: "Where our link, button, heading and edit box format came from." },
    // Nov 8 2026 (Carter): the ideas behind the component library in the Help Center, and the vibe of our Terms. No code from them.
    { n: "shadcn/ui, by shadcn", s: "shadcn/ui", u: "https://github.com/shadcn-ui/ui", l: "MIT", lu: "https://github.com/shadcn-ui/ui/blob/main/LICENSE.md", w: "The \"copy the code and own it\" idea behind Looscid's component library in the Help Center. No package and no copied code: every component there is Looscid's own." },
    { n: "Storybook", s: "Storybook", u: "https://github.com/storybookjs/storybook", l: "MIT", lu: "https://github.com/storybookjs/storybook/blob/next/LICENSE", w: "The \"every component, every state\" idea behind the component library: each piece gets its own page with a live demo of each state. We didn't install it, the library is our own simple pages." },
    { n: "Audiopub", s: "Audiopub", u: "https://github.com/the-byte-bender/audiopub-sv", l: "AGPL-3.0", lu: "https://github.com/the-byte-bender/audiopub-sv/blob/main/LICENSE", w: "The casual, plain-words vibe we're going for in our Terms. The words are our own." },
  ],
  planned: [
    { n: "MyWEB", w: "feedback sent to me as an encrypted Nostr message, signed with your own key." },
    { n: "AgentSync", w: "slash commands for Cherry, handled on your device, with its step-by-step Allow dialog." },
    { n: "Soundvault", w: "installing a pack from Soundvault straight into Settings, Earcons, and new earcons where the license allows." },
    { n: "Vibework", w: "other places to hang out, in Discover." },
    { n: "Codetranslator", w: "a Commandbar tool." },
  ],
};
Looscid.LC_CREDITS = LC_CREDITS;
function CreditsPage({ navigate }) {
  // Build 150 part 31 (2three1y, Oct 12: "our Credits page should look like any normal Credits page"): a centered
  // credits roll grouped by role, like a film's end credits, but it never moves on its own (no auto-scroll at all).
  // Plain h2 headings per role and plain lists; every credit, license link and home link from part 11 is kept.
  // No raw URLs: the home link reads "<project> on GitHub"; the license link names whose license it is.
  // Nov 9 2026 (UI audit, top 10 #9): no aria-label on links. Each link's name is its visible words (label is ignored).
  const ext = function (href, text, label, key) { return lh('a', { key: key, href: href, target: "_blank", rel: "noopener noreferrer", className: "lc-link" }, text); };
  const entry = function (c) { const s = c.s || c.n;
    return lh('li', { key: c.n, className: "lc-roll-item" },
      lh('p', { className: "lc-roll-name" }, c.n),
      lh('p', { className: "lc-roll-what" }, c.lead ? c.lead + " " : null, c.w),
      lh('p', { className: "lc-roll-links" }, ext(c.u, s + " on " + (c.site || "GitHub"), null, "u"),
        c.l ? [lh('span', { key: "sep", "aria-hidden": "true" }, " \u00b7 "), lh('span', { key: "lic" }, " ", c.lu ? ext(c.lu, s + " license (" + c.l + ")", null, "l") : "License: " + c.l)] : null)); };
  const plain = function (key, name, what) { return lh('li', { key: key, className: "lc-roll-item" }, lh('p', { className: "lc-roll-name" }, name), what ? lh('p', { className: "lc-roll-what" }, what) : null); };
  const ul = function (kids) { return lh('ul', { className: "lc-roll-list" }, kids); };
  const sec = function (id, title, kids) { return lh('section', { "aria-labelledby": id, className: "lc-roll-sec" }, lh('h2', { id: id, className: "lc-roll-role" }, title), kids); };
  const sub = function (id, title, kids) { return lh('section', { "aria-labelledby": id, className: "lc-roll-subsec" }, lh('h3', { id: id, className: "lc-roll-subrole" }, title), kids); };
  const lic = LC_CREDITS.licenseUrl;
  return lh('div', { className: "pg lc-credits" },
    lh(BackHeader, { title: "Credits and open source", onBack: function () { navigate("settings"); } }),
    lh('div', { className: "lc-roll" },
      lh('p', { className: "lc-roll-lead" }, "This page is where I say thanks."),
      sec("credits-by", "Created by", [
        lh('p', { key: "me", className: "lc-roll-star" }, ext("https://looscid.github.io/Looscid/", "2three1y", "2three1y", "me")),
        lh('p', { key: "t", className: "lc-roll-what" }, "Design, code, sounds and words."),
        lh('p', { key: "hp", className: "lc-roll-links" }, ext("https://2three1y.github.io/", "Developer's homepage", null, "hp")),
        lh('p', { key: "tab", id: "credits-tab", className: "lc-roll-what" }, "Co-written with Tab, my digital assistant, who helps me write and test the code."),
        sub("credits-mine", "2three1y's projects inside Looscid", [
          lh('p', { key: "p", className: "lc-roll-what" }, "These are mine. They're MIT unless it says otherwise, and each one keeps its own LICENSE file next to its copy in Looscid."),
          ul(LC_CREDITS.mine.map(entry))]),
        sub("credits-planned", "Coming from my repos", [
          lh('p', { key: "p", className: "lc-roll-what" }, "Planned, not in Looscid yet. They'll move up to the list above when they land."),
          ul(LC_CREDITS.planned.map(function (c) { return plain(c.n, c.n, c.w); }))])]),
      sec("credits-ideas", "Design references", [
        lh('p', { key: "p", className: "lc-roll-what" }, "These projects inspired how parts of Looscid look and work. I didn't copy any of their code, I just learned from them."),
        ul(LC_CREDITS.ideas.map(entry))]),
      sec("credits-uses", "Open-source libraries and licenses", [
        lh('p', { key: "p", className: "lc-roll-what" }, "Looscid is open source under the ", ext(lic, "GNU AGPL-3.0 license", null, "i"), ". Every project below keeps its own license."),
        ul(LC_CREDITS.uses.map(entry)),
        lh('p', { key: "src", className: "lc-roll-what" }, "Looscid's own source code is all on GitHub: ", ext("https://github.com/Looscid/Looscid", "Looscid on GitHub", null, "g"), ". The full license has its own page: ", ext(lic, "the GNU AGPL-3.0 license", "the GNU AGPL-3.0 license, Looscid's license", "l"), ".")]),
      sec("credits-sounds", "Voices and sounds", ul([
        plain("wa", "Every earcon", "Made live with Web Audio. No recorded samples, at all."),
        plain("sp", "Soundpacks", "The Looscid OS classic and Insomnia Soundpacks come from my own projects above. The Soft Blips pack is based on FastSMRW, with every sound made fresh."),
        plain("vo", "Spoken feedback", "Uses the voices already on your device, through your browser's speech.")])),
      // Round 7.41 (Carter): the people who actually test this thing.
      sec("credits-testers", "Testers and the Discord", [
        lh('p', { key: "p", className: "lc-roll-what" }, "Huge thanks to everyone who tests Looscid with VoiceOver, TalkBack, NVDA, braille displays and keyboards and tells me what broke. You're the reason it works."),
        lh('p', { key: "d", className: "lc-roll-what" }, "And to everyone in the Looscid Discord: thanks for the ideas, the bug reports and the memes."),
        lh('p', { key: "l", className: "lc-roll-links" }, ext(LC_DISCORD_URL, "Join the Looscid Discord", null, "dl"))]),
      sec("credits-thanks", "Special thanks", [
        ul([
          plain("my", "MystyDev", "For Yapper, the app behind the Yapper website."),
          plain("vw", "The Vibework contributors", "For building Vibework with me."),
          plain("ly", "LRCLIB and lyrics.ovh", "For the lyrics in Lyric Finder, under their own terms."),
          plain("mg", "MG Storage", "For hosting the Soundpacks Soundvault links to, under their own terms."),
          plain("fe", "Metabolist", "For Feditext, one of the best accessible apps out there.")]),
        lh('p', { key: "t", className: "lc-roll-lead" }, "Thanks to everyone who made these. Looscid wouldn't exist without you."),
        lh('p', { key: "s", className: "lc-roll-what" }, "- 2three1y")])));
}
function AboutLooscidMore() {
  const [info, setInfo] = useState(lcAboutInfo());
  const list = function (items) { return lh('ul', { className: "lid-help", style: { paddingLeft: 22, margin: "6px 0" } }, items.map(function (t, i) { return lh('li', { key: i }, t); })); };
  const sec = function (id, title, kids) { return lh('section', { "aria-labelledby": id, style: { padding: "0 16px 12px" } }, lh('h2', { id: id, className: "lid-sub" }, title), kids); };
  return lh(React.Fragment, null,
    sec("about-new", "What's new", [lh('p', { key: "r", className: "lid-help" }, lcCodenamed(LC_VERSION_HISTORY[0].codename, lcOldVersion(LC_VERSION_HISTORY[0].version, LC_VERSION_HISTORY[0].build)) + ":"), lh(React.Fragment, { key: "l" }, list(info.whatsNew))]),
    sec("about-features", "Features", list(info.features)),
    sec("about-sys", "System info", [
      lh('div', { key: "dl", className: "lc-sysinfo" }, info.facts.map(function (f) { return lh('p', { key: f[0], className: "lid-help" }, f[0] + ": " + f[1]); })),
      lh('button', { key: "rf", type: "button", className: "btn bgb lc-big", onClick: function () { setInfo(lcAboutInfo()); announce("System info refreshed."); } }, "Refresh system info")]),
    sec("about-access", "Accessibility notes", list(info.access)),
    sec("about-credits", "Credits", [list(info.credits),
      lh('button', { key: "cr", type: "button", id: "about-credits-btn", className: "btn bgb lc-big", onClick: function () { if (Looscid.LC_NAV) Looscid.LC_NAV("credits"); } }, "Credits and open source")]));
}
function TerminalPage({ exec, onClose, a11y }) {
  const entries = useCmdLog(); // round 6: the same log the bar shows
  const [open, setOpen] = useState(termOutputOpen());
  const [sess, setSess] = useState(null); // "expand" / "collapse" for this visit, in Always expanded and Latest only
  const mode = (a11y && a11y.termOutput) || "collapsible", headings = !a11y || a11y.termHeadings !== false;
  const [val, setVal] = useState("");
  const inRef = useRef(null), boxRef = useRef(null), bodyRef = useRef(null);
  const hist = useCmdHistory(setVal);
  const brl = !!Looscid.A11Y_NOW.brailleOutput;
  useKeyboardInset(boxRef, "height");
  useEffect(function () { const b = bodyRef.current; if (b) b.scrollTop = b.scrollHeight; }, [entries]);
  useEffect(function () {
    if (inRef.current) inRef.current.focus();
    announce("Commandbar. Type help and press Enter." + (lcHints() ? " Output is under the heading Commandbar output. Escape closes." : ""));
  }, []);
  const setOutput = function (v) { setOpen(v); setTermOutputOpen(v); };
  const run = function (cmd) {
    const r = exec(cmd, "terminal"); if (!r || r.closed) return;
    if (r.clear) return;
    if (r.output) { if (mode === "collapsible") setOutput(r.output === "expand"); else setSess(r.output); }
  };
  const submit = function (e) { e.preventDefault(); run(val); setVal(""); };
  const lineCount = entries.reduce(function (n, e) { return n + e.lines.length; }, 0);
  const shown = mode === "collapsible" ? (open ? entries : []) : mode === "expanded" ? (sess === "collapse" ? [] : entries) : (sess === "expand" ? entries : entries.slice(-1));
  const hiddenNote = mode === "expanded" && sess === "collapse" ? "Output hidden for now. Type output expand to show it." : null;
  const countText = "Commandbar output, " + Looscid.fmt(lineCount) + (lineCount === 1 ? " line" : " lines");
  const onKey = function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); } };
  return lh('div', { className: "lc-term", ref: boxRef, onKeyDown: onKey, role: "region", "aria-labelledby": "lc-term-h", "aria-live": "off" },
    lh('div', { className: "lc-term-hd" },
      lh('h1', { id: "lc-term-h", className: "lc-term-title", tabIndex: -1 }, "Commandbar"),
      lh('button', Object.assign({ type: "button", className: "lc-icon-btn lc-term-close", onClick: onClose }, lcCloseProps("Commandbar")), "Close")),
    lh('div', { className: "lc-term-body", ref: bodyRef, tabIndex: 0, role: "region", "aria-label": "Commandbar scrollback" },
      lh('p', { className: "lc-term-hi" }, "Welcome to Commandbar. Type help and press Enter. Commands you run in the bar show here too."),
      mode === "collapsible"
        ? lh('div', { className: "lc-out-h" }, // Round 7.28: a plain button with aria-expanded, no heading around it
          lh('button', { type: "button", id: "lc-out-toggle", className: "lc-out-tg", "aria-expanded": open, "aria-controls": "lc-out",
            onClick: function () { setOutput(!open); } },
            lh('span', { className: "lc-out-ic", "aria-hidden": "true" }, open ? "\u25be" : "\u25b8"), countText))
        : lh('h2', { className: "lc-out-h lc-out-plain", id: "lc-out-h" }, mode === "latest" && sess !== "expand" ? "Latest output" + (entries.length > 1 ? ", " + entries.length + " commands in history" : "") : countText),
      lh('div', { id: "lc-out", className: "lc-out", role: "log", "aria-live": "off", "aria-label": "Commandbar output", hidden: mode === "collapsible" ? !open : false },
        hiddenNote ? lh('p', { className: "lc-l lc-l-dimt" }, hiddenNote)
        : shown.length ? lh(LcCmdLog, { entries: shown, headings: headings }) : lh('p', { className: "lc-l lc-l-dimt" }, "No output yet."))),
    lh('div', { className: "lc-term-foot" },
      lh('h2', { id: "lc-chips-h", className: "lc-chips-h" }, "Quick commands"),
      lh('ul', { className: "lc-chips", "aria-labelledby": "lc-chips-h" },
        TERM_CHIPS.map(function (c) { return lh('li', { key: c[1] }, lh('button', { type: "button", className: "lc-chip", onClick: function () { run(c[1]); } }, c[0])); })),
      lh('form', { className: "lc-term-form", onSubmit: submit, autoComplete: "off" },
        lh('label', { htmlFor: "lc-term-input", className: "lc-term-label" }, lh('span', { className: "lc-prompt", "aria-hidden": "true" }, "looscid>"), lh('span', { className: "sr-pause" }, "Command")),
        lh('input', { id: "lc-term-input", ref: inRef, type: "text", value: val, onChange: function (e) { setVal(e.target.value); }, onKeyDown: hist,
          autoComplete: "off", autoCapitalize: "none", spellCheck: false, enterKeyHint: "send",
          "aria-braillelabel": brl ? "cmd" : undefined }),
        lh('button', { type: "submit", className: "btn bp lc-run" }, "Run")),
      lh('p', { id: "lc-term-hint", className: "lc-desc" }, "Enter runs. Up and Down arrows recall earlier commands. Escape closes.")));
}
/* --- First visit: one question ------------------------------------------- */

/* --- Settings > Looscid Labs (merged into the one Settings menu) --- */
// Everything planned lives here, in ONE place (round 5): no "coming soon" controls anywhere else.
const LC_COMING_SOON = [
  { name: "Cherry personality and tone", where: "Intelligence", desc: "Friendly or concise answers, and how often Cherry offers suggestions." },
  { name: "Cherry algorithm controls", where: "Feeds", desc: "Tune what Cherry puts in your For You feed. Kept with the feed settings, not in Intelligence." },
  { name: "Spelling, grammar and inline math", where: "Intelligence", desc: "Cherry fixes typos and solves sums as you write, on this device." },
  { name: "AI image descriptions", where: "Accessibility, Vision", desc: "Cherry describes images in Dreams, on this device." },
  { name: "RTT and TTY", where: "Accessibility, Hearing", desc: "Real-time text for calls." },
  { name: "Native braille drivers", where: "Sense", desc: "Direct USB and Bluetooth braille display support, without a screen reader." },
  // Round 5 fixes: Mute and Block are no longer listed here; both exist (a Dreamor's options, and Settings, Privacy).
  { name: "Report", where: "Dream and Reply Options", desc: "Flag a Dream or reply for review." },
  { name: "Custom feeds", where: "Feeds and Create", desc: "Build your own feed, as its own tab." },
  { name: "Pubky login", where: "LooscidID", desc: "Log in with the Pubky Ring app. No email or phone number." },
  { name: "Plume", where: "LooscidID", desc: "Its login needs your password, so Looscid will follow Plume blogs over ActivityPub instead." },
  { name: "Other devices", where: "LooscidID, Devices", desc: "See and sign out other devices that use your LooscidID." },
  { name: "Log in with LooscidID", where: "LooscidID, Login methods", desc: "Let other apps log in with your LooscidID." },
  { name: "Joining Looscid Labs", where: "Looscid Labs", desc: "Sign up for early access." },
  { name: "Marketplace", where: "Labs, beta", desc: "Buy and sell inside Looscid. Early testers shape how it works before launch." },
  { name: "Store", where: "Labs, alpha", desc: "Apps, tools and add-ons for Dreamors." },
  { name: "Mini Apps", where: "Labs, alpha", desc: "Tiny utilities that live inside Looscid." },
  { name: "Advanced Analytics", where: "Labs, beta", desc: "Deeper stats: reach, engagement and best times to Dream." },
  { name: "Collaborative Dreams", where: "Labs, concept", desc: "Write a Dream together with another Dreamor. Two voices, one Dream." },
];
Looscid.LC_COMING_SOON = LC_COMING_SOON;
function LcCmdBarLabsSwitch() {
  const [on, setOn] = React.useState(Looscid.lcCmdOn());
  return lh(A11ySwitch, { id: "lc-labs-cmdbar", label: "Commandbar visibility", desc: "Off by default. When off, the Commandbar, its button and Ctrl or Cmd plus K are all hidden.", on: on,
    onToggle: function () { const v = !on; try { localStorage.setItem("looscid-labs-cmdbar", v ? "1" : "0"); } catch (e) {} setOn(v); announce("Commandbar visibility: " + (v ? "on" : "off") + "."); } });
}
function LabsSettings({ navigate }) {
  return lh('div', { className: "pg" },
    lh(BackHeader, { title: "Labs", onBack: function () { navigate("settings"); } }),
    lh('div', { style: { padding: "0 16px 24px" } },
      lh('p', { className: "lc-desc", style: { fontSize: 15 } }, "Looscid Labs is where we build in public. Nothing on this page is a control: it is a plain list of what we plan, so every other screen shows only things that work today."),
      lh(LcCmdBarLabsSwitch, null),
      lh('h2', { className: "slbl", id: "lc-soon-h" }, "Coming soon"),
      lh('ul', { className: "lc-labs", "aria-labelledby": "lc-soon-h" }, LC_COMING_SOON.map(function (f) {
        return lh('li', { key: f.name, className: "lc-labs-i" },
          lh('h3', { className: "lc-labs-n" }, f.name),
          lh('p', { className: "lc-labs-s" }, "Will live in: " + f.where),
          lh('p', { className: "lc-desc" }, f.desc));
      }))));
}
/* --- Settings > Apps (round 6): real per-app settings, written to each app's own saved settings
   (same site, so the apps read them the next time they open). Looscid's Sounds switch and master
   volume still apply on top inside Looscid. Memeprojects and Easyconvert have no settings of their own. */
const LC_APP_GENRES = [["original", "Original"], ["hyperpop", "Hyperpop"], ["lofi", "Lo-fi chill"], ["dnb", "Drum and bass"], ["chiptune", "Chiptune (8-bit)"]];
Looscid.LC_APP_GENRES = LC_APP_GENRES;
const LC_INS_CH = [["rain", "Rain"], ["fan", "Fan hum"], ["whir", "Old computer whir"], ["crick", "Crickets"]];
Looscid.LC_INS_CH = LC_INS_CH;
function lcAppGet(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function lcAppPut(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
const LC_APP_SET = {
  // Insomnia (apps/insomnia/script.js: store "insomnia-os:*")
  insVolume: { get: function () { return Math.min(150, Math.max(0, +lcAppGet("insomnia-os:volume", 100) || 0)); }, put: function (v) { lcAppPut("insomnia-os:volume", v); } },
  insSound: { get: function () { return !lcAppGet("insomnia-os:muted", false); }, put: function (v) { lcAppPut("insomnia-os:muted", !v); } },
  insMix: { get: function () { const m = lcAppGet("insomnia-os:mix", {}); return m && typeof m === "object" ? m : {}; }, put: function (m) { lcAppPut("insomnia-os:mix", m); } },
  // Desktop (web/script.js: "looscid:*")
  deskVolume: { get: function () { return Math.min(150, Math.max(0, +lcAppGet("looscid:volume", 100) || 0)); }, put: function (v) { lcAppPut("looscid:volume", Math.round(v / 5) * 5); } },
  deskSound: { get: function () { return !lcAppGet("looscid:muted", false); }, put: function (v) { lcAppPut("looscid:muted", !v); } },
  deskKeys: { get: function () { return lcAppGet("looscid:key_sounds", true) !== false; }, put: function (v) { lcAppPut("looscid:key_sounds", !!v); } },
  deskBeat: { get: function () { return lcAppGet("looscid:beat_genre", "original"); }, put: function (v) { lcAppPut("looscid:beat_genre", v); } },
  // Kernel (real/real.js: "nexos-real-sound" = { on, vol })
  kerSound: { get: function () { const s = lcAppGet("nexos-real-sound", {}) || {}; return s.on !== false; }, put: function (v) { const s = lcAppGet("nexos-real-sound", {}) || {}; s.on = !!v; if (typeof s.vol !== "number") s.vol = 100; lcAppPut("nexos-real-sound", s); } },
  kerVolume: { get: function () { const s = lcAppGet("nexos-real-sound", {}) || {}; return typeof s.vol === "number" ? s.vol : 100; }, put: function (v) { const s = lcAppGet("nexos-real-sound", {}) || {}; s.vol = v; if (typeof s.on !== "boolean") s.on = true; lcAppPut("nexos-real-sound", s); } },
};
Looscid.LC_APP_SET = LC_APP_SET;
function LcAppRange({ id, label, value, max, onSet }) {
  return lh('div', { className: "lc-row lc-vol" },
    lh('label', { htmlFor: id, className: "lc-fs-l" }, label),
    lh('div', { className: "lc-vol-row" },
      lh('input', { id: id, type: "range", min: 0, max: max || 150, step: 5, value: value, className: "lc-range", "aria-valuetext": value ? value + " percent" : "off",
        onChange: function (e) { onSet(+e.target.value); } }),
      lh('span', { className: "lc-vol-n", "aria-hidden": "true" }, value + "%")));
}
function AppsSettings({ navigate }) {
  const [, tick] = useState(0);
  const re = function () { tick(function (x) { return x + 1; }); };
  const put = function (k, v, say) { LC_APP_SET[k].put(v); re(); if (say) announce(say); };
  const open = function (id) { const a = LC_NEXOS_APPS.find(function (x) { return x.id === id; }); Looscid.LC_NEXOS_OPEN = a; navigate("nexos_app", a); };
  const sw = function (id, k, label, desc) { const on = LC_APP_SET[k].get(); return lh(A11ySwitch, { key: id, id: id, label: label, desc: desc, on: on, onToggle: function () { put(k, !on, label + ": " + (!on ? "on" : "off") + "."); } }); };
  const openBtn = function (id, name) { return lh('button', { type: "button", id: "lc-app-open-" + id, className: "btn bp lc-big", onClick: function () { open(id); } }, "Open " + name); };
  const mix = LC_APP_SET.insMix.get();
  const beat = LC_APP_SET.deskBeat.get();
  const sec = function (id, title, kids) { return lh('section', { key: id, className: "lc-grp", "aria-labelledby": "lc-app-" + id + "-h", id: "lc-app-" + id }, lh('h2', { id: "lc-app-" + id + "-h", className: "lc-grp-h", tabIndex: -1 }, title), kids); };
  return lh('div', { className: "pg lc-a11y", "aria-live": "off" },
    lh(BackHeader, { title: "Apps", onBack: function () { navigate("settings"); } }),
    lh('p', { className: "lc-desc", style: { padding: "0 16px" } }, "Each app's own settings, saved on this device. Looscid's Sounds switch and volume also apply when an app is open in Looscid."),
    sec("insomnia", "Insomnia", [
      sw("set-app-insSound", "insSound", "Insomnia sound", "Off mutes the soundscape and Insomnia's chimes."),
      lh(LcAppRange, { key: "v", id: "set-app-insVolume", label: "Insomnia volume", value: LC_APP_SET.insVolume.get(), onSet: function (v) { put("insVolume", v); } }),
      lh('fieldset', { key: "mix", className: "lc-fs", id: "set-app-insMix" },
        lh('legend', { className: "lc-fs-l" }, "Soundscape"),
        LC_INS_CH.map(function (c) { const v = Math.max(0, Math.min(100, +mix[c[0]] || 0)); return lh(LcAppRange, { key: c[0], id: "set-app-ins-" + c[0], label: c[1], value: v, max: 100, onSet: function (n) { const m = Object.assign({}, LC_APP_SET.insMix.get()); m[c[0]] = n; put("insMix", m); } }); })),
      lh('div', { key: "o", className: "lc-row" }, openBtn("insomnia", "Insomnia"))]),
    sec("web", "Desktop", [
      sw("set-app-deskSound", "deskSound", "Desktop sound", "Off mutes Desktop's chimes, beeps and the beat."),
      lh(LcAppRange, { key: "v", id: "set-app-deskVolume", label: "Desktop volume", value: LC_APP_SET.deskVolume.get(), onSet: function (v) { put("deskVolume", v); } }),
      sw("set-app-deskKeys", "deskKeys", "Desktop typing clicks"),
      lh('fieldset', { key: "beat", className: "lc-fs", id: "set-app-deskBeat" },
        lh('legend', { className: "lc-fs-l" }, "Beat style"),
        lh('div', { className: "lc-radios lc-radios-col" }, LC_APP_GENRES.map(function (g) {
          return lh('label', { key: g[0], className: "lc-radio" + (beat === g[0] ? " on" : "") },
            lh('input', { type: "radio", name: "lc-app-beat", value: g[0], checked: beat === g[0], onChange: function () { put("deskBeat", g[0], "Beat style: " + g[1] + "."); } }), lh('span', null, g[1]));
        }))),
      lh('div', { key: "o", className: "lc-row" }, openBtn("web", "Desktop"))]),
    sec("real", "Kernel", [
      sw("set-app-kerSound", "kerSound", "Kernel sound", "The emulated PC speaker's beeps."),
      lh(LcAppRange, { key: "v", id: "set-app-kerVolume", label: "Kernel volume", value: LC_APP_SET.kerVolume.get(), onSet: function (v) { put("kerVolume", v); } }),
      lh('div', { key: "o", className: "lc-row" }, openBtn("real", "Kernel"))]),
    sec("memes", "Memeprojects", [
      lh('p', { key: "n", className: "lc-desc" }, "Memeprojects has no settings of its own yet."),
      lh('div', { key: "o", className: "lc-row" }, openBtn("memes", "Memeprojects"))]),
    sec("easyconvert", "Easyconvert", [
      lh('p', { key: "n", className: "lc-desc" }, "Easyconvert has no settings of its own yet."),
      lh('div', { key: "o", className: "lc-row" }, openBtn("easyconvert", "Easyconvert"))]),
    lh(LcResetLast, { scope: "apps" }));
}
function NexosAppsPage({ navigate }) {
  // Round 6: Looscid's Apps page (page id kept as nexos_apps so old links still land here).
  return lh('div', { className: "pg" },
    lh(BackHeader, { title: "Apps", onBack: function () { navigate("settings"); } }), // build 150 (#60): Back returns where Apps was opened, with the Back sound
    lh('div', { style: { padding: "0 16px 24px" } },
      lh('p', { className: "lc-desc", style: { fontSize: 15 } }, "Looscid's own apps. Each opens right here, with Back. Nothing loads until you open one."),
      lh('h2', { className: "slbl", id: "lc-nx-h" }, "Apps"),
      lcMenuList("lc-nx-apps", "Apps", lcAppItems().map(function (x) { return { id: x.id, l: x.l, sub: x.sub, a: function () { x.go(navigate); } }; })),
      lh('h2', { className: "slbl", id: "lc-nx-sh" }, "Inside Desktop"),
      lh('p', { className: "lc-desc" }, "These open inside Desktop. Each opens Desktop here in Looscid; then type the word in brackets."),
      lcMenuList("lc-nx-shell", "Inside Desktop", LC_NEXOS_SHELL.map(function (x) {
        return { id: x[0], l: x[1] + " (" + x[0] + ")", a: function () { const w = LC_NEXOS_APPS.find(function (a) { return a.id === "web"; }); Looscid.LC_NEXOS_OPEN = w; navigate("nexos_app", w); } };
      }))));
}
function NexosAppFrame({ app, navigate }) {
  const a = app || Looscid.LC_NEXOS_OPEN || LC_NEXOS_APPS[0];
  const frameRef = useRef(null);
  const [storeName] = useState(Looscid.lcAppStoreName); // the apps' saved data, once, as the frame's name (js/appguard.js)
  // Round 7.3: Back and Escape return to the page the app was opened from (More, Apps or Settings, Apps, Find a setting...),
  // with focus on the row that opened it; Settings, Apps when there is none.
  const goBack = function () { if (!(Looscid.LC_GO_BACK && Looscid.LC_GO_BACK("nexos_app"))) navigate("nexos_apps"); };
  // The real kernel's own Back button (and Escape in the apps) post to Looscid: back to Looscid OS apps.
  // Leaving this page unmounts the frame, which stops the emulator and its sound.
  useEffect(function () {
    function onMsg(e) {
      if ((e.origin !== location.origin && e.origin !== "null") || !e.data || !frameRef.current || e.source !== frameRef.current.contentWindow) return;
      if (e.data.nexos === "back" || e.data.nexos === "escape") goBack();
    }
    window.addEventListener("message", onMsg);
    return function () { window.removeEventListener("message", onMsg); };
  }, []);
  return lh('div', { className: "pg lc-nx-frame" },
    lh(BackHeader, { title: a.name, onBack: goBack }),
    lh('p', { className: "lc-desc", style: { padding: "0 16px" } }, a.sub + "."),
    lh('iframe', { ref: frameRef, id: "lc-nx-iframe", className: "lc-apps-frame" + (a.id === "real" ? " lc-apps-frame-real" : ""), src: a.url, title: a.name + ", part of Looscid", allow: "autoplay; clipboard-write",
      // Security pass: sandboxed, with no allow-same-origin, so the app can't reach Looscid's storage or your Nostr key (js/apphost.js).
      sandbox: Looscid.LC_APP_SANDBOX, name: storeName,
      onLoad: function () { lcNexosSend(frameRef.current); } }));
}
function lcLinkedProviders() { const o = { local: true }; try { getMethods().forEach(function (m) { o[m.provider] = true; }); } catch (e) {} return o; }
function LcSetRow({ def, onChange }) {
  if (def.k === "findPubky") return null; // Pubky login is on the Coming soon list, so there is nothing to find yet
  const a = Looscid.A11Y_NOW, id = def.k === "earconVolume" ? "a11y-volume" : (def.old ? "a11y-" : "set-") + def.k; // older settings keep their round-1 ids
  let v = a[def.k];
  // Round 7.41: "" means "the default" (def.dflt), so a new default reaches everyone who never picked. Heading character
  // shows None while Unspeakable characters is off.
  if (def.dflt && (v === "" || v == null)) v = def.dflt();
  if (def.k === "headingChar" && a.unspeakable === false) v = "none";
  const put = function (val, say) { const p = {}; p[def.k] = val;
    if (def.k === "headingChar") p.unspeakable = val !== "none"; // None is the same as off; a character turns it back on
    if (def.k === "unspeakable" && val && a.headingChar === "none") p.headingChar = "";
    lcSet(p); if (onChange) onChange(val); if (say !== false) announce(def.l + ": " + lcValueText(def, val) + ".", "confirm"); };
  if (def.t === "bool" && (def.pc || def.cb)) { // Round 7.41: cb = a plain checkbox too (Heading character, Shows on)
    // Pitch cue types (Verbosity page): native checkboxes inside the "Pitch cue for" fieldset.
    return lh('label', { className: "lc-radio" + (v ? " on" : "") },
      lh('input', { type: "checkbox", id: id, checked: v !== false, onChange: function () { put(v === false); } }), lh('span', null, def.l));
  }
  if (def.t === "bool") {
    if (def.k === "haptics" && !lcHapticsSupported()) return lh(A11ySwitch, { id: id, label: def.l + ", not supported on this device", desc: "This device or browser has no vibration support, so Haptics stays off. " + (def.desc || ""), on: false, locked: true });
    if (def.cherry && !lcAiOn()) return lh(A11ySwitch, { id: id, label: def.l + ", turn on Cherry first", desc: "Cherry is off. Turn it on in Customization, Cherry, Cherry.", on: false, locked: true });
    if (def.id && def.id !== "local" && !lcLinkedProviders()[def.id]) return lh(A11ySwitch, { id: id, label: def.l + ", link it in Login methods first", desc: "Link this identity in Privacy & Security, Login methods. Then you can turn this on.", on: false, locked: true });
    return lh(A11ySwitch, { id: id, label: def.l, desc: def.desc, on: !!v, onToggle: function () { put(!v, false); } });
  }
  if (def.t === "choice" && def.menu) {
    const soon = def.k === "translateTo" && !lcTranslateOk();
    // Touch-style settings (Oct 30 2026): a row named "Translate into, English" that opens its own page of choices.
    return lh(React.Fragment, null,
      lh(LcPickRow, { def: def, id: id, v: v, put: put }),
      soon ? lh('p', { id: id + "-d", className: "lc-desc" }, "This browser has no on-device translator, so the Translate action stays hidden in Dream Options here. Looscid never sends your Dreams to an outside service to translate them.") : lh('p', { className: "lc-desc" }, "Translate uses your browser's own on-device translator. Nothing leaves your device."));
  }
  if (def.t === "choice" && def.aud && !Looscid.LC_FORCED[def.k]) {
    // Round 6: audience radios. Values from older builds: "friends" is Mutuals.
    return lh(LcAudience, { id: id, legend: def.l, value: v === "friends" ? "mutuals" : v, options: def.o, customKey: "perm_" + def.k,
      onChange: function (val) { put(val, false); },
      note: def.live ? "Applies now to alerts on this device. Other apps on the same networks decide whether they follow it." : "Saved, applies when sharing is live." });
  }
  if (def.t === "choice") {
    const forced = Looscid.LC_FORCED[def.k];
    // Build 152 fix: no native disabled fieldset (VoiceOver skips it); each choice is aria-disabled and says why.
    if (forced) return lh('fieldset', { className: "lc-fs", id: id },
      lh('legend', { className: "lc-fs-l" }, def.l + ", set by Private account"),
      lh('div', { className: "lc-radios lc-radios-col" }, def.o.map(function (o) {
        const on = forced === o[0];
        return lh('label', { key: o[0], className: "lc-radio" + (on ? " on" : "") }, lh('input', Object.assign({ type: "radio", name: "lcs-" + def.k, value: o[0], checked: on, readOnly: true }, lcOffInput(def.l + " is set by Private account. Turn off Private account to change it."))), lh('span', null, o[1]));
      })));
    // Touch-style settings (Carter, Oct 30 2026 7:42 PM): a choice is one row, a button named "Label, value" (for example
    // "Speak timestamps, Full"). It opens a small page of real radio buttons; picking one saves it right away and comes
    // back to this same row, which now says the new value. Same id and same saved key as the old inline radios.
    return lh(LcPickRow, { def: def, id: id, v: v, put: put });
  }
  if (def.t === "range") {
    return lh('div', { className: "lc-row lc-vol" },
      lh('label', { htmlFor: id, className: "lc-fs-l" }, def.l),
      lh('div', { className: "lc-vol-row" },
        lh('input', { id: id, type: "range", min: def.min, max: def.max, step: def.step, value: v, className: "lc-range", "aria-valuetext": lcValueText(def, v),
          onChange: function (e) { put(+e.target.value, false); } }),
        lh('span', { className: "lc-vol-n", "aria-hidden": "true" }, v + (def.unit === "percent" ? "%" : ""))));
  }
  if (def.t === "time") {
    return lh('div', { className: "lc-row" },
      lh('label', { htmlFor: id, className: "lc-fs-l", style: { display: "block" } }, def.l),
      lh('input', { id: id, type: "time", className: "lc-text", value: v || "", onChange: function (e) { if (e.target.value) put(e.target.value, false); } }));
  }
  if (def.t === "words") return lh(LcWordsRow, { def: def });
  if (def.t === "voice") return lh(LcVoiceRow, { def: def });
  return null;
}
/* Touch-style settings (Carter, Oct 30 2026 7:42 PM, "Yea to all"): a choice setting's row and its own small page of choices.
   The row is a button whose name is "Label, value". Its page has one h1 (the setting's name), a Back button and the real
   radio buttons of the setting, with focus on the one that's picked. Down and Up move without picking. Enter, Space, a tap
   or a double tap picks: it's saved right away (no Save or OK), and you're back on the same row, which says the new value.
   Back, Escape, Backspace or the browser's Back leaves without changing anything, also onto the same row. The page you came
   from stays as it was (it's only hidden while the choices are open), so nothing on it is lost. */
function LcPickRow({ def, id, v, put }) {
  const [open, setOpen] = useState(false);
  const val = lcValueText(def, v);
  return lh(React.Fragment, null,
    lh('div', { className: "lc-row lc-pickrow" },
      // Its name is its own words, "Speak timestamps, Full" (the comma is for speech only), so what's read is what's shown.
      lh('button', { type: "button", id: id, className: "lc-sw lc-pick", "aria-label": Looscid.lcJoinName(def.l, val), onClick: function () { setOpen(true); } },
        lh('span', { className: "lc-sw-l" }, def.l),
        lh('span', { className: "lc-sw-v" }, val, lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true", focusable: "false" })))),
    open ? lh(LcPicker, { def: def, id: id, v: v, onPick: function (x) { setOpen(false); if (String(x) !== String(v)) put(x, false); }, onClose: function () { setOpen(false); } }) : null);
}
function LcPicker({ def, id, v, onPick, onClose }) {
  const [host] = useState(function () { const d = document.createElement("div"); d.className = "pg lc-a11y lc-picker"; d.id = id + "-pick"; return d; });
  useEffect(function () {
    const btn = document.getElementById(id), page = btn && btn.closest(".pg");
    // Placed just before the page, so the tab bar and site footer (they follow the first page in #main-content) move here
    // while the choices are open, and go back to the page when they close.
    if (page && page.parentNode) page.parentNode.insertBefore(host, page); else (document.getElementById("main-content") || document.body).appendChild(host);
    if (page) page.hidden = true;
    Looscid.LC_PICK_CLOSE = onClose;
    try { window.scrollTo(0, 0); } catch (e) {}
    const t = setTimeout(function () { const r = host.querySelector('input[type="radio"]:checked') || host.querySelector('input[type="radio"]'); if (r) r.focus(); }, 30);
    return function () {
      clearTimeout(t);
      if (Looscid.LC_PICK_CLOSE === onClose) Looscid.LC_PICK_CLOSE = null;
      if (page) page.hidden = false;
      const box = host.querySelector(".lc-footer-box");
      if (box && page && page.isConnected) page.appendChild(box);
      if (host.parentNode) host.parentNode.removeChild(host);
      // Back on the same row. Tried again a moment later in case the page redrew the row with its new value.
      const toRow = function () { const b = document.getElementById(id), ae = document.activeElement; if (b && !b.closest("[hidden]") && ae !== b && (!ae || ae === document.body || !ae.isConnected || ae.closest(".lc-picker"))) { try { b.focus(); } catch (e) {} } };
      setTimeout(toRow, 0); setTimeout(toRow, 150);
    };
  }, []);
  const cur = String(v);
  const offWhy = function (o) { return def.k === "soundPack" && o[0] === "custom" && cur !== "custom" && !Looscid.LC_CUSTOM_PACK ? "Not available yet: import your own sounds first, with Import a Soundpack." : ""; };
  const pick = function (o) { if (offWhy(o)) { announce(offWhy(o)); return; } onPick(o[0]); if (def.k === "soundPack") setTimeout(function () { Earcon.play(o[0] === "soundvault" ? "open" : "send", { test: true }); }, 60); };
  return ReactDOM.createPortal(lh('div', { className: "lc-pick-wrap",
      onKeyDown: function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tg = e.target;
        if (e.key === "Escape" || (e.key === "Backspace" && !(tg && tg.tagName === "INPUT" && tg.type === "text"))) { e.preventDefault(); e.stopPropagation(); onClose(); return; }
        if (e.key === "Enter" && tg && tg.type === "radio") { e.preventDefault(); const o = def.o.find(function (x) { return String(x[0]) === tg.value; }); if (o) pick(o); }
      } },
    lh(BackHeader, { title: def.l, onBack: onClose }),
    lh('fieldset', { className: "lc-fs lc-pick-fs" },
      lh('legend', { className: "sr-only" }, def.l),
      lh('div', { className: "lc-pick-list" }, def.o.map(function (o) {
        const on = cur === String(o[0]), why = offWhy(o);
        return lh('label', { key: o[0], className: "lc-sw lc-pick-opt" + (on ? " on" : "") },
          lh('span', { className: "lc-sw-l" }, o[1]),
          lh('input', Object.assign({ type: "radio", name: "lcp-" + def.k, value: String(o[0]), id: id + "-opt-" + String(o[0]).replace(/[^a-z0-9]+/gi, "-"), checked: on,
            onChange: function () {}, onClick: function (e) { if (why) { e.preventDefault(); } pick(o); },
            onFocus: def.k === "soundPack" && o[0] !== "custom" ? function () { Earcon.play(o[0] === "soundvault" ? "open" : "send", { test: true, pack: o[0] }); } : undefined },
            why ? { "aria-disabled": "true" } : {})));
      }))),
    def.desc ? lh('p', { className: "lc-desc lc-pick-foot" }, def.desc) : null), host);
}
function LcWordsRow({ def }) {
  const [txt, setTxt] = useState(String(Looscid.A11Y_NOW[def.k] || ""));
  const [msg, setMsg] = useState("");
  const id = "set-" + def.k;
  useEffect(function () { setTxt(String(Looscid.A11Y_NOW[def.k] || "")); }, [Looscid.A11Y_NOW[def.k]]);
  const save = function () { const w = lcWords(txt); const p = {}; p[def.k] = w.join(", "); lcSet(p); const m = def.l + " saved: " + (w.length ? w.join(", ") : "none") + "."; setMsg(m); announce(m); };
  return lh('div', { className: "lc-row" },
    lh('label', { htmlFor: id, className: "lc-fs-l", style: { display: "block" } }, def.l),
    lh('p', { id: id + "-d", className: "lc-desc" }, def.desc),
    lh('div', { className: "lc-inrow" },
      lh('input', { id: id, type: "text", className: "lc-text", value: txt, autoComplete: "off", onChange: function (e) { setTxt(e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); save(); } } }),
      lh('button', { type: "button", className: "btn bgb lc-btn", onClick: save, "aria-label": "Save " + def.l.toLowerCase() }, "Save")),
    msg ? lh('p', { className: "lc-desc" }, msg) : null);
}
function LcVoiceRow({ def }) {
  const [voices, setVoices] = useState(LcSpeech.voices());
  useEffect(function () { if (!LcSpeech.ok) return; const f = function () { setVoices(LcSpeech.voices()); }; try { window.speechSynthesis.addEventListener("voiceschanged", f); } catch (e) {} const t = setTimeout(f, 400); return function () { clearTimeout(t); try { window.speechSynthesis.removeEventListener("voiceschanged", f); } catch (e) {} }; }, []);
  const id = "set-" + def.k, v = Looscid.A11Y_NOW[def.k] || "";
  if (!LcSpeech.ok) return lh('p', { className: "lc-desc" }, "Read aloud isn't available in this browser, so the voice, rate and pitch below have no effect here.");
  return lh('div', { className: "lc-row" },
    lh(LcMenu, { id: id, label: def.l, value: v, title: def.l, search: voices.length > 12 ? "Search voices" : undefined,
      items: [{ id: "", name: "Device default" }].concat(voices.map(function (x) { return { id: x.voiceURI, name: x.name + (x.lang ? " (" + x.lang + ")" : "") }; })),
      onSelect: function (val) { lcSet({ ttsVoice: val }); const vv = voices.find(function (x) { return x.voiceURI === val; }); announce("Voice: " + (vv ? vv.name : "device default") + "."); } }));
}
// Round 6: no per-section Reset buttons. Each settings page has one Reset, its last item (LcResetLast).
function LcResetBtn() { return null; }
// A settings section: heading, its rows (optionally grouped by g with h3 subheadings), extras, Reset.
function LcSection({ sec, level, title, intro, before, after, noReset, only, bare, labelledBy, noFoot }) {
  const defs = LC_SET.filter(function (d) { return d.s === sec && !d.hide && (!only || only.indexOf(d.k) >= 0); });
  const sfx = title && title !== LC_SECTIONS[sec].t ? "-" + String(title).toLowerCase().replace(/[^a-z0-9]+/g, "-") : "";
  const H = level === 3 ? 'h3' : 'h2', SubH = level === 3 ? 'h4' : 'h3', hid = "lcs-h-" + sec + sfx;
  const groups = []; defs.forEach(function (d) { const g = d.g || ""; let x = groups.find(function (y) { return y[0] === g; }); if (!x) { x = [g, []]; groups.push(x); } x[1].push(d); });
  return lh('section', { className: "lc-grp", "aria-labelledby": labelledBy || hid, id: "lcs-" + sec + sfx },
    bare ? null : lh(H, { id: hid, className: level === 3 ? "lc-sub-h" : "lc-grp-h", tabIndex: -1 }, title || lcSectionTitle(sec)),
    // Round 6: one short line of plain text under the section heading (never linked to a control).
    before || null,
    groups.map(function (g) { return lh(React.Fragment, { key: g[0] || "x" }, g[0] ? lh(SubH, { className: "lc-sub-h" }, g[0]) : null, g[1].map(function (d) { return lh(LcSetRow, { key: d.k, def: d }); })); }),
    after || null,
    // Touch-style settings (Oct 30 2026): the page's short line of plain text is its footer, after the rows, so moving
    // through the settings isn't broken up by a paragraph.
    !noFoot && (intro || LC_SECTIONS[sec].d) ? lh('p', { className: "lc-desc lc-sec-d" }, intro || LC_SECTIONS[sec].d) : null,
    noReset ? null : lh(LcResetBtn, { sec: sec, label: title }));
}
function BrailleStyle() {
  const a = useA11yNow();
  const [, tick] = useState(0);
  useEffect(function () {
    const f = function () { tick(function (x) { return x + 1; }); };
    window.addEventListener("looscid:braillestyles", f); window.addEventListener("looscid:brnotice", f);
    return function () { window.removeEventListener("looscid:braillestyles", f); window.removeEventListener("looscid:brnotice", f); Looscid.LC_BR_NOTICE = null; }; // leaving the page ends the notice
  }, []);
  const list = lcBrList();
  const style = a.brailleStyle || "braillenote";
  const selCustom = list.find(function (x) { return "c:" + x.id === style; });
  const [isNew, setIsNew] = useState(false);
  const [txt, setTxt] = useState(selCustom ? selCustom.name : "");
  const [err, setErr] = useState("");
  const [past, setPast] = useState(function () { try { const p = sessionStorage.getItem("looscid_br_past"); sessionStorage.removeItem("looscid_br_past"); return p; } catch (e) { return null; } });
  const fieldRef = useRef(null);
  const editing = isNew || !!selCustom;
  // the field always shows the selected custom entry's text
  const lastSel = useRef(style);
  useEffect(function () { if (lastSel.current !== style) { lastSel.current = style; setTxt(selCustom ? selCustom.name : ""); setErr(""); if (selCustom) setIsNew(false); } });
  useEffect(function () { let f = null; try { f = sessionStorage.getItem("looscid_br_focus"); sessionStorage.removeItem("looscid_br_focus"); } catch (e) {} if (f === "field") setTimeout(function () { if (fieldRef.current) fieldRef.current.focus(); }, 120); }, []);
  const radioId = function (s) { return "lc-bs-r-" + s.replace(/[^a-z0-9]/gi, "-"); };
  const focusRadio = function (s) { setTimeout(function () { const r = document.getElementById(radioId(s)); if (r) r.focus(); }, 30); };
  const save = function () {
    setErr("");
    let r;
    if (isNew) r = lcBrCreate(txt);
    else if (selCustom) r = String(txt).trim() === "" ? lcBrDelete(selCustom.id) : lcBrRename(selCustom.id, txt);
    else return;
    if (r.err) { setErr(r.err); announce(r.err); if (fieldRef.current) fieldRef.current.focus(); return; }
    setIsNew(false);
    const now = Looscid.A11Y_NOW.brailleStyle || "braillenote";
    setTxt(r.entry && now === "c:" + r.entry.id ? r.entry.name : "");
    announce(r.ok.replace(/\. Undo is available\.$/, ", Undo"));
    focusRadio(now);
  };
  const cancel = function () { setErr(""); setIsNew(false); setTxt(selCustom ? selCustom.name : ""); announce("Canceled."); focusRadio(style); };
  const enter = useEnterSubmit(save);
  const n = Looscid.LC_BR_NOTICE;
  const pastE = past && list.find(function (x) { return x.id === past; });
  if (pastE) {
    const h = pastE.history || [];
    return lh('section', { className: "lc-bs", "aria-labelledby": "lc-bs-ph" },
      lh('button', { type: "button", className: "btn bgb lc-btn", id: "lc-bs-past-back", onClick: function () { setPast(null); focusRadio("c:" + pastE.id); } }, "Back"),
      lh('h3', { id: "lc-bs-ph", className: "lc-sub-h", tabIndex: -1 }, "Past names for " + pastE.name),
      h.length ? lh('ul', { className: "lc-bs-past", role: "list", "aria-label": "Past names" }, h.map(function (p, i) {
        return lh('li', { key: p.name + i, className: "lc-bs-pi" },
          lh('p', { className: "lc-bs-pn" }, p.name + ", added on " + lcBrDate(p.at)),
          lh('div', { className: "lc-bs-pa" },
            lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { const r = lcBrUsePast(pastE.id, i); announce(r.err || r.ok); if (!r.err) { setPast(null); focusRadio("c:" + pastE.id); } } }, "Use " + p.name),
            lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { const r = lcBrForget(pastE.id, i); announce(r.err || r.ok); setTimeout(function () { const hh = document.getElementById("lc-bs-ph"); if (hh) hh.focus(); }, 30); } }, "Permanently remove " + p.name + " from history")));
      })) : lh('p', { className: "lc-desc" }, pastE.name + " has no past names yet. Renaming it keeps the old name here."));
  }
  // Build 152 fix: with Short roles off the styles are aria-disabled (not a native disabled fieldset) and say why.
  const bsOff = a.brailleRoles === false ? lcOffInput("Turn on Short roles on braille first.") : null;
  return lh('section', { className: "lc-bs", "aria-labelledby": "lc-bs-h", id: "lc-bs" },
    lh('h3', { id: "lc-bs-h", className: "lc-sub-h", tabIndex: -1 }, "Button style on braille"),
    lh(A11ySwitch, { id: "set-brailleRoles", label: "Short roles on braille", on: a.brailleRoles !== false, onToggle: function () { const v = !(a.brailleRoles !== false); lcSet({ brailleRoles: v }); announce("Short roles on braille: " + (v ? "on" : "off") + "."); setTimeout(lcBrStamp, 0); },
      desc: "Buttons show a short role on your braille display, like edbt, while speech still says button. With BrailleNote, radio buttons and checkboxes show their state the BrailleNote way too." }),
    lh('fieldset', { className: "lc-fs", id: "set-brailleStyle" },
      lh('legend', { className: "lc-fs-l" }, "Button style on braille"),
      lh('div', { className: "lc-radios lc-radios-col" },
        LC_BR_BUILTIN.map(function (b) { return lh('label', { key: b[0], className: "lc-radio" + (style === b[0] && !isNew ? " on" : "") },
          lh('input', Object.assign({ type: "radio", name: "lc-bstyle", id: radioId(b[0]), checked: style === b[0] && !isNew, onChange: function () { setIsNew(false); lcBrSelect(b[0]); } }, bsOff)), lh('span', null, b[1] + " (" + b[2] + ")")); }),
        list.map(function (x) { const s = "c:" + x.id; return lh('label', { key: x.id, className: "lc-radio" + (style === s && !isNew ? " on" : "") },
          lh('input', Object.assign({ type: "radio", name: "lc-bstyle", id: radioId(s), checked: style === s && !isNew, onChange: function () { setIsNew(false); lcBrSelect(s); } }, bsOff)), lh('span', null, "Custom (" + x.name + ")")); }),
        list.length < LC_BR_MAX ? lh('label', { key: "new", className: "lc-radio" + (isNew ? " on" : "") },
          lh('input', Object.assign({ type: "radio", name: "lc-bstyle", id: "lc-bs-r-new", checked: isNew, onChange: function () { setIsNew(true); setTxt(""); setErr(""); } }, bsOff)), lh('span', null, "New custom")) : null)),
    // One Custom field. On iPhone it opens full screen, so Save and Cancel sit right with it,
    // and Enter or braille Enter saves. Changes apply on Save, never on each keystroke.
    editing && a.brailleRoles !== false ? lh('div', { className: "lc-bs-edit" },
      lh('label', { htmlFor: "lc-bs-field", className: "lc-fs-l" }, isNew ? "New custom braille label" : "Custom braille label"),
      lh('input', Object.assign({ id: "lc-bs-field", ref: function (el) { fieldRef.current = el; enter(el); }, type: "text", className: "lc-input", value: txt, maxLength: 12, autoComplete: "off", autoCapitalize: "off", spellCheck: false, enterKeyHint: "done",
        "aria-invalid": err ? "true" : undefined, "aria-errormessage": err ? "lc-bs-err" : undefined,
        onChange: function (e) { setTxt(e.target.value); } })),
      lh('div', { className: "lc-bs-btns" },
        lh('button', { type: "button", id: "lc-bs-save", className: "btn bp lc-btn", onClick: save }, "Save"),
        lh('button', { type: "button", id: "lc-bs-cancel", className: "btn bgb lc-btn", onClick: cancel }, "Cancel"),
        selCustom && !isNew ? lh(LcMenu, { id: "lc-bs-editmenu", kind: "action", title: "Edit " + selCustom.name, btnText: "Edit", btnLabel: "Edit " + selCustom.name, btnClass: "btn bgb lc-btn",
          items: [{ id: "name", name: "Edit current name" }, { id: "past", name: "View past names (" + (selCustom.history || []).length + ")" }],
          onSelect: function (k) { if (k === "name") setTimeout(function () { if (fieldRef.current) { fieldRef.current.focus(); fieldRef.current.select(); } }, 30); else { setPast(selCustom.id); setTimeout(function () { const hh = document.getElementById("lc-bs-ph"); if (hh) hh.focus(); }, 60); } } }) : null),
      lh('p', { className: "lc-desc", id: "lc-bs-help" }, isNew ? "Up to 8 characters, like edbt2. Save adds it as its own style." : "Edit and Save renames it. Clear the field and Save deletes it."),
      err ? lh('p', { className: "lc-err", id: "lc-bs-err" }, err) : null) : null,
    // The notice stays until Dismiss or until you leave this page (2three1y, 5:55 PM).
    n ? lh('div', { className: "lc-bs-notice", id: "lc-bs-notice" },
      lh('p', { className: "lc-bs-nt" }, n.text + "."),
      n.undo ? lh('button', { type: "button", className: "btn bp lc-btn", id: "lc-bs-undo", onClick: function () { const r = lcBrUndo(); announce(r.err || r.ok); if (!r.err) focusRadio("c:" + r.entry.id); } }, "Undo") : null,
      lh('button', { type: "button", className: "btn bgb lc-btn", id: "lc-bs-dismiss", "aria-label": "Dismiss notice", "aria-braillelabel": "Dismiss", onClick: function () { lcBrNotice(null); focusRadio(Looscid.A11Y_NOW.brailleStyle || "braillenote"); } }, "Dismiss")) : null);
}
// Settings > Accessibility > Sense: General | Speech | Braille as real tabs.
const LC_SR_TABS = [["general", "sr_general"], ["speech", "sr_speech"], ["verbosity", "verbosity"], ["braille", "sr_braille"]];
Looscid.LC_SR_TABS = LC_SR_TABS;
// Round 6: the Verbosity tab panel (was its own page). Same settings and storage keys.
function LcVerbosityPanel() {
  return lh('section', { className: "lc-grp", "aria-labelledby": "lcs-h-verbosity", id: "lcs-verbosity" },
    lh('h2', { id: "lcs-h-verbosity", className: "lc-grp-h", tabIndex: -1 }, lcSrName("verbosity")),
    lh('p', { className: "lc-desc" }, "What Looscid itself says and plays. Your screen reader's own verbosity is set in VoiceOver, TalkBack or NVDA."),
    lh(LcSetRow, { def: LC_SET_BY.verbosity }),
    lh(LcResetBtn, { sec: "verbosity", label: "Verbosity" }));
}
// Build 150 (#56, 2three1y 5:15 AM Oct 11): Pitch cues live on the Speech tab now. Moved only: the same switch,
// the same "Pitch cue for" checkboxes and Preview, the same settings and storage (still reset with Verbosity's defaults).
function LcPitchCuesPanel() {
  return lh(React.Fragment, null,
    lh('section', { className: "lc-grp", "aria-labelledby": "lc-pc-h" },
      lh('h3', { id: "lc-pc-h", className: "lc-grp-h" }, "Pitch cues"),
      lh(LcSetRow, { def: LC_SET_BY.pitchCues }),
      lh('p', { className: "lc-desc", id: "lc-pc-what" }, "Each kind of thing gets its own short tone: links, buttons, headings, text fields, open and close, switches, list position, success and error. Never on feed switching, never while you type."),
      lh('fieldset', { className: "lc-fs", id: "lc-pc-types" },
        lh('legend', { className: "lc-fs-l" }, "Pitch cue for"),
        lh('div', { className: "lc-radios lc-radios-col" }, LC_SET.filter(function (d) { return d.pc; }).map(function (d) { return lh(LcSetRow, { key: d.k, def: d }); }))),
      lh('button', { type: "button", className: "btn bgb lc-btn", id: "lc-pc-preview", onClick: function () { lcPitchPreview(); } }, "Preview every pitch cue")));
}
/* Round 7.37 (#176, Carter Oct 26 2026: drill-in pages like iOS): Sense's General, Speech, Verbosity and Braille were tabs;
   now each is a row that opens its own page (Back comes back to its row). Your own section names still name the rows and
   pages. Search and Commandbar still open a section straight away through looscid_sr_tab. Same settings and storage. */
function SrTabs({ onBack }) {
  useA11yNow();
  const valid = function (t) { return LC_SR_TABS.some(function (x) { return x[0] === t; }) ? t : ""; };
  const [cur, setCur0] = useState(function () { let t = ""; try { t = sessionStorage.getItem("looscid_sr_tab") || ""; } catch (e) {} return valid(t); });
  const focusTo = useRef(null);
  const setCur = function (id, back) { focusTo.current = back ? "srtab-" + back : (id ? "h1" : null); setCur0(id); try { if (id) sessionStorage.setItem("looscid_sr_tab", id); else sessionStorage.removeItem("looscid_sr_tab"); } catch (e) {} };
  useEffect(function () { const f = function (e) { focusTo.current = null; setCur0(valid(e.detail)); }; window.addEventListener("looscid:srtab", f); return function () { window.removeEventListener("looscid:srtab", f); }; }, []);
  useEffect(function () { const t = focusTo.current; focusTo.current = null; if (!t) return;
    setTimeout(function () { const el = t === "h1" ? document.querySelector("#main-content h1") : document.getElementById(t); if (el) el.focus(); }, 40); }, [cur]);
  if (cur) {
    const sec = LC_SR_TABS.find(function (t) { return t[0] === cur; })[1];
    return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
      lh(BackHeader, { title: lcSrName(cur), hid: "srtab-h", onBack: function () { setCur("", cur); } }),
      lh('div', { id: "srpanel-" + cur, className: "lc-stpanel lc-drill" },
        cur === "verbosity" ? lh(LcVerbosityPanel, null) : lh(LcSection, { sec: sec, bare: true, labelledBy: "srtab-h",
          before: sec === "sr_braille" ? lh(React.Fragment, null, lh(BrailleStyle, null), lh('p', { className: "lc-desc" }, "Your display\u2019s own settings, like contracted braille, cells and cursor, are set in VoiceOver, TalkBack or NVDA on your device.")) : sec === "sr_general" ? lh(LcHeadingCharLink, null) : null,
          after: lh(React.Fragment, null,
            sec === "sr_speech" ? lh(LcSpeechTest, null) : null,
            sec === "sr_speech" ? lh(LcPitchCuesPanel, null) : null,
            sec === "sr_general" ? lh(LcSrRename, null) : null) })));
  }
  return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: "Sense", onBack: onBack }),
    lh('ul', { className: "mlist lc-catlist lc-ios-list", role: "list", id: "lc-srtabs" }, LC_SR_TABS.map(function (t) {
      return lh('li', { key: t[0], className: "mli" },
        lh('button', { type: "button", id: "srtab-" + t[0], className: "mitem lc-cat lc-ios-row", onClick: function () { setCur(t[0]); } },
          lh('span', { className: "mitem-lbl" }, lcSrName(t[0])), lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true" })));
    })),
    lh('p', { className: "lc-ios-foot" }, "How Looscid works with VoiceOver, TalkBack or NVDA, what it reads aloud, how much it says, and how things show on your braille display. Rename these in " + lcSrName("general") + "."),
    lh(LcResetLast, { scope: "g:sr_general,sr_speech,verbosity,sr_braille" }));
}
function LcSpeechTest() {
  return lh('div', { className: "lc-row" },
    lh('button', { type: "button", className: "btn bgb lc-big", "aria-disabled": LcSpeech.ok ? undefined : "true", onClick: function () { if (!LcSpeech.ok) { announce("Read aloud isn't available in this browser."); return; } LcSpeech.speak([{ text: "This is how Looscid reads Dreams aloud." }, { text: "And this is a reply, read at a lower pitch.", secondary: true }]); } }, LcSpeech.ok ? "Test the read-aloud voice" : "Test the read-aloud voice, not available in this browser"),
    lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { LcSpeech.stop(); } }, "Stop reading aloud"));
}
// Rename the three sections (text field + Save, Reset to default), saved on this device.
function LcSrRename() {
  const [vals, setVals] = useState(function () { return { general: lcSrName("general"), speech: lcSrName("speech"), verbosity: lcSrName("verbosity"), braille: lcSrName("braille") }; });
  const [msg, setMsg] = useState("");
  const save = function (id) { const v = String(vals[id] || "").trim().slice(0, 30); const n = Object.assign({}, Looscid.A11Y_NOW.srNames || {}); n[id] = v || LC_SR_NAMES_DEF[id]; lcSet({ srNames: n }); const m = "Renamed " + LC_SR_NAMES_DEF[id] + " to " + n[id] + "."; setMsg(m); announce(m); };
  const reset = function () { lcSet({ srNames: Object.assign({}, LC_SR_NAMES_DEF) }); setVals(Object.assign({}, LC_SR_NAMES_DEF)); setMsg("Section names are back to General, Speech, Verbosity and Braille."); announce("Section names are back to General, Speech, Verbosity and Braille."); };
  return lh('section', { className: "lc-rename", "aria-labelledby": "lc-rename-h" },
    lh('h3', { id: "lc-rename-h", className: "lc-sub-h" }, "Rename sections"),
    lh('p', { className: "lc-desc" }, "Give General, Speech, Verbosity and Braille your own names. The rows, pages and Commandbar use them."),
    LC_SR_TABS.map(function (t) {
      const id = "lc-rn-" + t[0];
      return lh('div', { key: t[0], className: "lc-row" },
        lh('label', { htmlFor: id, className: "lc-fs-l", style: { display: "block" } }, "Name for " + LC_SR_NAMES_DEF[t[0]]),
        lh('div', { className: "lc-inrow" },
          lh('input', { id: id, type: "text", className: "lc-text", maxLength: lcMax("sectionName"), value: vals[t[0]], onChange: function (e) { const v = e.target.value; setVals(function (o) { const x = Object.assign({}, o); x[t[0]] = v; return x; }); }, onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); save(t[0]); } } }),
          lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { save(t[0]); }, "aria-label": "Save name for " + LC_SR_NAMES_DEF[t[0]] }, "Save")));
    }),
    lh('button', { type: "button", className: "btn bgb lc-big", onClick: reset }, "Reset names to default"),
    msg ? lh('p', { className: "lc-desc" }, msg) : null);
}
function AudioSettings({ navigate, page }) {
  useA11yNow();
  const cat = LC_AUDIO_CATS.find(function (c) { return c.page === page; });
  if (!cat) return lh(LcCatMenu, { id: "lc-audio-cats", title: "Earcons", navigate: navigate, cats: LC_AUDIO_CATS,
    intro: "Looscid's sounds live here. Pitch cues are in Accessibility, Sense, Speech. Sounds are short and battery-friendly: the audio engine sleeps while Looscid is in the background.",
    after: lh('div', { className: "lc-grp" },
      lh('button', { type: "button", className: "btn bgb lc-big", onClick: function () { Earcon.play("run", { test: true }); } }, "Play a test sound"),
      // Build 146: Test earcons plays a short sequence and says whether the sound engine started.
      lh('button', { type: "button", id: "lc-test-earcons", className: "btn bgb lc-big", onClick: function () {
        Earcon.selfTest(); announce("Earcons playing.", "essential");
        setTimeout(function () { const st = Earcon.state(); if (st !== "running") announce("Earcons couldn't start, the sound engine is " + st + ". Check the volume, and Earcons when your phone is on silent, then try Test earcons again.", "essential"); }, 1500);
      } }, "Test earcons"),
      // Nov 9 2026 (Carter approved item 11, and "we could put the same item in two places"): Visual cue instead of sounds
      // lives in Accessibility, Hearing, and it's right here too. Same setting, so it changes in both places.
      lh('h2', { className: "lc-grp-h", id: "lca-h-cue" }, "Hearing"),
      lh(A11ySwitch, { id: "lca-visualCue", label: "Visual cue instead of sounds", on: !!Looscid.A11Y_NOW.visualCue, onToggle: function () { const v = !Looscid.A11Y_NOW.visualCue; lcSet({ visualCue: v }); announce("Visual cue instead of sounds " + (v ? "on" : "off") + "."); },
        desc: "Swaps sounds for a soft glow around the edge of the screen. It's the same switch as in Accessibility, Hearing." }),
      lh('p', { className: "lc-ios-foot", id: "lca-foot-links" },
        lh('a', { className: "lc-link", id: "lca-link-hearing", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_a11y_hearing") : "#"), onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_a11y_hearing"); } }, "Turn on captions for sounds"),
        ". ",
        lh('a', { className: "lc-link", id: "lca-link-quiet", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_notifications") : "#"), onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); Looscid.LC_SETTINGS_BACK = "settings_audio"; navigate("settings_notifications"); setTimeout(function () { const h = document.getElementById("lcs-h-quiet"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }, 450); } }, "Set quiet hours"),
        "."),
      lh(LcResetBtn, { sec: "audio" })) });
  // Nov 9 2026: the Alert sound moved to its own Alerts page here (and Alerts' Alert sounds section), with each alert's sound.
  const evDefs = LC_SET.filter(function (d) { return d.s === "audio" && d.ev && d.k !== "ev_alert"; });
  let body;
  if (cat.id === "volume") body = lh(LcSection, { sec: "audio", title: "Earcons", only: cat.keys, noReset: true,
      intro: "Command earcons: every Commandbar command plays its own short sound, and commands in the same area sound related. A command that fails plays the error sound. Keyboard earcons: a click for each key you type in a text field, with their own sounds for Space, Delete and Enter. Both are on by default, follow the Earcons switch and the master volume, and still play in Calm mode.",
      after: lh('div', { className: "lc-packprev" },
        lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { Earcon.key({ test: true }); } }, "Preview a keyboard click"),
        lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { Earcon.key({ test: true, kind: "space" }); } }, "Preview the Space key"),
        lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { Earcon.key({ test: true, kind: "delete" }); } }, "Preview the Delete key"),
        lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { Earcon.key({ test: true, kind: "enter" }); } }, "Preview the Enter key"),
        lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { Earcon.cmd("help", "Commandbar", { test: true }); } }, "Preview a command earcon")) });
  else if (cat.id === "pack") body = lh(LcSection, { sec: "audio", title: "Soundpacks", only: cat.keys, noReset: true,
      intro: "Choose a Soundpack and every earcon switches to it right away, all over Looscid, and stays after a restart. Moving to a choice plays a short preview of it. Looscid has its own loud, classic beeps and boops. Looscid OS classic is the original NexOS sound set, with the Good Morning chime when something opens and Good Night on Back. Insomnia is Insomnia's own clicks, chimes and dings. Hyper Synth is bright synth arps and stabs. Soft Blips is soft, round blips and airy swooshes, based on FastSMRW by masonasons (no code or audio copied). Soundvault plays sounds from the Soundvault catalog, loaded from there when they play, and anything it doesn't have plays Looscid's own.",
      after: lh(React.Fragment, null,
        lh('div', { className: "lc-packprev" }, ["looscid", "nexos", "insomnia", "synth", "fastsm", "soundvault"].map(function (p) {
          const lab = { looscid: "Looscid", nexos: "Looscid OS classic", insomnia: "Insomnia", synth: "Hyper Synth", fastsm: "Soft Blips", soundvault: "Soundvault" }[p];
          return lh('button', { key: p, type: "button", className: "btn bgb lc-btn", onClick: function () { Earcon.play("send", { test: true, pack: p }); }, "aria-label": "Preview the " + lab + " pack" }, "Preview " + lab);
        })),
        lh('button', { type: "button", className: "btn bgb lc-btn", onClick: function () { Earcon.play("boot", { test: true }); } }, "Preview boot chime"),
        lh(LcPackImport, null),
        // Round 6.6: Soundvault (a project in More) lists sound packs. Opt-in: nothing changes until you import and choose a pack.
        lh('h3', { className: "lc-sub-h" }, "Find more sounds"),
        lh('p', { className: "lc-desc" }, "Soundvault, one of my projects, lists Soundpacks and audio made for screen reader users. Download a pack there, then import its sounds above as your own pack. Looscid's earcons and pitch cues stay the same unless you choose that pack."),
        lh('button', { type: "button", id: "lc-open-soundvault", className: "btn bgb lc-btn", onClick: function () { const p = Looscid.lcFindProject && Looscid.lcFindProject("soundvault"); if (p) Looscid.lcOpenProject(p, navigate); } }, "Open Soundvault")) });
  else if (cat.id === "events") body = lh('section', { className: "lc-grp", "aria-labelledby": "lca-ev-h" },
      lh('h2', { id: "lca-ev-h", className: "lc-grp-h" }, "Earcons for each event"),
      lh('p', { className: "lc-desc" }, "Turn each sound on or off, and preview it in the Soundpack you're using."),
      evDefs.map(function (d) {
        return lh('div', { key: d.k, className: "lc-evrow" }, lh(LcSetRow, { def: d }),
          lh('button', { type: "button", className: "btn bgb lc-btn lc-prev", onClick: function () { Earcon.play(d.ev, { test: true }); }, "aria-label": "Preview " + lcLowerFirst(d.l) }, "Preview"));
      }),
      // Build 152: each Inbox type's own earcon. Nov 9 2026: they live on Earcons, Alerts now, with the Alert sound.
      lh('p', { className: "lc-desc" }, "The alert sound and each kind of alert's sound are in ",
        lh('a', { className: "lc-link", id: "lca-ev-alerts", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_audio_alerts") : "#"), onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_audio_alerts"); } }, "Alert sounds"), "."),
      lh('h3', { className: "lc-sub-h" }, "Other sounds"),
      lh('ul', { className: "lc-plain", role: "list" }, [["focus", "Focus move sound"], ["open", "Open sound"], ["close", "Close sound"]].map(function (x) {
        return lh('li', { key: x[0] }, lh('button', { type: "button", className: "btn bgb lc-btn lc-prev", onClick: function () { Earcon.play(x[0], { test: true }); } }, "Preview " + lcLowerFirst(x[1])));
      })));
  else if (cat.id === "alerts") body = lh('section', { className: "lc-grp", "aria-labelledby": "lca-al-h" },
      lh('h2', { id: "lca-al-h", className: "lc-grp-h", tabIndex: -1 }, "Alert sounds"),
      lh(LcAlertSounds, { navigate: navigate, where: "earcons" }),
      // The Inbox earcons that aren't a kind of alert (messages), to preview.
      lh('h3', { className: "lc-sub-h", id: "lca-inbox-h" }, "Inbox earcons"),
      lh('ul', { className: "lc-plain", role: "list", "aria-labelledby": "lca-inbox-h" }, [["inboxMessage", "message earcon"], ["inboxReply", "reply earcon"], ["inboxMention", "mention earcon"], ["inboxLike", "like earcon"], ["inboxRedream", "Redream earcon"], ["inboxQuote", "quote earcon"], ["inboxFollow", "new Dreamor earcon"]].map(function (x) {
        return lh('li', { key: x[0] }, lh('button', { type: "button", id: "lc-prev-" + x[0], className: "btn bgb lc-btn lc-prev", onClick: function () { Earcon.play(x[0], { test: true }); } }, "Preview " + x[1]));
      })));
  else body = lh(LcSection, { sec: "audio", title: "Music and haptics", only: cat.keys, noReset: true });
  return lh(LcCatPage, { title: cat.l, navigate: navigate, reset: "g:snd_" + cat.id }, body);
}
// Import your own pack: a .zip or audio files, checked, mapped to events, previewed, stored in IndexedDB.
function LcPackImport() {
  const [pack, setPack] = useState(Looscid.LC_CUSTOM_PACK);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState([]);
  const [busy, setBusy] = useState(false);
  useEffect(function () { lcLoadCustomPack().then(function (p) { setPack(p); }); }, []);
  const say = function (m) { setMsg(m); announce(m); };
  const onFiles = async function (e) {
    const list = Array.prototype.slice.call(e.target.files || []); e.target.value = "";
    if (!list.length) return;
    setBusy(true); setBad([]);
    try {
      let entries = [];
      for (const f of list) {
        if (/\.zip$/i.test(f.name) || f.type === "application/zip") {
          if (f.size > 12 * 1024 * 1024) { entries.push({ name: f.name, size: f.size, bad: "the zip is bigger than 12 MB" }); continue; }
          entries = entries.concat(await lcUnzip(await f.arrayBuffer()));
        } else entries.push({ name: f.name, size: f.size, data: await f.arrayBuffer() });
      }
      const r = await lcCheckPackFiles(entries);
      setBad(r.bad);
      if (!r.ok.length) { say("No sounds were added. " + (r.bad.length ? r.bad.length + " file" + (r.bad.length === 1 ? " was" : "s were") + " left out." : "")); setBusy(false); return; }
      const prev = pack && pack.files ? pack.files.filter(function (x) { return !r.ok.find(function (y) { return y.name === x.name; }); }) : [];
      const files = prev.concat(r.ok).slice(0, LC_PACK_LIMITS.files);
      const map = Object.assign({}, lcAutoMap(files), (pack && pack.map) || {});
      Object.keys(map).forEach(function (k) { if (!files.find(function (f) { return f.name === map[k]; })) delete map[k]; });
      const np = { files: files, map: map, at: Date.now() };
      await lcPackPut(np); Looscid.LC_CUSTOM_PACK = np; setPack(np);
      say("Added " + r.ok.length + " sound" + (r.ok.length === 1 ? "" : "s") + ". " + Object.keys(map).length + " event" + (Object.keys(map).length === 1 ? " has" : "s have") + " a sound." + (r.bad.length ? " " + r.bad.length + " file" + (r.bad.length === 1 ? " was" : "s were") + " left out, listed below." : ""));
    } catch (er) { say("Couldn't import that: " + (er && er.message ? er.message : "unknown error") + "."); }
    setBusy(false);
  };
  const setMap = function (ev, name) { const np = Object.assign({}, pack, { map: Object.assign({}, pack.map) }); if (name) np.map[ev] = name; else delete np.map[ev]; lcPackPut(np).then(function () { Looscid.LC_CUSTOM_PACK = np; setPack(np); }); };
  const remove = async function () { try { await lcPackDel(); } catch (e) {} Looscid.LC_CUSTOM_PACK = null; setPack(null); if (Looscid.A11Y_NOW.soundPack === "custom") lcSet({ soundPack: "looscid" }); say("Your imported Soundpack was removed." + (Looscid.A11Y_NOW.soundPack === "looscid" ? " The Looscid pack is back on." : "")); };
  const n = pack && pack.files ? pack.files.length : 0;
  return lh('section', { className: "lc-import", "aria-labelledby": "lc-imp-h" },
    lh('h3', { id: "lc-imp-h", className: "lc-sub-h" }, "Import a Soundpack"),
    lh('p', { id: "lc-imp-d", className: "lc-desc" }, "Choose a .zip of sounds, or audio files. WAV, MP3, OGG, M4A, AAC, WebM or FLAC, up to 1 MB and 3 seconds each, 24 files and 8 MB in all. Files named like send, like, error or alert are matched to events for you. Saved only on this device."),
    lh('label', { htmlFor: "lc-imp-file", className: "btn bgb lc-big lc-filebtn" }, busy ? "Checking sounds\u2026" : "Choose a .zip or audio files"),
    lh('input', { id: "lc-imp-file", type: "file", className: "lc-file", multiple: true, accept: ".zip,application/zip,audio/*,.wav,.mp3,.ogg,.oga,.opus,.m4a,.aac,.webm,.flac", onChange: onFiles }),
    msg ? lh('p', { className: "lc-desc" }, msg) : null,
    bad.length ? lh('ul', { className: "lc-badlist", "aria-label": "Files left out" }, bad.map(function (b, i) { return lh('li', { key: i }, b); })) : null,
    n ? lh('div', { className: "lc-pack" },
      lh('h4', { className: "lc-sub-h" }, "Your pack: " + n + " sound" + (n === 1 ? "" : "s")),
      lh('ul', { className: "lc-maplist", "aria-label": "Earcons for each event" }, LC_EVENTS.map(function (ev) {
        const sid = "lc-map-" + ev[0], cur = (pack.map || {})[ev[0]] || "";
        return lh('li', { key: ev[0], className: "lc-maprow" },
          lh(LcMenu, { id: sid, label: ev[1], value: cur, items: [{ id: "", name: "Looscid's sound" }].concat(pack.files.map(function (f) { return { id: f.name, name: f.name }; })), onSelect: function (val) { setMap(ev[0], val); } }),
          lh('button', { type: "button", className: "btn bgb lc-btn", "aria-label": "Preview " + lcLowerFirst(ev[1]) + " from your pack", onClick: function () { Earcon.play(ev[0], { test: true, pack: "custom" }); } }, "Preview"));
      })),
      lh('button', { type: "button", className: "btn bp lc-big", "aria-disabled": Looscid.A11Y_NOW.soundPack === "custom" ? "true" : undefined, onClick: function () { if (Looscid.A11Y_NOW.soundPack === "custom") { announce("You're already using your pack."); return; } lcSet({ soundPack: "custom" }); announce("Soundpack: your imported pack."); } }, Looscid.A11Y_NOW.soundPack === "custom" ? "Using your pack" : "Use this pack"),
      lh('button', { type: "button", className: "btn bgb lc-big", onClick: remove }, "Remove your Soundpack")) : null);
}
function lcShortcutOk(keys) { const p = keys.split("+"); return p.length > 1 && /Control|Alt|Command/.test(keys) && !/^(Control|Command)\+K$/.test(keys) || /^F\d{1,2}$/.test(keys); }
/* Build 151 (#75, 2three1y Oct 11 5:16 PM "Yes"): Settings > Tab Bar, Spring's Tab Bar page as a layout idea only.
   One row per tab: a switch to show or hide it, then Move up and Move down buttons (plain buttons, so VoiceOver, a
   keyboard and a braille display all reach them; no drag needed). Tabs pinned on the feed are listed as custom tabs,
   off until switched on. More is always last. */
function LcTabBarList() {
  Looscid.useTabBarTick();
  const list = Looscid.lcTabBarAll();
  const sid = function (id) { return String(id).replace(/[^a-z0-9]+/gi, "-").toLowerCase(); };
  const keep = function (elId) { setTimeout(function () { const el = document.getElementById(elId); if (el) el.focus(); }, 0); };
  const move = function (t, d) {
    const n = Looscid.lcTabBarMove(t.id, d);
    if (!n) { announce(d < 0 ? t.l + " is already first." : t.l + " is already last before More."); return; }
    keep("tb-" + (d < 0 ? "up-" : "down-") + sid(t.id)); announce(t.l + ", moved to (" + n + " of " + list.length + ")."); // Round 7.37: the same words as Settings Order
  };
  return lh('section', { className: "lc-grp", "aria-labelledby": "tabs-bar-h", id: "tabs-bar" },
    lh('h2', { id: "tabs-bar-h", className: "lc-grp-h", tabIndex: -1 }, "Tab bar"),
    lh('p', { className: "lc-desc", style: { padding: "8px 16px", margin: 0 } }, "Choose which tabs show at the bottom, and their order. Profile is always last."),
    lh('ul', { className: "lc-tb-list", role: "list" }, list.map(function (t, i) {
      return lh('li', { key: t.id, className: "lc-tb-row" },
        lh(A11ySwitch, { id: "tb-sw-" + sid(t.id), label: t.l, on: t.on, onToggle: function () { announce(Looscid.lcTabBarToggle(t.id)); keep("tb-sw-" + sid(t.id)); } }),
        t.custom ? lh('p', { className: "lc-tb-sub" }, "Custom Tab") : null,
        lh('div', { className: "lc-tb-moves" },
          lh('button', { type: "button", id: "tb-up-" + sid(t.id), className: "btn bgb lc-btn", "aria-label": "Move " + t.l + " up", "aria-disabled": i === 0 ? "true" : undefined, onClick: function () { move(t, -1); } }, "Move up"),
          lh('button', { type: "button", id: "tb-down-" + sid(t.id), className: "btn bgb lc-btn", "aria-label": "Move " + t.l + " down", "aria-disabled": i === list.length - 1 ? "true" : undefined, onClick: function () { move(t, 1); } }, "Move down")));
    })),
    lh('p', { className: "lc-desc", style: { padding: "10px 16px", margin: 0 } }, "Profile is always last, and its More button has Settings."),
    list.some(function (t) { return t.custom; }) ? null : lh('p', { className: "lc-desc", style: { padding: "0 16px 12px", margin: 0 } }, "To add a custom tab, pin a Circle, a person, a hashtag or a thread on the Following feed. It shows up here."));
}
/* Build 152 prep (#98): Settings, Profile Tabs. The same plain pattern as the Tab Bar: one row per tab with Move up and
   Move down buttons (no drag, no rotor actions). Focus stays on the button you pressed; the new position is said once. */
function LcProfileTabsList() {
  Looscid.useProfileTabsTick();
  const list = Looscid.lcProfileTabsAll();
  const keep = function (elId) { setTimeout(function () { const el = document.getElementById(elId); if (el) el.focus(); }, 0); };
  const move = function (t, d) {
    const n = Looscid.lcProfileTabsMove(t.id, d);
    if (!n) { announce(d < 0 ? t.l + " is already first." : t.l + " is already last."); return; }
    keep("ptab-" + (d < 0 ? "up-" : "down-") + t.id); announce(t.l + ", moved to (" + n + " of " + list.length + ")."); // Round 7.37: the same words as Settings Order
  };
  return lh('section', { className: "lc-grp", "aria-labelledby": "tabs-profile-h", id: "tabs-profile" },
    lh('h2', { id: "tabs-profile-h", className: "lc-grp-h", tabIndex: -1 }, "Profile tabs"),
    lh('p', { className: "lc-desc", style: { padding: "8px 16px", margin: 0 } }, "The order of the tabs on profiles, yours and everyone's. Saved on this device and in your settings backup."),
    lh('ul', { className: "lc-tb-list", role: "list" }, list.map(function (t, i) {
      return lh('li', { key: t.id, className: "lc-tb-row" },
        lh('p', { className: "lc-ptab-name", id: "ptab-name-" + t.id }, t.l),
        t.sub ? lh('p', { className: "lc-tb-sub" }, t.sub) : null,
        lh('div', { className: "lc-tb-moves" },
          lh('button', { type: "button", id: "ptab-up-" + t.id, className: "btn bgb lc-btn", "aria-label": "Move " + t.l + " up", "aria-disabled": i === 0 ? "true" : undefined, onClick: function () { move(t, -1); } }, "Move up"),
          lh('button', { type: "button", id: "ptab-down-" + t.id, className: "btn bgb lc-btn", "aria-label": "Move " + t.l + " down", "aria-disabled": i === list.length - 1 ? "true" : undefined, onClick: function () { move(t, 1); } }, "Move down")));
    })),
    lh('div', { style: { padding: "12px 16px" } },
      lh('button', { type: "button", id: "ptab-reset", className: "btn bgb lc-btn", onClick: function () { Looscid.lcProfileTabsReset(); announce("Profile tabs are back in the usual order: " + Looscid.lcProfileTabsAll().map(function (t) { return t.l; }).join(", ") + "."); keep("ptab-reset"); } }, "Back to the usual order")));
}
/* Nov 9 2026 (Carter approved item 14): one Tabs screen in Customization. The tab bar and the tabs on profiles were 2 screens
   with the same Move up and Move down rows; now they're 2 sections on one page. Same saved order, same ids. The old
   addresses (/Settings/Tab-Bar, /Settings/Profile-Tabs) and anything that opened them land here, on their section. */
function TabsSettings({ navigate }) {
  const back = function () { const b = Looscid.LC_SETTINGS_BACK; Looscid.LC_SETTINGS_BACK = null; navigate(b || "settings"); }; // #151: Back to your profile when opened from its More
  return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: "Tabs", onBack: back }),
    lh(LcTabBarList, null),
    lh(LcProfileTabsList, null));
}
function TabBarSettings({ navigate }) { return lh(LcGoRem, { navigate: navigate, to: "settings_tabs", focus: "tabs-bar-h" }); }
function ProfileTabsSettings({ navigate }) { return lh(LcGoRem, { navigate: navigate, to: "settings_tabs", focus: "tabs-profile-h" }); }
Looscid.TabsSettings = TabsSettings;
/* Round 7.37 (#176, Carter Oct 26 2026: "full Apple Mode"): Settings, General, like iOS General. About, Updates, Keyboard,
   Backup, Labs and Commandbar each open their own page (Back comes back to the row), and Reset opens the same Reset dialog
   as before. Keyboard shortcuts, Settings backup, Looscid Labs and Reset were rows at the top of Settings; Commandbar was in
   Accessibility (Carter, Oct 26 1:47 AM: "Commandbar settings go in General"). Same pages, ids and keys. */
const LC_GEN_ROWS = [
  { id: "about", l: "About", grp: "info", page: "settings_about" }, { id: "updates", l: "Updates", grp: "info", page: "settings_updates" },
  { id: "keyboard", l: "Keyboard", grp: "use", page: "settings_keyboard" }, { id: "commandbar", l: "Commandbar", grp: "use", page: "settings_a11y_terminal" },
  { id: "backup", l: "Your data", grp: "data", page: "settings_backup" }, { id: "labs", l: "Labs", grp: "data", page: "settings_labs" },
  { id: "reset", l: "Reset", grp: "reset", reset: "all" },
];
Looscid.LC_GEN_ROWS = LC_GEN_ROWS;
function lcIosRows(idp, rows, foots, onPick) {
  const groups = [];
  rows.forEach(function (r) { let g = groups.find(function (x) { return x.k === r.grp; }); if (!g) { g = { k: r.grp, rows: [] }; groups.push(g); } g.rows.push(r); });
  return groups.map(function (g) {
    return lh(React.Fragment, { key: g.k },
      lh('ul', { className: "mlist lc-catlist lc-ios-list", role: "list", id: idp + "-g-" + g.k }, g.rows.map(function (r) {
        return lh('li', { key: r.id, className: "mli" }, lh('button', { type: "button", id: idp + "-" + r.id, className: "mitem lc-cat lc-ios-row", onClick: function () { onPick(r); } },
          lh('span', { className: "mitem-lbl" }, r.l), lh(Ic.Chv, { style: { width: 13, height: 13, color: "var(--tx3)", flexShrink: 0 }, "aria-hidden": "true" })));
      })),
      foots[g.k] ? lh('p', { className: "lc-ios-foot", id: idp + "-f-" + g.k }, foots[g.k]) : null);
  });
}
function GeneralSettings({ navigate }) {
  return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: "General", onBack: function () { navigate("settings"); } }),
    lcIosRows("set-gen", LC_GEN_ROWS, {
      info: "Your version of Looscid and its history, and checking for a newer one.",
      use: "Built-in keys and your own shortcuts, and how Commandbar shows and reads its output.",
      data: "Download or back up your data, Dreams and settings, and early features we're still building.",
      reset: "Reset the whole app, or just some settings. You choose what goes back to how it was before anything changes.",
    }, function (r) { if (r.reset) { lcOpenReset(r.reset); return; } if (r.id === "backup") Looscid.LC_BK_FROM = "general"; navigate(r.page); }));
}
// Round 7.37 (#176): General, Updates: Check for updates and the automatic check. Nov 9 2026: this is their one home; About
// links here.
function UpdatesSettings({ navigate }) {
  const [, tick] = useState(0);
  const auto = lcUpdateAuto();
  const rel = lcReleasedText(Looscid.lcReleased ? Looscid.lcReleased() : LOOSCID_RELEASED);
  return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: "Updates", onBack: function () { navigate("settings"); } }),
    lh('div', { className: "lc-ios-card", id: "upd-card" },
      lh('p', { className: "lc-ios-big", id: "upd-version" }, lcCodenameLabel()),
      rel ? lh('p', { className: "lid-help" }, "Released " + rel) : null,
      lh('button', { type: "button", id: "upd-check", className: "btn bgb lc-big", style: { width: "100%", marginTop: 8 }, onClick: function () { lcCheckUpdate(true); } }, "Check for updates")),
    lh('div', { className: "lc-ios-card" },
      lh(A11ySwitch, { id: "upd-auto", label: "Automatically check for updates", on: auto, onToggle: function () { lcUpdateAutoSet(!auto); tick(function (x) { return x + 1; }); announce("Automatically check for updates: " + (!auto ? "on" : "off") + "."); } })),
    lh('p', { className: "lc-ios-foot" }, "Looscid checks for a newer version when it opens and asks before it updates. ",
      lh('a', { className: "lc-link", id: "upd-about-link", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_about") : "#"), onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_about"); } }, "See what changed in each version"), "."));
}
/* Round 7.37 (#176, Carter Oct 26 1:38 AM): Customization, Settings Order. Default keeps the iOS groups; Alphabetical sorts
   the rows A to Z; Custom is your own order, starting from the current one, with Move up and Move down on each row (no
   dragging). LooscidID always stays first, and Help Center and Logout (Round 7.38) always stay last. Saved on this device and in Settings backup
   (looscid_settings_order_mode, looscid_settings_order). */
function SettingsOrderSettings({ navigate }) {
  Looscid.useSetOrderTick();
  const items = (Looscid.lcMoreSections({ onClose: function () {}, navigate: navigate, goRoot: function () {}, unreadNotifs: 0, unreadMsgs: 0 }).find(function (s) { return s.id === "settings"; }) || { items: [] }).items;
  const mode = Looscid.lcSetOrderMode();
  const list = Looscid.lcSetOrdered(items, mode === "default" ? "default" : mode);
  const keep = function (elId) { setTimeout(function () { const el = document.getElementById(elId); if (el) el.focus(); }, 0); };
  const save = function (ids) { try { localStorage.setItem(Looscid.LC_SET_ORDER_KEY, JSON.stringify(ids)); } catch (e) {} Looscid.lcSetOrderTick(); };
  const setMode = function (m) {
    if (m === "custom" && mode !== "custom") save(Looscid.lcSetOrdered(items, mode).map(function (x) { return x.id; })); // Custom starts from the current order
    try { localStorage.setItem(Looscid.LC_SET_ORDER_MODE_KEY, m); } catch (e) {} Looscid.lcSetOrderTick();
    announce("Settings order: " + (m === "alpha" ? "Alphabetical" : m === "custom" ? "Custom" : "Default") + ".");
  };
  const move = function (it, d) {
    const ids = list.map(function (x) { return x.id; }), i = ids.indexOf(it.id), j = i + d;
    if (j < 0 || j >= ids.length) { announce(it.label + (d < 0 ? " is already first." : " is already last.")); keep("ord-" + (d < 0 ? "down-" : "up-") + it.id); return; }
    ids.splice(i, 1); ids.splice(j, 0, it.id); save(ids);
    announce(it.label + ", moved to (" + (j + 1) + " of " + ids.length + ").");
    keep("ord-" + (d < 0 ? "up-" : "down-") + it.id);
  };
  const opts = [["default", "Default", "Grouped by kind"], ["alpha", "Alphabetical", "A to Z"], ["custom", "Custom", "Your own order"]];
  return lh('div', { className: "pg lc-a11y lc-ios-page", "aria-live": "off" },
    lh(BackHeader, { title: "Settings Order", onBack: function () { navigate("settings"); } }),
    lh('fieldset', { className: "lc-fs lc-ios-card", id: "cz-order-mode" },
      lh('legend', { className: "lc-fs-l" }, "Order of Settings"),
      lh('div', { className: "lc-radios lc-radios-col" }, opts.map(function (o) {
        return lh('label', { key: o[0], className: "lc-radio" + (mode === o[0] ? " on" : "") },
          lh('input', { type: "radio", name: "cz-order-mode", value: o[0], checked: mode === o[0], onChange: function () { setMode(o[0]); } }),
          lh('span', { className: "lc-q-txt" }, lh('span', { className: "lc-q-l" }, o[1]), lh('span', { className: "lc-q-s" }, o[2])));
      }))),
    lh('p', { className: "lc-ios-foot" }, "LooscidID always stays first, and Help Center and Logout always stay last."),
    mode === "custom" ? lh(React.Fragment, null,
      lh('ul', { className: "lc-tb-list lc-ios-list", role: "list", id: "ord-list", "aria-label": "Your order" }, list.map(function (it, i) {
        return lh('li', { key: it.id, className: "lc-tb-row" },
          lh('p', { className: "lc-ptab-name", id: "ord-name-" + it.id }, it.label),
          lh('div', { className: "lc-tb-moves" },
            lh('button', { type: "button", id: "ord-up-" + it.id, className: "btn bgb lc-btn", "aria-label": "Move " + it.label + " up", "aria-disabled": i === 0 ? "true" : undefined, onClick: function () { move(it, -1); } }, "Move up"),
            lh('button', { type: "button", id: "ord-down-" + it.id, className: "btn bgb lc-btn", "aria-label": "Move " + it.label + " down", "aria-disabled": i === list.length - 1 ? "true" : undefined, onClick: function () { move(it, 1); } }, "Move down")));
      })),
      lh('div', { style: { padding: "12px 16px" } },
        lh('button', { type: "button", id: "ord-reset", className: "btn bgb lc-btn", onClick: function () { save(Looscid.lcSetMovable(items).map(function (x) { return x.id; })); announce("Settings order reset."); keep("ord-reset"); } }, "Reset to Default Order"))) : null);
}
Object.assign(Looscid, { GeneralSettings, UpdatesSettings, SettingsOrderSettings });
function KeyboardSettings({ navigate }) {
  useA11yNow();
  const list = Looscid.A11Y_NOW.shortcuts || [];
  const [keys, setKeys] = useState("");
  const [cmd, setCmd] = useState("");
  const [msg, setMsg] = useState("");
  const say = function (m) { setMsg(m); announce(m); };
  const add = function () {
    const c = cmd.trim(); if (!keys) return say("Press the keys for the shortcut in the Keys field first.");
    if (!lcShortcutOk(keys)) return say(keys + " can't be a shortcut. Use Control, Alt or Command with a key, or a function key. Control+K is Commandbar.");
    if (!c) return say("Type the command it runs, like open music or feed following.");
    if (list.find(function (s) { return s.keys === keys; })) return say(keys + " is already a shortcut. Remove it first.");
    lcSet({ shortcuts: list.concat([{ keys: keys, cmd: c }]).slice(0, 30) }); setKeys(""); setCmd(""); say("Added: " + keys + " runs " + c + ".");
  };
  return lh('div', { className: "pg lc-a11y", "aria-live": "off" },
    lh(BackHeader, { title: "Keyboard", onBack: function () { navigate("settings"); } }),
    lh('section', { className: "lc-grp", "aria-labelledby": "kb-b-h" },
      lh('h2', { id: "kb-b-h", className: "lc-grp-h" }, "Built-in shortcuts"),
      lh('ul', { className: "lc-keys lc-rows", role: "list", "aria-label": "Built-in shortcuts" }, LC_BUILTIN_KEYS.map(function (k) { return lh('li', { key: k[0] }, lh('span', { className: "lc-dt" }, k[0], lh('span', { className: "sr-only" }, ":")), " ", lh('span', { className: "lc-dd" }, k[1])); }))),
    lh('section', { className: "lc-grp", "aria-labelledby": "kb-c-h" },
      lh('h2', { id: "kb-c-h", className: "lc-grp-h" }, "Your shortcuts"),
      list.length ? lh('ul', { className: "lc-maplist", "aria-label": "Your shortcuts" }, list.map(function (s) {
        return lh('li', { key: s.keys, className: "lc-maprow" }, lh('span', null, s.keys + " runs " + s.cmd),
          lh('button', { type: "button", className: "btn bgb lc-btn", "aria-label": "Remove shortcut " + s.keys, onClick: function () { lcSet({ shortcuts: list.filter(function (x) { return x.keys !== s.keys; }) }); say("Removed " + s.keys + "."); } }, "Remove"));
      })) : lh('p', { className: "lc-desc" }, "None yet."),
      lh('h3', { className: "lc-sub-h" }, "Add a shortcut"),
      lh('div', { className: "lc-row" },
        lh('label', { htmlFor: "kb-keys", className: "lc-fs-l", style: { display: "block" } }, "Keys"),
        lh('p', { id: "kb-keys-d", className: "lc-desc" }, "Focus this field and press the keys, like Alt+M. Tab and Escape still move on."),
        lh('input', { id: "kb-keys", type: "text", readOnly: true, className: "lc-text", value: keys, placeholder: "Press keys",
          onKeyDown: function (e) { if (e.key === "Tab" || e.key === "Escape" || (e.key === "Enter" && !e.ctrlKey && !e.altKey && !e.metaKey)) return; const k = lcKeyName(e); if (!k) return; e.preventDefault(); e.stopPropagation(); setKeys(k); announce(k); } })),
      lh('div', { className: "lc-row" },
        lh('label', { htmlFor: "kb-cmd", className: "lc-fs-l", style: { display: "block" } }, "Command it runs"),
        lh('input', { id: "kb-cmd", type: "text", className: "lc-text", value: cmd, placeholder: "open music", autoComplete: "off", onChange: function (e) { setCmd(e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") { e.preventDefault(); add(); } } })),
      lh('button', { type: "button", className: "btn bp lc-big", onClick: add }, "Add shortcut"),
      msg ? lh('p', { className: "lc-desc" }, msg) : null,
      lh(LcResetBtn, { sec: "keyboard", label: "Your shortcuts" })),
    lh(LcResetLast, { scope: "keyboard" }));
}
function lcImportSettings(text) {
  let o; try { o = JSON.parse(text); } catch (e) { return { err: "That file isn't a Looscid settings file." }; }
  if (!o || o.app !== "Looscid" || o.kind !== "settings" || !o.settings || typeof o.settings !== "object") return { err: "That file isn't a Looscid settings file." };
  // Build 150: backups made before the rename use the old prefix; each key is read as its looscid_ name (a looscid_ value wins).
  const set = {}; Object.keys(o.settings).forEach(function (k) { const nk = Looscid.lcNewKey(k); if (typeof o.settings[k] === "string" && (nk === k || !(nk in o.settings))) set[nk] = o.settings[k]; });
  o = Object.assign({}, o, { settings: set });
  let n = 0; LC_EXPORT_KEYS.forEach(function (k) { if (typeof o.settings[k] === "string") { try {
    // Build 150: Circles you made join the ones on this device (nothing of yours is replaced). A backup without them changes none.
    if (k === Looscid.LC_CIRCLES_KEY) { if (Looscid.lcCirclesMerge(o.settings[k])) n++; return; }
    // Build 152 prep (#99, part 4b): Lists join yours the same way (a list you both have gets the backup's Dreamors too).
    if (k === Looscid.LC_LISTS_KEY) { if (Looscid.lcListsMerge(o.settings[k])) n++; return; }
    if (k === A11Y_KEY || k === LC_SETTINGS_KEY) JSON.parse(o.settings[k]); localStorage.setItem(k, o.settings[k]); n++; } catch (e) {} } });
  return { n: n };
}
/* Nov 8 2026 (Carter, 8:55 PM: "Like all ideas", the LooscidID cleanup): Download and back up, one screen for every way to
   save your stuff, each with one plain line: Export my data (the JSON file, js/more.js exportLocalData), Backup file (the
   locked .looscid file with your key, js/remsync.js LcBackupPanel: save and restore), Download my Dreams (Rem's signed
   copy, js/net.js exportMine) and Back up my settings (Export all settings, Import, and Reset, as before). Each button is
   the same one as before and works the same. It's a row in LooscidID (and General's Backup row and Privacy & Security's
   Backup file row, and Rem's Download my Dreams link open it too). Its main address is /More/Settings/LooscidID/Download-and-Back-Up; /Settings/Backup and
   /Settings/Privacy-and-Security/Backup-File open it. Back goes to where you came from: General, Privacy & Security, Rem or LooscidID. */
function BackupSettings({ navigate, onImported }) {
  const [msg, setMsg] = useState(""), [dl, setDl] = useState(""), [busy, setBusy] = useState(false), [confirmDel, setConfirmDel] = useState(false);
  const summary = localDataSummary();
  const [from] = useState(function () { const f = Looscid.LC_BK_FROM; Looscid.LC_BK_FROM = null; return f || "lid"; });
  const say = function (m) { setMsg(m); announce(m); };
  const onFile = function (e) {
    const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
    if (f.size > 512 * 1024) { setTimeout(function () { const hd = document.getElementById("bk-e-h"); if (hd) { hd.setAttribute("tabindex", "-1"); hd.focus(); } }, 150); return say("That file is too big to be a settings file."); }
    // Round 9 fixes (QA round 8): after the file picker, focus stayed on the hidden file input. It goes to this section's heading.
    const land = function () { setTimeout(function () { const hd = document.getElementById("bk-e-h"); if (hd) { if (!hd.hasAttribute("tabindex")) hd.setAttribute("tabindex", "-1"); hd.focus(); } }, 150); };
    f.text().then(function (t) { const r = lcImportSettings(t); land(); if (r.err) return say(r.err); if (onImported) onImported(); say("Settings imported: " + r.n + " groups of settings restored."); });
  };
  const back = function () {
    if (from === "general") { navigate("settings_general"); setTimeout(function () { const b = document.getElementById("set-gen-backup"); if (b) b.focus(); }, 120); return; }
    if (from === "rem") { navigate("settings_rem"); setTimeout(function () { const b = document.getElementById("rem-download"); if (b) b.focus(); }, 120); return; }
    if (from === "privsec") { navigate("settings_privacy"); setTimeout(function () { const b = document.getElementById("priv-sec-backup"); if (b) b.focus(); }, 120); return; }
    navigate("settings_account", { focus: "lid-row-backup" });
  };
  const N = Looscid.lcNet || {};
  return lh('div', { className: "pg lc-a11y", "aria-live": "off", id: "bk-page" },
    lh(Looscid.LcI27Header, { title: "Your data", onBack: back, backLabel: from === "general" ? "Back to General" : from === "privsec" ? "Back to Privacy & Security" : from === "rem" ? "Back to Rem" : "Back to LooscidID" }),
    lh('p', { className: "lc-desc", style: { padding: "0 16px" } }, "What's on this device, and every way to save it or delete it. None of these files have your passwords."),
    // Nov 9 2026 (Carter approved item 13): the Data page's parts are here now, so it's one screen: Your data.
    lh('section', { className: "lc-grp", "aria-labelledby": "bk-store-h" },
      lh('h2', { id: "bk-store-h", className: "lc-grp-h", tabIndex: -1 }, "What's stored on this device"),
      lh('ul', { className: "lid-dl lc-rows", role: "list" }, summary.map(function (r) { return lh('li', { key: r.k }, lh('span', { className: "lc-dt" }, r.k, lh('span', { className: "sr-only" }, ":")), " ", lh('span', { className: "lc-dd" }, r.v)); })),
      lh('p', { className: "lc-desc" }, "It stays on this device. Only public Dreams (Audience Everyone) also go to Rem. ",
        lh('a', { className: "lc-link", id: "bk-privacy-link", href: (Looscid.lcPathFor ? Looscid.lcPathFor("settings_privacy") : "#"), onClick: function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate("settings_privacy"); } }, "Choose who can see and reach me"), ".")),
    lh('section', { className: "lc-grp", "aria-labelledby": "bk-x-h" },
      lh('h2', { id: "bk-x-h", className: "lc-grp-h", tabIndex: -1 }, "Export my data"),
      lh('p', { className: "lc-desc" }, "A copy of your Dreams, replies, chats, likes, follows, profile and drafts as a JSON file, without your keys."),
      lh('button', { type: "button", id: "bk-export-data", className: "btn bgb lc-big", onClick: function () { exportLocalData(); say("Your data was downloaded as looscid-my-data.json."); } }, "Export my data")),
    lh('section', { className: "lc-grp", "aria-labelledby": "bk-f-h" },
      lh('h2', { id: "bk-f-h", className: "lc-grp-h", tabIndex: -1 }, "Backup file"),
      lh('p', { className: "lc-desc" }, "Everything, your key included, in one file locked with a passcode. Use it to bring it all back on any device."),
      Looscid.LcBackupPanel ? lh(Looscid.LcBackupPanel, { inDl: true, go: function (t) { navigate("settings_account", { tab: t }); } }) : lh('p', { className: "lc-desc" }, "The Backup file part didn't load. Reload Looscid and try again.")),
    lh('section', { className: "lc-grp", "aria-labelledby": "bk-d-h" },
      lh('h2', { id: "bk-d-h", className: "lc-grp-h", tabIndex: -1 }, "Download my Dreams"),
      lh('p', { className: "lc-desc" }, "Every Dream Rem has for your key, as the original signed file."),
      lh('button', { type: "button", id: "bk-dl-dreams", className: "btn bgb lc-big", disabled: busy || !N.exportMine, onClick: function () { setBusy(true);
        N.exportMine().then(function (r) { setBusy(false); setDl(r.say); announce(r.say); }, function () { setBusy(false); setDl("Something went wrong. Try again."); announce("Something went wrong. Try again."); }); } }, "Download my Dreams"),
      dl ? lh('p', { className: "lc-desc", role: "status" }, dl) : null),
    lh('section', { className: "lc-grp", "aria-labelledby": "bk-e-h" },
      lh('h2', { id: "bk-e-h", className: "lc-grp-h" }, "Back up my settings"),
      lh('p', { className: "lc-desc" }, "One JSON file with all your settings: accessibility, audio, Sense, permissions, muted words, shortcuts, theme, music and Cherry. Your Cherry chats and the Circles you made are in it too. No keys, passwords or Dreams are in it. Imported Soundpacks stay on this device."),
      lh('button', { type: "button", className: "btn bp lc-big", onClick: function () { lcDownloadSettings(); say("Exported looscid-settings.json."); } }, "Export all settings"),
      lh('label', { htmlFor: "bk-file", className: "btn bgb lc-big lc-filebtn" }, "Import settings from a file"),
      lh('input', { id: "bk-file", type: "file", className: "lc-file", accept: ".json,application/json", onChange: onFile })),
    // Nov 9 2026 (Carter approved item 5): the whole-app Reset was here AND in General. Its one home is General, Reset (the last
    // row there), so it's gone from here.
    lh('section', { className: "lc-grp", "aria-labelledby": "bk-del-h" },
      lh('h2', { id: "bk-del-h", className: "lc-grp-h", tabIndex: -1 }, "Delete my data"),
      lh('p', { className: "lc-desc", id: "lid-delete-help" }, "Erase your LooscidID, logins, keys, drafts and settings from this device. Looscid then starts fresh with a new LooscidID."),
      lh('button', { type: "button", id: "lid-delete-data", className: "btn bgb lc-big", onClick: function () { setConfirmDel(true); } }, "Delete local data")),
    msg ? lh('p', { className: "lc-desc lc-grp" }, msg) : null,
    confirmDel && lh(AlertDialog, { title: "Delete all Looscid data on this device?",
      message: "This erases your LooscidID, login methods, any Nostr key saved here, drafts and settings. It can't be undone. Export your data first if you want a copy.",
      confirmLabel: "Delete", onCancel: function () { setConfirmDel(false); setTimeout(function () { const b = document.getElementById("lid-delete-data"); if (b) b.focus(); }, 0); },
      onConfirm: function () { setConfirmDel(false); deleteLocalData(); location.reload(); } }));
}
})(window.Looscid = window.Looscid || {});

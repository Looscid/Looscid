/* Looscid, js/boot.js: the first file the page loads (Security pass 5/6, moved out of inline scripts so the
   Content-Security-Policy can refuse inline script). Loaded right after the <base> is set, before React.
   - The error screen for an uncaught error.
   - The web fonts stylesheet switches on once the page is ready (it was an inline onload="" before).
   - Frame guard: when another website shows Looscid in a frame, the app doesn't start (js/mount.js checks
     LOOSCID_FRAMED) and this shows one plain message with a link that opens Looscid on its own.
   - Telegram Mini Apps: Telegram opens Looscid inside its own frame. When the page is launched as a Telegram Mini App
     (Telegram.WebApp.initData is set, or the address hash has tgWebAppData / tgWebAppPlatform), the frame flag is cleared
     so the app starts normally. */
(function () {
  var tg = false;
  try {
    tg = !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) ||
      /(^|[#&?])tgWebAppData=|(^|[#&?])tgWebAppPlatform=/.test(location.hash + location.search);
  } catch (e) { tg = false; }
  if (tg && window.LOOSCID_FRAMED) {
    window.LOOSCID_FRAMED = false;
    document.documentElement.removeAttribute("data-lc-framed");
  }
})();

window.onerror = function(msg, src, line, col, err) {
  // Build 152 fix: inside another website's frame Looscid doesn't start, and a sandboxed frame makes its files throw
  // ("Script error"). The error screen stays out of the way so only the plain frame-guard message and its link show.
  if (window.LOOSCID_FRAMED) return false;
  var d = document.createElement('div');
  d.style = 'position:fixed;top:0;left:0;right:0;bottom:0;background:#1a0000;color:#ff6b6b;padding:24px;font-family:monospace;font-size:13px;z-index:999999;overflow:auto;word-break:break-word;white-space:pre-wrap;';
  // Security pass 6/6 (audit finding 9): the error text is written as text, never as HTML.
  var lb = document.createElement('b'); lb.textContent = 'Error:'; d.appendChild(lb);
  d.appendChild(document.createTextNode(' ' + msg + '\nSource: ' + src + '\nLine: ' + line + ', Col: ' + col + (err ? '\n\n' + err.stack : '')));
  document.body ? document.body.appendChild(d) : document.addEventListener('DOMContentLoaded', function(){ document.body.appendChild(d); });
  return false;
};
window.addEventListener('unhandledrejection', function(e) {
  window.onerror(String(e.reason), 'promise', 0, 0, e.reason instanceof Error ? e.reason : null);
});

document.addEventListener("DOMContentLoaded", function () {
  var f = document.getElementById("lc-fonts"); if (f) f.media = "all";
  /* Round 7.41 (Carter: side project vibe): the startup screen's fun loading line rotates (on screen only: it's aria-hidden,
     and screen readers hear "Starting Looscid…" once). It stops when the app replaces the startup screen, and with Reduce Motion. */
  var ld = document.getElementById("lc-boot-load"), lines = ["Dreaming\u2026", "Waking up the relays\u2026", "Fluffing the pillows\u2026", "Counting sheep\u2026", "Almost there, probably\u2026"], li = 0;
  var rm = false; try { rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  if (ld && !rm) { var iv = setInterval(function () { if (!document.body.contains(ld)) { clearInterval(iv); return; } li = (li + 1) % lines.length; ld.textContent = lines[li]; }, 1500); }
  /* Nov 7 2026 (Grok's stranger path: no "Starting… Dreaming…" limbo without status): if the startup screen is still up
     after 8 seconds, say so in plain words (a status line VoiceOver reads), and after 25 seconds offer a Reload button. */
  setTimeout(function () {
    if (!ld || !document.body.contains(ld)) return;
    var sub = ld.parentNode && ld.parentNode.parentNode; if (!sub) return;
    var st = document.createElement("p"); st.className = "lc-boot-status"; st.setAttribute("role", "status");
    st.textContent = "Still starting. Slow connection, probably. Hang on a few more seconds.";
    sub.appendChild(st);
    setTimeout(function () {
      if (!document.body.contains(ld)) return;
      st.textContent = "This is taking way too long. Reloading usually fixes it.";
      var b = document.createElement("button"); b.type = "button"; b.className = "btn bp"; b.textContent = "Reload Looscid";
      b.onclick = function () { location.reload(); }; sub.appendChild(b);
    }, 17000);
  }, 8000);
  if (!window.LOOSCID_FRAMED) return;
  var root = document.getElementById("root"); if (root) root.textContent = "";
  var box = document.createElement("main"); box.id = "lc-framed"; box.className = "lc-framed";
  var hd = document.createElement("h1"); hd.textContent = "Looscid opened inside another website";
  var tx = document.createElement("p"); tx.textContent = "To keep your account safe, Looscid only runs on its own page. Open it there to keep going.";
  var a = document.createElement("a"); a.href = location.href; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = "Open Looscid on its own";
  box.appendChild(hd); box.appendChild(tx); box.appendChild(a);
  (root || document.body).appendChild(box);
});

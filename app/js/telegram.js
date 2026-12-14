/* Looscid, js/telegram.js: optional Telegram Mini App support.
   Outside Telegram this file changes nothing: no DOM, theme, or back-button changes, and the normal web app runs as before.
   Inside Telegram (window.Telegram.WebApp present, or a tgWebAppData launch hash):
   - calls ready() and expand()
   - copies Telegram's theme colors into CSS variables (--tg-theme-*) and sets data-tg-color-scheme on <html>
   - wires the native BackButton to history back, shown only when there is history to go back to
   - exposes LooscidTelegram.haptic(style) for light taps; nothing calls it automatically yet
   Loaded by js/mount.js before the app renders. If it fails to load, the app still starts. */
(function () {
  var root = document.documentElement;
  var WA = null;

  function getWebApp() {
    try { return window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null; } catch (e) { return null; }
  }

  function looksLikeTelegramLaunch() {
    return /tgWebAppData=|tgWebAppPlatform=/.test(location.hash + location.search);
  }

  function applyTheme(wa) {
    var tp = wa.themeParams || {};
    Object.keys(tp).forEach(function (k) {
      root.style.setProperty('--tg-theme-' + k.replace(/_/g, '-'), tp[k]);
    });
    root.setAttribute('data-tg-color-scheme', wa.colorScheme || 'light');
  }

  function syncBackButton(wa) {
    if (!wa.BackButton) return;
    if (history.length > 1) wa.BackButton.show(); else wa.BackButton.hide();
  }

  function init(wa) {
    WA = wa;
    root.setAttribute('data-telegram', '');
    try { wa.ready(); } catch (e) {}
    try { wa.expand(); } catch (e) {}
    applyTheme(wa);
    try { wa.onEvent('themeChanged', function () { applyTheme(wa); }); } catch (e) {}
    if (wa.BackButton) {
      try { wa.BackButton.onClick(function () { history.back(); }); } catch (e) {}
      syncBackButton(wa);
      window.addEventListener('popstate', function () { syncBackButton(wa); });
    }
  }

  window.LooscidTelegram = {
    isTelegram: function () { return !!WA; },
    haptic: function (style) {
      try { if (WA && WA.HapticFeedback) WA.HapticFeedback.impactOccurred(style || 'light'); } catch (e) {}
    }
  };

  // Entry point. Resolves with a boolean so mount.js knows whether it is inside Telegram.
  window.LooscidTelegramReady = new Promise(function (resolve) {
    var wa = getWebApp();
    if (wa) { init(wa); resolve(true); return; }
    if (!looksLikeTelegramLaunch()) { resolve(false); return; }
    // Launched from Telegram but the SDK is not on the page yet: try to load it, then init or give up quietly.
    var s = document.createElement('script');
    s.src = 'https://telegram.org/js/telegram-web-app.js';
    s.onload = function () { var w = getWebApp(); if (w) { init(w); resolve(true); } else resolve(false); };
    s.onerror = function () { resolve(false); };
    document.head.appendChild(s);
  });
})();

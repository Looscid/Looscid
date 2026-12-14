/* Looscid, js/mount.js: core and every tab file are loaded, so start the app (Security pass 5/6: was an inline script).
   Not inside another website's frame (see js/boot.js). */
if (!window.LOOSCID_FRAMED) {
  /* Telegram Mini App support (js/telegram.js). Loaded as a same-origin file so the page's CSP (script-src 'self') allows it.
     The app renders right away and does not wait for it; outside Telegram that file does nothing. */
  (function () {
    var t = document.createElement('script');
    t.src = 'js/telegram.js';
    t.async = true;
    document.head.appendChild(t);
  })();
  ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(Looscid.ErrorBoundary, null, React.createElement(Looscid.App, null)));
}

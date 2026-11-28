(() => {
  if (!('serviceWorker' in navigator)) return;
  const script = document.currentScript;
  const workerUrl = new URL('../sw.js', script.src);
  navigator.serviceWorker.register(workerUrl).catch((error) => {
    console.error('Looscid service worker registration failed:', error);
  });
})();

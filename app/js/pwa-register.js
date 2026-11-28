(() => {
  if (!('serviceWorker' in navigator)) return;
  const script = document.currentScript;
  const workerUrl = new URL('../sw.js', script.src);
  const updateVersion = '7.54-pwa2';
  const appliedKey = 'looscid:update-applied';
  const installingKey = 'looscid:update-installing';

  function whenBody(callback) {
    if (document.body) callback();
    else document.addEventListener('DOMContentLoaded', callback, { once: true });
  }

  function showWhatsNew() {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'looscid-whats-new-title');
    const heading = document.createElement('h2');
    heading.id = 'looscid-whats-new-title';
    heading.textContent = "What's new in Looscid";
    const version = document.createElement('p');
    version.textContent = 'Version ' + updateVersion;
    const list = document.createElement('ul');
    [
      'The app shell is cached for offline recovery.',
      'Ready app updates can now be installed from an in-app notice.',
    ].forEach((text) => {
      const item = document.createElement('li');
      item.textContent = text;
      list.append(item);
    });
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Close';
    close.addEventListener('click', () => dialog.close());
    dialog.append(heading, version, list, close);
    document.body.append(dialog);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function showNotificationPermission() {
    whenBody(() => {
      const section = document.createElement('section');
      section.id = 'looscid-notification-permission';
      const safariTab = /Safari/.test(navigator.userAgent)
        && !/(Chrome|CriOS|FxiOS|EdgiOS|OPiOS)/.test(navigator.userAgent);
      const standalone = window.matchMedia
        && window.matchMedia('(display-mode: standalone)').matches;
      if (!standalone) {
        if (safariTab) {
          const guidance = document.createElement('p');
          guidance.textContent = 'Add Looscid to your Home Screen first to enable notifications.';
          section.append(guidance);
          document.body.append(section);
        }
        return;
      }
      const status = document.createElement('p');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Enable notifications';
      function updateStatus(permission) {
        if (permission === 'granted') {
          status.textContent = 'Notifications are allowed on this device.';
          button.remove();
        } else if (permission === 'denied') {
          status.textContent = 'Notifications are blocked in browser settings.';
          button.remove();
        } else {
          status.textContent = 'Enable notifications on this device.';
        }
      }
      if (!('Notification' in window) || typeof Notification.requestPermission !== 'function') {
        status.textContent = 'Notifications are not supported in this browser.';
        section.append(status);
        document.body.append(section);
        return;
      }
      updateStatus(Notification.permission);
      button.addEventListener('click', () => {
        button.disabled = true;
        Notification.requestPermission().then((permission) => {
          updateStatus(permission);
          if (permission === 'default') button.disabled = false;
        }).catch(() => {
          status.textContent = 'Could not request notification permission.';
          button.disabled = false;
        });
      });
      if (Notification.permission === 'default') section.append(status, button);
      else section.append(status);
      document.body.append(section);
    });
  }

  function showUpdateReady(registration) {
    if (!registration.waiting || !navigator.serviceWorker.controller) return;
    whenBody(() => {
      if (document.getElementById('looscid-update-ready')) return;
      const notice = document.createElement('section');
      notice.id = 'looscid-update-ready';
      notice.setAttribute('role', 'status');
      notice.setAttribute('aria-live', 'polite');
      const message = document.createElement('p');
      message.textContent = 'A Looscid update is ready to install.';
      const install = document.createElement('button');
      install.type = 'button';
      install.textContent = 'Install';
      install.addEventListener('click', () => {
        const waiting = registration.waiting;
        if (!waiting) return;
        sessionStorage.setItem(installingKey, updateVersion);
        waiting.postMessage('LOOSCID_SKIP_WAITING');
      });
      notice.append(message, install);
      document.body.prepend(notice);
    });
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (sessionStorage.getItem(installingKey) !== updateVersion) return;
    sessionStorage.removeItem(installingKey);
    localStorage.setItem(appliedKey, updateVersion);
    window.location.reload();
  });

  if (localStorage.getItem(appliedKey) === updateVersion) {
    localStorage.removeItem(appliedKey);
    whenBody(showWhatsNew);
  }

  navigator.serviceWorker.register(workerUrl).then((registration) => {
    showUpdateReady(registration);
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed') showUpdateReady(registration);
      });
    });
  }).catch((error) => {
    console.error('Looscid service worker registration failed:', error);
  });

  showNotificationPermission();
})();

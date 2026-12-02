(() => {
  const show = text => { const el = document.getElementById('offlineStatus'); if (el) el.textContent=text; };
  if (!('serviceWorker' in navigator) || !window.isSecureContext) { show('Offline installation requires HTTPS.'); return; }
  navigator.serviceWorker.register('./sw.js').then(async () => {
    await navigator.serviceWorker.ready;
    show('Offline files are ready.');
  }).catch(() => show('Offline download did not finish. Reopen the app while online.'));
})();

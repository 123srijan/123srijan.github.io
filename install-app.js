(() => {
  if (!('serviceWorker' in navigator)) return;
  const button = document.querySelector('#installApp');
  const status = document.querySelector('#installStatus');
  let installPrompt = null;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) { button.textContent = 'App installed'; button.disabled = true; }
  navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; });
  window.addEventListener('appinstalled', () => { installPrompt = null; button.textContent = 'App installed'; button.disabled = true; status.hidden = false; status.textContent = 'GameBox is installed on this device.'; });
  button.addEventListener('click', async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      status.hidden = false;
      status.textContent = choice.outcome === 'accepted' ? 'GameBox is being installed.' : 'You can install GameBox later from your browser menu.';
      installPrompt = null;
      return;
    }
    status.hidden = false;
    status.textContent = 'On Android, open your browser menu and choose Install app. On iPhone, choose Share, then Add to Home Screen.';
  });
})();

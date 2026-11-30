/* Optional click sound and native browser haptics for calculator keys. */
(() => {
  'use strict';
  const STORAGE_KEY = 'fx82_haptics_enabled';
  const toggle = document.getElementById('haptics-toggle');
  let audioContext = null;
  let lastFeedbackAt = 0;
  let hapticsEnabled = true;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) hapticsEnabled = saved === 'true';
  } catch (_) { /* Keep the default for private/restricted browsing. */ }

  function updateToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(hapticsEnabled));
    const vibrationAvailable = typeof navigator.vibrate === 'function';
    toggle.textContent = vibrationAvailable
      ? 'Vibration: ' + (hapticsEnabled ? 'On' : 'Off')
      : 'Vibration unavailable';
    toggle.title = vibrationAvailable
      ? 'Toggle short phone vibration on calculator key presses'
      : 'This browser does not expose the Web Vibration API; the preference is retained for supported devices';
  }

  if (toggle) {
    toggle.addEventListener('click', () => {
      hapticsEnabled = !hapticsEnabled;
      try { localStorage.setItem(STORAGE_KEY, String(hapticsEnabled)); } catch (_) {}
      if (!hapticsEnabled && typeof navigator.vibrate === 'function') navigator.vibrate(0);
      updateToggle();
    });
  }
  updateToggle();

  function playClick() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioContext) audioContext = new AudioCtx();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime;
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.012);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.014, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start(now);
      osc.stop(now + 0.02);
    } catch (_) { /* Audio may be blocked by browser/device settings. */ }
  }

  function vibrate() {
    if (!hapticsEnabled || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(28); } catch (_) { /* Unsupported or disabled by device. */ }
  }

  document.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('.calculator button');
    if (!button || button.disabled) return;
    const now = performance.now();
    if (now - lastFeedbackAt < 25) return;
    lastFeedbackAt = now;
    playClick();
    vibrate();
  }, { passive: true });
})();

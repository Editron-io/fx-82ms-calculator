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
      window.dispatchEvent(new CustomEvent('calculator:hapticschange'));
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
    // A firm, short pulse is more noticeable than the previous 28 ms tick
    // without becoming a long or distracting buzz. Hardware controls intensity.
    try { navigator.vibrate(60); } catch (_) { /* Unsupported or disabled by device. */ }
  }

  function emitFeedback() {
    const now = performance.now();
    if (now - lastFeedbackAt < 25) return;
    lastFeedbackAt = now;
    playClick();
    vibrate();
  }

  document.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('.calculator button');
    if (!button || button.disabled) return;
    emitFeedback();
  }, { passive: true });

  // FX-82MS routes physical keys directly through calculator.js rather than
  // through button clicks. Give those same accepted calculator keys feedback.
  const keyboardKeys = new Set([
    ...'0123456789.+-*/()^=!@#%sctl nrpm'.replace(/ /g, ''),
    'Enter', 'Backspace', 'Delete', 'Escape',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'
  ]);
  document.addEventListener('keydown', (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (!keyboardKeys.has(event.key)) return;
    // FX-991ES PLUS handles its own keys inside its iframe.
    if (document.querySelector('.calculator')?.classList.contains('is-fx991')) return;
    emitFeedback();
  }, true);
})();

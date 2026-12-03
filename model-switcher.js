(() => {
  'use strict';
  const shell = document.querySelector('.calculator');
  const frame = document.getElementById('fx991-frame');
  const switchButton = document.getElementById('switch-model-button');
  if (!shell || !frame) return;
  const STORAGE_KEY = 'scientific_calculator_selected_model_v1';
  let selected = 'fx82';
  let switchTimer = null;
  let switching = false;

  function applyModel(model, persist = true) {
    selected = model === 'fx991' ? 'fx991' : 'fx82';
    shell.classList.toggle('is-fx991', selected === 'fx991');
    if (switchButton) {
      switchButton.textContent = 'Switch Model';
      switchButton.setAttribute('aria-label', selected === 'fx82' ? 'Switch to FX-991ES PLUS' : 'Switch to FX-82MS');
    }
    if (persist) { try { localStorage.setItem(STORAGE_KEY, selected); } catch (_) {} }
    const subtitle = document.querySelector('.brand-copy small');
    if (subtitle) subtitle.textContent = selected === 'fx991'
      ? 'FX-991ES PLUS · Precision workspace' : 'FX-82MS · Precision workspace';
    if (selected === 'fx991') frame.contentWindow?.postMessage({ type: 'host-haptics', enabled: readHaptics() }, '*');
    window.dispatchEvent(new CustomEvent('calculator:modelchange', { detail: { model: selected } }));
  }

  function setModel(model, persist = true) {
    const next = model === 'fx991' ? 'fx991' : 'fx82';
    if (next === selected || switching) return;
    switching = true;
    if (switchTimer) clearTimeout(switchTimer);

    // Begin with the authentic FX-991ES PLUS lid fully closed over the shared viewport.
    shell.classList.remove('cover-opening');
    shell.classList.add('is-switching');

    // Keep the full cover visible for 1 second, then swap underneath it and
    // slide the same lid down off the calculator over 0.75 seconds.
    switchTimer = setTimeout(() => {
      applyModel(next, persist);
      // Force the closed state to be committed before starting the opening transition.
      void shell.offsetHeight;
      shell.classList.add('cover-opening');
      switchTimer = setTimeout(() => {
        shell.classList.remove('is-switching', 'cover-opening');
        switching = false;
      }, 800);
    }, 1000);
  }

  function readHaptics() {
    try {
      const value = localStorage.getItem('fx82_haptics_enabled');
      return value === null ? true : value === 'true';
    } catch (_) { return true; }
  }

  switchButton?.addEventListener('click', () => setModel(selected === 'fx82' ? 'fx991' : 'fx82'));
  window.addEventListener('calculator:selectmodel', (event) => setModel(event.detail?.model));
  window.addEventListener('calculator:hapticschange', () => {
    frame.contentWindow?.postMessage({ type: 'host-haptics', enabled: readHaptics() }, '*');
  });
  frame.addEventListener('load', () => {
    frame.contentWindow?.postMessage({ type: 'host-haptics', enabled: readHaptics() }, '*');
  });

  // Keep the existing physical-keyboard experience when FX-991ES PLUS is active.
  const KEY_MAP = {
    '0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9',
    '.':'DOT','+':'ADD','-':'SUB','*':'MUL','/':'DIV','(':'LPAR',')':'RPAR','^':'POW',
    Enter:'EQ','=':'EQ',Backspace:'DEL',Delete:'DEL',Escape:'AC',
    ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'LEFT',ArrowRight:'RIGHT',
    s:'SIN',c:'COS',t:'TAN',l:'LOG',n:'LN',r:'SQRT',m:'MODE',Shift:'SHIFT'
  };
  window.addEventListener('keydown', (event) => {
    if (selected !== 'fx991' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    const mapped = KEY_MAP[event.key];
    if (!mapped) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    frame.contentWindow?.postMessage({ type: 'host-keydown', key: mapped }, '*');
  }, true);

  // The second calculator reports completed scalar calculations to the same history panel.
  window.addEventListener('message', (event) => {
    if (event.source !== frame.contentWindow || !event.data) return;
    const data = event.data;
    if (data.type === 'fx991:calculation') {
      window.dispatchEvent(new CustomEvent('fx82:calculation', { detail: {
        expression: String(data.expression || '').trim(),
        result: String(data.result || '').trim(),
        resultKind: String(data.kind || 'unknown'),
        timestamp: Date.now(),
        model: 'FX-991ES PLUS',
        sequence: Array.isArray(data.sequence) ? data.sequence : null
      }}));
    }
    if (data.type === 'fx991:key') {
      window.dispatchEvent(new CustomEvent('calculator:externalkey', { detail: data }));
    }
  });

  let initial = 'fx82';
  try { initial = localStorage.getItem(STORAGE_KEY) || 'fx82'; } catch (_) {}
  applyModel(initial, false);
})();

/* Persistent calculation history. Keeps history UI separate from calculator logic. */
(() => {
  'use strict';
  const STORAGE_KEY = 'fx82ms_calculation_history_v1';
  const MAX_ITEMS = 40;
  const list = document.getElementById('history-list');
  const clearButton = document.getElementById('history-clear');
  if (!list || !clearButton) return;

  let entries = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) entries = saved.filter(item =>
      item && typeof item.expression === 'string' && typeof item.result === 'string'
    ).slice(0, MAX_ITEMS);
  } catch (_) { entries = []; }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); }
    catch (_) { /* History remains usable for this session if storage is blocked. */ }
  }

  function makeButton(label, className, action, title) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    if (title) button.title = title;
    button.addEventListener('click', action);
    return button;
  }

  function render() {
    list.replaceChildren();
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'Your calculations will appear here.';
      list.appendChild(empty);
      clearButton.disabled = true;
      return;
    }
    clearButton.disabled = false;
    entries.forEach((entry) => {
      const row = document.createElement('article');
      row.className = 'history-entry';
      const details = document.createElement('div');
      details.className = 'history-values';
      const expression = document.createElement('div');
      expression.className = 'history-expression';
      expression.textContent = entry.expression;
      if (entry.model) expression.title = entry.model;
      const result = document.createElement('div');
      result.className = 'history-result';
      result.textContent = '= ' + entry.result;
      const time = document.createElement('time');
      time.className = 'history-time';
      const safeTimestamp = Number.isFinite(Number(entry.timestamp)) ? Number(entry.timestamp) : Date.now();
      const date = new Date(safeTimestamp);
      time.dateTime = date.toISOString();
      time.textContent = date.toLocaleString([], {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
      details.append(expression, result, time);
      const actions = document.createElement('div');
      actions.className = 'history-actions';
      actions.append(
        makeButton('Use', 'history-action', () => {
          if (entry.model === 'FX-991ES PLUS' && Array.isArray(entry.sequence)) {
            window.dispatchEvent(new CustomEvent('calculator:selectmodel', { detail: { model: 'fx991' } }));
            const frame = document.getElementById('fx991-frame');
            frame?.contentWindow?.postMessage({ type: 'host-load-sequence', sequence: entry.sequence }, '*');
            return;
          }
          if (typeof inputElement === 'undefined' || typeof displayElement === 'undefined') return;
          inputElement.innerText = entry.expression;
          displayElement.innerText = entry.result;
          if (typeof justEvaluated !== 'undefined') justEvaluated = false;
          if (typeof isErrorState !== 'undefined') isErrorState = false;
          const calc = document.querySelector('.calculator');
          if (calc) calc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 'Load this expression into the calculator'),
        makeButton('Copy', 'history-action secondary', async () => {
          try {
            await navigator.clipboard.writeText(entry.result);
            const copyButton = actions.querySelector('.history-action.secondary');
            if (copyButton) {
              copyButton.textContent = 'Copied';
              setTimeout(() => { if (copyButton.isConnected) copyButton.textContent = 'Copy'; }, 1100);
            }
          } catch (_) {
            const copyButton = actions.querySelector('.history-action.secondary');
            if (copyButton) copyButton.textContent = 'Unavailable';
          }
        }, 'Copy result')
      );
      row.append(details, actions);
      list.appendChild(row);
    });
  }

  window.addEventListener('fx82:calculation', (event) => {
    const detail = event.detail || {};
    if (!detail.expression || !detail.result) return;
    entries.unshift({
      expression: String(detail.expression),
      result: String(detail.result),
      timestamp: Number(detail.timestamp) || Date.now(),
      model: detail.model ? String(detail.model) : 'FX-82MS',
      sequence: Array.isArray(detail.sequence) ? detail.sequence : null,
      resultKind: detail.resultKind ? String(detail.resultKind) : 'scalar'
    });
    entries = entries.slice(0, MAX_ITEMS);
    persist();
    render();
  });

  clearButton.addEventListener('click', () => {
    entries = [];
    persist();
    render();
  });
  render();
})();

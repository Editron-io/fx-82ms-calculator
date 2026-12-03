(() => {
  'use strict';
  const body = document.body;
  const intro = document.getElementById('introScreen');
  const selector = document.getElementById('selectorScreen');
  const enter = document.getElementById('enterButton');
  const returnButton = document.getElementById('models-return');

  function showSelector() {
    body.classList.add('intro-dismissed', 'launcher-locked', 'selector-open');
    selector.hidden = false;
  }
  function dismissIntro() {
    if (body.classList.contains('intro-dismissed')) return;
    showSelector();
  }
  function openModel(model) {
    window.dispatchEvent(new CustomEvent('calculator:selectmodel', { detail: { model } }));
    body.classList.remove('launcher-locked', 'selector-open');
    selector.hidden = true;
  }

  enter?.addEventListener('click', dismissIntro);
  window.addEventListener('wheel', dismissIntro, { once: true, passive: true });
  window.addEventListener('touchstart', dismissIntro, { once: true, passive: true });

  document.querySelectorAll('[data-launch-model]').forEach((button) => {
    button.addEventListener('click', () => openModel(button.dataset.launchModel));
  });
  returnButton?.addEventListener('click', showSelector);

  // Escape returns to model selection without reloading either calculator.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !body.classList.contains('launcher-locked')) {
      showSelector();
    }
  });
})();

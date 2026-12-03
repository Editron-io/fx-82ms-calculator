/*
 * Mobile fit controller for the shared calculator viewport.
 * The FX-82MS is scaled as one object. The FX-991ES PLUS uses the same
 * parent viewport; its iframe performs a second, internal fit so its
 * 364x757 reference canvas never gets clipped inside the iframe.
 */
(function () {
  const calculator = document.querySelector('.calculator');
  const workspace = document.querySelector('.workspace');
  if (!calculator || !workspace) return;

  const mobile = window.matchMedia('(max-width: 600px)');
  let raf = 0;

  function viewportSize() {
    const vv = window.visualViewport;
    return {
      width: Math.max(1, Math.round(vv ? vv.width : window.innerWidth)),
      height: Math.max(1, Math.round(vv ? vv.height : window.innerHeight))
    };
  }

  function fitCalculator() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (!mobile.matches) {
        calculator.style.removeProperty('transform');
        calculator.style.removeProperty('left');
        calculator.style.removeProperty('top');
        calculator.style.removeProperty('position');
        workspace.style.removeProperty('height');
        workspace.style.removeProperty('top');
        workspace.style.removeProperty('width');
        return;
      }

      const vp = viewportSize();
      const topReserve = 48; // compact Back to Models control
      const sideGutter = 8;
      workspace.style.position = 'fixed';
      workspace.style.left = '0';
      workspace.style.top = topReserve + 'px';
      workspace.style.width = '100vw';
      workspace.style.height = Math.max(1, vp.height - topReserve) + 'px';
      workspace.style.margin = '0';
      workspace.style.padding = '0';
      workspace.style.overflow = 'hidden';

      // Measure the untransformed shared FX-82MS viewport.
      calculator.style.position = 'absolute';
      calculator.style.left = '50%';
      calculator.style.top = '50%';
      calculator.style.transform = 'translate(-50%, -50%)';
      calculator.style.transformOrigin = 'center center';
      const width = calculator.offsetWidth;
      const height = calculator.offsetHeight;
      if (!width || !height) return;

      const availableWidth = Math.max(1, vp.width - sideGutter * 2);
      const availableHeight = Math.max(1, vp.height - topReserve - 8);
      const scale = Math.min(availableWidth / width, availableHeight / height);
      calculator.style.transform = `translate(-50%, -50%) scale(${scale})`;
    });
  }

  window.addEventListener('resize', fitCalculator, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(fitCalculator, 120), { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitCalculator, { passive: true });
  }
  if (mobile.addEventListener) mobile.addEventListener('change', fitCalculator);
  else mobile.addListener(fitCalculator);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCalculator);
  window.addEventListener('load', fitCalculator);
  fitCalculator();
})();

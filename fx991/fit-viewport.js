/*
 * Fit the FX-991ES PLUS reference canvas inside its iframe viewport.
 * The outer application scales the shared calculator shell; this script
 * independently prevents the 364x757 internal design canvas from clipping.
 */
(function () {
  const root = document.getElementById('scale-root');
  if (!root) return;

  function fitInternalCalculator() {
    const width = Math.max(1, document.documentElement.clientWidth || window.innerWidth);
    const height = Math.max(1, document.documentElement.clientHeight || window.innerHeight);
    const baseWidth = 364;
    const baseHeight = 757;
    const scale = Math.min(width / baseWidth, height / baseHeight);
    root.style.transform = `scale(${scale})`;
    root.style.transformOrigin = 'center center';
  }

  window.addEventListener('resize', fitInternalCalculator, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(fitInternalCalculator, 100), { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitInternalCalculator, { passive: true });
  }
  window.addEventListener('load', fitInternalCalculator);
  fitInternalCalculator();
})();

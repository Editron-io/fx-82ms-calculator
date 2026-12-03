const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const launcherCss = fs.readFileSync(path.join(root, 'launcher.css'), 'utf8');
const scaler = fs.readFileSync(path.join(root, 'mobile-calculator-scale.js'), 'utf8');
const fx991Css = fs.readFileSync(path.join(root, 'fx991', 'styles.css'), 'utf8');
const fx991Html = fs.readFileSync(path.join(root, 'fx991', 'index.html'), 'utf8');
const fit = fs.readFileSync(path.join(root, 'fx991', 'fit-viewport.js'), 'utf8');

function check(condition, message) {
  if (!condition) throw new Error(message);
}
check(launcherCss.includes('FINAL MOBILE VIEWPORT FIX'), 'shared mobile CSS override exists');
check(launcherCss.includes('position: absolute;') && launcherCss.includes('transform-origin: center center;'), 'calculator is positioned for centered fit');
check(scaler.includes('visualViewport'), 'parent fit responds to visual viewport changes');
check(scaler.includes('translate(-50%, -50%) scale('), 'parent calculator is centered and scaled');
check(fx991Css.includes('#scale-root'), 'FX-991 reference canvas exists');
check(fx991Html.includes('fit-viewport.js'), 'FX-991 iframe loads internal fit controller');
check(fit.includes('baseWidth = 364') && fit.includes('baseHeight = 757'), 'FX-991 reference dimensions are fitted');
console.log('Mobile viewport source checks: 7 passed');

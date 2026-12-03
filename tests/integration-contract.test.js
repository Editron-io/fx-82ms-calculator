const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('FX-991 iframe exposes the worked-example snapshot protocol', () => {
  const app = read('fx991/app.js');
  const recorder = read('recorder.js');
  assert.match(app, /host-recorder-start/);
  assert.match(app, /fx991:recording-started/);
  assert.match(app, /host-recorder-snapshot/);
  assert.match(app, /fx991:recording-snapshot/);
  assert.match(app, /host-restore-state/);
  assert.match(recorder, /host-recorder-start/);
  assert.match(recorder, /host-restore-state/);
  assert.match(recorder, /snapshot: fx991StartSnapshot/);
});

test('FX-991 completed numeric, complex, matrix and vector results are forwarded', () => {
  const app = read('fx991/app.js');
  assert.match(app, /notifyParentCalculation\('mat'\)/);
  assert.match(app, /notifyParentCalculation\('vct'\)/);
  assert.match(app, /notifyParentCalculation\(res\.kind\)/);
  assert.match(app, /data-shift-key/);
  assert.match(app, /type: 'fx991:key', key/);
  assert.match(app, /type: 'fx991:calculation'/);
});

test('shared history preserves model and FX-991 expression sequence', () => {
  const switcher = read('model-switcher.js');
  const history = read('history.js');
  assert.match(switcher, /model: 'FX-991ES PLUS'/);
  assert.match(switcher, /sequence: Array\.isArray\(data\.sequence\)/);
  assert.match(history, /entry\.model === 'FX-991ES PLUS'/);
  assert.match(history, /host-load-sequence/);
});

test('FX-991 HTML has no empty inline script tags', () => {
  const html = read('fx991/index.html');
  const scripts = html.match(/<script\b[^>]*>\s*<\/script>/gi) || [];
  const emptyInline = scripts.filter((tag) => !/\bsrc\s*=/.test(tag));
  assert.equal(emptyInline.length, 0);
});

test('launcher image assets and referenced application scripts exist', () => {
  const html = read('index.html');
  for (const asset of ['assets/fx82ms.png', 'assets/fx991es-plus.png']) {
    assert.ok(fs.existsSync(path.join(root, asset)), `${asset} should exist`);
  }
  for (const script of ['fx82/calculator.js', 'fx82/lcd-display.js', 'recorder.js', 'history.js', 'model-switcher.js', 'launcher.js']) {
    assert.ok(fs.existsSync(path.join(root, script)), `${script} should exist`);
    assert.ok(html.includes(script), `${script} should be loaded by root HTML`);
  }
});

test('FX-991 worked-example replay visibly highlights the replayed key', () => {
  const app = read('fx991/app.js');
  const styles = read('fx991/styles.css');
  assert.match(app, /function highlightRecorderKey\(key\)/);
  assert.match(app, /highlightRecorderKey\(event\.data\.key\)/);
  assert.match(app, /classList\.add\('rec-flash'\)/);
  assert.match(styles, /\[data-key\]\.rec-flash/);
  assert.match(styles, /#ffd76a/);
});

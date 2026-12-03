# CASIO Dual Calculator

A browser-based launcher containing two separate calculator implementations: FX-82MS and FX-991ES PLUS. The root page owns the launcher and shared workspace; FX-991ES PLUS runs in an iframe to isolate its interface and engine.

## Run

1. Extract the complete folder.
2. Keep the folder structure intact.
3. Open `index.html` in a modern browser.
4. Add your favicon at `images/favicon.ico` (the root HTML references this path).

For stricter browser environments, run the folder through a local static HTTP server rather than opening it with `file://`.

## Current structure

```text
CASIO_Dual_Calculator/
├── index.html                 # Shared shell, FX-82MS markup, panels and iframe
├── launcher.css               # Launcher and shared shell styling
├── launcher.js                # Intro and model-selection screens
├── model-switcher.js          # Model switching, keyboard bridge, iframe messages
├── history.js                 # Shared persistent calculation history
├── recorder.js                # Worked-example recording and replay
├── button-feedback.js         # Shared FX-82MS sound/haptic feedback
├── mobile-calculator-scale.js # Responsive scaling
├── assets/                    # Model-selection card images
├── fx82/                      # FX-82MS calculator logic and LCD renderer
└── fx991/                     # FX-991ES PLUS page, engine, app and styles
```

## Shared features

- Intro and model-selection launcher.
- FX-82MS and FX-991ES PLUS calculator workspaces.
- Shared persistent calculation history (up to 40 entries).
- History Use and Copy actions. FX-991ES PLUS entries retain their token sequence for restoring the expression.
- Worked-example recording, named saves, step navigation and autoplay. FX-82MS examples store state snapshots; FX-991ES PLUS examples store an iframe state snapshot plus accepted key sequence.
- FX-991ES PLUS physical keyboard bridge.
- Key click sound and supported-device vibration feedback.
- Responsive scaling.
- Animated model transition.

## Important implementation notes

- FX-82MS is mounted directly in root `index.html`; its logic is in `fx82/calculator.js` and `fx82/lcd-display.js`.
- FX-991ES PLUS is mounted in `fx991/index.html`; calculation modules are in `fx991/engine.js` and interaction/rendering is in `fx991/app.js`.
- The shared page communicates with FX-991ES PLUS using `postMessage`. This is local same-folder communication; do not deploy the iframe and parent on unrelated origins.
- History and worked examples use browser `localStorage`. Clearing browser site data removes these saved items.
- Browser vibration is device/browser dependent. The Web Vibration API cannot set motor strength and may be unavailable on desktop.
- The favicon is intentionally not included; add `images/favicon.ico` yourself.

## Verification status

The project has been checked for JavaScript syntax and ZIP/file integrity. Automated browser integration tests are not bundled as a claim of full mathematical equivalence. You should still test actual mouse/touch input, keyboard input, model transitions, history restore, worked-example replay, and representative calculations in the target browsers/devices.

## Manual regression checklist

- [ ] Intro opens model selection.
- [ ] Both model cards open the correct calculator.
- [ ] Back to Models returns to the selector.
- [ ] Switch animation does not expose the inactive calculator.
- [ ] FX-82MS calculation appears in shared history.
- [ ] FX-991ES PLUS scalar, complex, matrix and vector results appear in shared history where the calculator displays a completed result.
- [ ] History Use restores an FX-82MS expression.
- [ ] History Use restores an FX-991ES PLUS expression and switches to that model.
- [ ] FX-82MS worked example can be saved, replayed, stepped, and exited.
- [ ] FX-991ES PLUS worked example can be saved, replayed, stepped, and exited.
- [ ] Saved examples survive a page refresh.
- [ ] Physical keyboard does not duplicate input.
- [ ] Sound and vibration preference behave as expected on supported devices.
- [ ] Desktop and mobile layouts have no clipping or horizontal overflow.


### FX-991ES PLUS power behavior
The OFF operation is simulated inside the calculator UI; it does not close the browser tab. After the power-down animation the LCD enters boot-off state. Press ON to wake it again.

# QA TEST PLAN — CASIO Dual Calculator

## Scope
This checklist is a test plan, not evidence that every item has passed.

## Launcher and switching
- [ ] Intro → model selector.
- [ ] FX-82MS card opens FX-82MS.
- [ ] FX-991ES PLUS card opens FX-991ES PLUS.
- [ ] Back to Models returns to selector.
- [ ] Switch transition fully covers the viewport during model replacement.
- [ ] Rapid repeated model-selection events do not leave the shell locked.

## Shared history
- [ ] FX-82MS successful calculation creates one history row.
- [ ] FX-991ES PLUS numeric calculation creates one history row.
- [ ] FX-991ES PLUS complex calculation creates one history row.
- [ ] FX-991ES PLUS matrix result creates one history row.
- [ ] FX-991ES PLUS vector result creates one history row.
- [ ] History Use switches to the correct model and restores the expression.
- [ ] Copy works where Clipboard API permissions allow it.
- [ ] History survives refresh; Clear removes it.

## Worked examples
- [ ] FX-82MS click recording captures accepted button presses.
- [ ] FX-82MS keyboard recording captures accepted key presses.
- [ ] FX-82MS save, reload, replay, previous, next, autoplay and exit.
- [ ] FX-991ES PLUS recording captures mouse/touch key presses.
- [ ] FX-991ES PLUS recording captures physical keyboard presses.
- [ ] FX-991ES PLUS starting snapshot retains mode, settings, variables, matrices and vectors.
- [ ] FX-991ES PLUS replay restores its starting snapshot before replaying keys.
- [ ] FX-991ES PLUS save, reload, replay, previous, next, autoplay and exit.
- [ ] Live input during replay exits replay cleanly.

## Input and feedback
- [ ] FX-82MS keyboard input is not duplicated.
- [ ] FX-991ES PLUS keyboard input is not duplicated between parent and iframe.
- [ ] Each accepted physical key press produces one click sound.
- [ ] Haptic preference is persisted and respected.
- [ ] Unsupported vibration devices show an unavailable state.

## Calculation regression
Test representative values in both models: 2+3×4 = 14; (2+3)×4 = 20; √(81) = 9; sin(30°) = 0.5 in degree mode; log(100) = 2. Also test invalid syntax and domain errors.

## Static checks completed in this repair
- JavaScript syntax check with Node.js: run after patching.
- Empty script-tag check: run after patching.
- ZIP integrity check: run after packaging.

## Not claimed as passed
A full interactive browser test, device vibration test, and exhaustive mathematical parity test require running the application in the user's target browser/device and have not been represented as passed by static checks.

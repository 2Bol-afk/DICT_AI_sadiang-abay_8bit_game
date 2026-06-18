# Agents

This project is a gesture-controlled arcade shooter built as a single-page app with Vite, Canvas 2D, and TensorFlow.js.

## Architecture

- **State management**: All mutable game state lives in `src/state.js` as the `gs` object. Modules import it directly.
- **Rendering**: `src/renderer.js` draws to canvas every frame. All draw functions take `gs` context as parameters.
- **Game loop**: `src/main.js` owns the `requestAnimationFrame` loop. Each frame calls `update(ctx, dt)` from `src/game.js`.
- **Audio**: `src/audio.js` uses Web Audio API oscillators for chiptune sounds.
- **Input**: `src/input.js` handles both keyboard and gesture (camera) input. `ai` object tracks predicted gesture.

## Key Conventions

- No external game libraries — pure Canvas 2D + TF.js
- Pixel art drawn with `ctx.fillRect` calls
- Font: 'Press Start 2P' from Google Fonts
- Model data loaded as separate JSON + base64 files at runtime

## Common Tasks

- **Add new enemy type**: Define in `spawnWave()` in `game.js`, add drawing in `drawEnemy()` in `renderer.js`
- **Add new gesture**: Add label to `LABELS` in `state.js`, update `CONF_THRESH`, add handling in `getControls()` in `input.js`
- **Tweak game balance**: Edit `STAGES` array in `state.js`

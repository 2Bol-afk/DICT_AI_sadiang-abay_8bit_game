# GESTURE SQUADRON // Neural Shooter

A retro-style arcade shooter controlled by webcam gestures or keyboard. Built with JavaScript Canvas and TensorFlow.js.

## Quick Start

```bash
npm install
npm run dev
```

Open the URL shown in your terminal (default `http://localhost:5173`).

## Controls

| Action     | Keyboard       | Gesture (Camera) |
|------------|----------------|-------------------|
| Move Left  | Arrow Left / A | Pose "left" / left hand out |
| Move Right | Arrow Right / D| Pose "right" / right hand out |
| Shoot      | Space / Z      | Pose "shoot"     |
| Shield     | Shift / X      | Pose "block"     |

Other keys: `P` pause, `M` toggle music, `N` toggle SFX.

## Build

```bash
npm run build
```

Output goes to `dist/`.

## Project Structure

```
src/
  main.js       Entry point, main loop, button wiring
  game.js       Game state update, collisions, spawning
  renderer.js   Canvas drawing (player, enemies, effects)
  audio.js      Chiptune audio system
  input.js      Keyboard + gesture input handling
  model.js      TensorFlow.js model loading, webcam, prediction
  ui.js         HUD updates, overlay management
  state.js      Constants, shared game state
  style.css     All visual styles
  model-topology.json  Teachable Machine model architecture
  weights.b64   Trained model weights (base64)
```

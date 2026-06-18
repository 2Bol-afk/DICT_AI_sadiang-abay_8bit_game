# Gesture Recognition Skill

## Purpose
Improve or debug the camera-based gesture recognition for gesture-squadron.

## Relevant Files
- `src/input.js` — `onPrediction()`, `ai` state, `CONF_THRESH`, rolling window logic
- `src/model.js` — model loading, webcam capture, prediction loop
- `src/state.js` — `LABELS`, `CONF_THRESH`, `IMG_SIZE`

## How It Works

1. Webcam captures frame at ~85ms intervals via `startPredictLoop()`
2. Frame is cropped square, resized to 224x224, normalized to [-1, 1]
3. TensorFlow.js model runs inference → 4 confidence values (shoot, block, left, right)
4. `onPrediction()` applies EMA smoothing (0.55 old / 0.45 new)
5. Rolling 4-frame window picks most common label (needs 3/4 agreement)
6. Per-label confidence threshold gates activation
7. Hysteresis: once active, holds gesture for up to 6 low-confidence frames

## Tuning Parameters

| Parameter | Location | Default | Effect |
|-----------|----------|---------|--------|
| Buffer size | `onPrediction()` | 4 | Larger = smoother but laggier |
| Agreement count | `onPrediction()` | 3 | Higher = fewer false positives |
| Null streak limit | `onPrediction()` | 6 | Higher = gesture sticks longer |
| CONF_THRESH | `state.js` | 0.50/0.60 | Per-label sensitivity |
| EMA factor | `onPrediction()` | 0.55 | Higher = smoother but laggier |

## Debugging

Open browser console to see model load errors. The gesture bars in the HUD show live confidence for each label. If no bars move, check webcam permissions and model loading.

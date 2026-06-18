# Prompts

## Development

```bash
npm run dev    # Start dev server with hot reload
npm run build  # Production build to dist/
npm run preview # Preview production build
```

## Model

The gesture model is a Teachable Machine exported model (MobileNet-based). To retrain:

1. Go to [Teachable Machine](https://teachablemachine.withgoogle.com/train/image)
2. Train classes: shoot, block, left, right
3. Export as TensorFlow.js model
4. Replace `src/model-topology.json` and `src/weights.b64`

## Improving Gesture Accuracy

The `CONF_THRESH` in `src/state.js` has per-label thresholds:

```js
export const CONF_THRESH = { shoot: 0.50, block: 0.50, left: 0.60, right: 0.60 };
```

The prediction pipeline in `src/input.js` (`onPrediction`) uses a rolling 4-frame window requiring 3/4 agreement plus hysteresis (6-frame hold). Adjust `buffer` size, `bestCount` threshold, or `nullStreak` limit to tune responsiveness vs stability.

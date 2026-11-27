# Elflympics race integration contract v1

Each approved game is hosted locally at `games/<game-key>/` and launched in the championship iframe.

## Input
- `elfMode=practice` or `elfMode=official`.
- Official launches include `elfAttempt=<reserved attempt UUID>`.
- Official mode must lock the agreed difficulty, challenge and rules, reset game state, and not offer extra attempts.

## Completion
Send one completion event to the parent using the same-origin target:

```js
const launch = new URLSearchParams(location.search);
window.parent.postMessage({
  type: "elflympics-finish",
  version: 1,
  game: "your-registered-game-key",
  attemptId: launch.get("elfAttempt"),
  score: finalScore
}, location.origin);
```

Score is a finite non-negative number, in the registered unit (e.g. points or seconds). The database event's higher_is_better setting must match the game. Practice scores never enter official standings. The live host checks the source iframe, origin, registered game, attempt ID and numeric bounds, then submits once using the reserved attempt. A refresh or exit never reserves a replacement attempt on the same day.

**Security gate:** the browser event is not proof of a legitimate score. Before publishing an official event, implement game-specific server validation of the result (challenge configuration, completion evidence, bounds and replay where feasible), and test malformed/replayed results. Do not promote legacy unversioned games without upgrading their completion event. Workshop can review existing practice-only games without recording real results.

Championship points are separate from raw scores: 100 for first, 1 for last untied finisher, scaled by number of finishers; sole finisher 100; tied ranks share points; unfinished results zero.

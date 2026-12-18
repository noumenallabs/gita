# Spring Motion Specification

Motion in the Bhagavad Gita Expo App should feel calm, grounded, and tactile—inspired by turning heavy archival pages rather than bouncy game physics. All spring presets are mirrored in `docs/design/tokens.json` under `motion.spring`.

## 1. Spring Physics Presets

| Preset | `stiffness` | `damping` | `mass` | `velocity` | Target Use Case |
| --- | --- | --- | --- | --- | --- |
| **Verse Card Entrance** (`verseCardEntrance`) | `280` | `24` | `1.0` | `0` | Verse cards, daily wisdom reveal, modal sheets |
| **Tab Press** (`tabPress`) | `320` | `15` | `1.0` | `0` | `TranslationTabs` press-in (`scale: 0.96`) and release (`scale: 1`) |
| **Action Button Press** (`actionButtonPress`) | `360` | `15` | `0.9` | `0` | `ActionButton` favorite/share press-in (`scale: 0.85`) and release (`scale: 1`) |

### Reanimated Usage Example

```ts
import { withSpring } from 'react-native-reanimated';

const VERSE_CARD_SPRING = {
  stiffness: 280,
  damping: 24,
  mass: 1.0,
  velocity: 0,
};

translateY.value = withSpring(0, VERSE_CARD_SPRING);
scale.value = withSpring(1, VERSE_CARD_SPRING);
```

## 2. Duration Tokens

| Token | Value | Usage |
| --- | --- | --- |
| `motion.duration.fast` | `150ms` | Opacity cross-fades when switching translation views |
| `motion.duration.normal` | `300ms` | Accordion expand/collapse transitions in `ShlokaCard` |
| `motion.duration.entrance` | `400ms` | Staggered list item entrance (`FadeInDown`) |
| `motion.duration.breatheHalfCycle` | `1250ms` | Ambient flame breathing loop in `StreakBar` |

## 3. Reduced Motion & Deterministic Visual Testing

Accessibility and deterministic visual regression testing share the same contract:

1. **Respect OS reduced-motion preferences**:
   - In React Native / Reanimated components, check `useReducedMotion()` (or `useAccessibility().reduceMotion`).
   - When reduced motion is active, bypass spring/translation physics and snap directly to the resting state (duration `0` / immediate value assignment) so content appears without vestibular triggers.
2. **Playwright Visual Regression Determinism**:
   - `playwright.config.ts` sets `reducedMotion: 'reduce'` globally on all browser contexts.
   - All visual specs await `document.fonts.ready` before calling `expect(page).toHaveScreenshot()`.
   - Interactive spring previews in `/__design-lab` start in their settled resting state and only animate on explicit user interaction ("Replay Spring"), ensuring zero flake across repeated screenshot captures.

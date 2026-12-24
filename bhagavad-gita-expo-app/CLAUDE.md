# Bhagavad Gita app

Expo (SDK 54) and React Native app for iOS, Android and the web, with NativeWind for styling.

- `app/`: screens and navigation (expo-router). `src/`: components, hooks, context, services and data.
- `src/constants/theme.ts`: colours and type. `src/data/`: the verse data, produced by the scripts in `scripts/`.
- Install with `npm ci --legacy-peer-deps`.

The many status reports in this folder (`*_COMPLETE.md`, `PRODUCTION_READINESS_CHECK.md` and similar) describe past work and are out of date. Check the code and tests instead.

## Principles and checks

- `docs/PRODUCT.md`, `docs/DESIGN.md` and `docs/SECURITY.md`
- Before calling work finished, use the `verify` skill in `.claude/skills/verify/` at the repository root. It lists the checks that already fail on `main`.

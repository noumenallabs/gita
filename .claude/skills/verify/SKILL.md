---
name: verify
description: Check a change to the Bhagavad Gita app with its tests, type check and a web run. Use after changing the Expo app, and before calling work finished.
---

# Verify the Bhagavad Gita app

The app is in `bhagavad-gita-expo-app/`. Run everything from there.

```sh
npm ci --legacy-peer-deps
npm run type-check
npm test -- --watchAll=false
npm run lint
npx expo export --platform web --output-dir /tmp/gita-web   # proves the app bundles
```

## Known failures

`main` was already failing on 24 December 2026, so compare with this instead of expecting green:

- Type check: errors in `app/(tabs)/favorites.tsx`, which uses font and size names missing from the theme.
- Tests: 109 passed and 2 failed. Both failures are about saving favourites.
- Lint: 132 errors, mostly `any` types and `require()` imports.

Never add to these, and do not hide them by skipping tests. Remove this section once `main` is green.

## By hand

Open Home, Chapters, a verse and Favorites. Save a favourite, reload, and check it is still there. Native behaviour (splash screen, haptics, store builds) needs a phone or simulator; say so if a change affects it.

## Never

- Run `build:*`, `submit:*`, `update` or `release:*` without approval. They publish or use paid build minutes.
- Change Sanskrit text or translations without a named source.

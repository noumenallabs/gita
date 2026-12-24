# Design principles

Points marked (assumed) were inferred from the code and need the owner to confirm them.

- Take colours, type sizes and spacing from `src/constants/theme.ts`. Do not add raw values to screens.
- Dark brown background with saffron and amber accents. Colour supports the text and never competes with it.
- The verse is the largest thing on the screen, with generous line height for Devanagari. Never clip conjuncts or vowel marks.
- Respect the reader's font size, high contrast and reduced motion settings.
- Touch targets are at least 44 points.
- Motion is slow and rare, and never delays reading.

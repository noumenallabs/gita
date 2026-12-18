# Devanagari & IAST Typography Guide

This guide defines how Sanskrit (Devanagari), IAST transliteration, and English commentary are typeset across the Bhagavad Gita Expo App. All token names map directly to `src/theme/typography.ts` and `docs/design/tokens.json`.

## 1. Script Pairing

| Role | Token (`src/theme/typography.ts`) | Font Family | Usage |
| --- | --- | --- | --- |
| **Devanagari Verse** | `fonts.sanskrit` / `NotoSerifDevanagari` | `NotoSerifDevanagari`, `serif` | Original Sanskrit shlokas, chapter titles in Devanagari |
| **IAST Transliteration** | `fonts.bodyItalic` | `CormorantGaramond-Italic` | Diacritic-bearing Romanized Sanskrit (`ā ī ū ṛ ṅ ñ ṭ ḍ ṇ ś ṣ ṁ ḥ`) |
| **English Translation & Body** | `fonts.body` | `CormorantGaramond-Regular` | Verse translations, summaries, and commentary |
| **Headings & Active Labels** | `fonts.bodySemiBold` | `CormorantGaramond-SemiBold` | Section titles, verse references, active tab labels |

## 2. Devanagari Line-Height & Clearance Rules

Devanagari script combines a continuous top bar (**shirorekha**), ascending vowel signs (**matras** such as `ि`, `ी`, `े`, `ै`), nasalization marks (**anusvara** `ं`, **chandrabindu** `ँ`), descending vowel signs (`ु`, `ू`, `ृ`), and vertical **stacked conjuncts** (e.g., `द्व्य`, `क्ष्ण`, `त्त्व`, `सङ्गोऽस्त्वकर्मणि`).

- **Standard verse line-height**: `lineHeight.sanskrit` (`2.2`, i.e. `44px` at `fontSize.sanskrit = 20px`). Always use this for multi-line shlokas to guarantee zero clipping of upper matras or lower conjuncts across iOS, Android, and Web.
- **Compact card line-height**: `lineHeight.sanskritTight` (`2.0`, i.e. `40px` at `20px`). Acceptable only for 1–2 line previews where vertical space is constrained.
- **Never use `lineHeight.tight` (`1.3`) or `lineHeight.normal` (`1.5`) for Devanagari**: tight line-heights clip ascending matras and collide with descending halant/conjunct glyphs.
- **Android font padding**: Keep `includeFontPadding: false` paired with explicit `lineHeight` (`fontSize * lineHeight.sanskrit`) so vertical metrics stay consistent between iOS, Android, and Web.

## 3. IAST Diacritic Guidelines

All IAST transliteration strings must render complete Unicode diacritics without fallback font substitution:

- Long vowels: `ā`, `ī`, `ū`, `ṝ`
- Vocalic liquids: `ṛ`, `ḷ`
- Retroflex & palatal consonants: `ṭ`, `ḍ`, `ṇ`, `ś`, `ṣ`, `ṅ`, `ñ`
- Anusvara & visarga: `ṁ`, `ḥ`, avagraha `’`

Use `fonts.bodyItalic` at `fontSize.bodyLarge` (`16px`) or `fontSize.verse` (`17px`) with `lineHeight.relaxed` (`1.7`) and `letterSpacing.wide` (`0.5px`) so italicized macrons and underdots remain crisp at small mobile widths (`390px`).

## 4. Active Type Scale (`src/theme/typography.ts`)

| Token | Size (`px`) | Recommended Line Height | Recommended Tracking | Typical Role |
| --- | --- | --- | --- | --- |
| `fontSize.streak` | `48` | `lineHeight.tight` (`1.3`) | `letterSpacing.tight` (`-0.5px`) | Hero streak counter |
| `fontSize.hero` | `40` | `lineHeight.tight` (`1.3`) | `letterSpacing.tight` (`-0.5px`) | App display title |
| `fontSize.title` | `26` | `lineHeight.tight` (`1.3`) | `letterSpacing.normal` (`0px`) | Screen & chapter titles |
| `fontSize.heading` | `22` | `lineHeight.normal` (`1.5`) | `letterSpacing.normal` (`0px`) | Section headings |
| `fontSize.sanskrit` | `20` | `lineHeight.sanskrit` (`2.2`) | `letterSpacing.wide` (`0.5px`) | Primary Devanagari verse |
| `fontSize.verse` | `17` | `lineHeight.relaxed` (`1.7`) | `letterSpacing.normal` (`0px`) | Primary English verse translation |
| `fontSize.bodyLarge` | `16` | `lineHeight.relaxed` (`1.7`) | `letterSpacing.wide` (`0.5px`) | IAST transliteration & lead copy |
| `fontSize.body` | `15` | `lineHeight.normal` (`1.5`) | `letterSpacing.normal` (`0px`) | Standard body & commentary |
| `fontSize.small` | `12` | `lineHeight.normal` (`1.5`) | `letterSpacing.normal` (`0px`) | Secondary metadata & tabs |
| `fontSize.caption` | `11` | `lineHeight.tight` (`1.3`) | `letterSpacing.wider` (`1.5px`) | Uppercase section eyebrows & badges |
| `fontSize.micro` | `10` | `lineHeight.tight` (`1.3`) | `letterSpacing.wider` (`1.5px`) | Compact contrast & token labels |

## 5. Verification Stress Specimens

Before merging typography changes, inspect `/__design-lab` (`EXPO_PUBLIC_DESIGN_LAB=1`) and confirm:

1. **BG 2.47**: `कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥` renders without clipping on `रेफ` (`र्`), `अवग्रह` (`ऽ`), or `स्त्व`.
2. **Stacked conjuncts**: `क्ष्ण`, `द्व्य`, `त्त्व`, `ङ्क्त`, `श्रृङ्गार`, `ब्राह्मण्य` keep clear vertical separation.
3. **Long verses** (e.g., BG 11.15): Multi-line wrapping at `390px` width maintains uniform baseline rhythm without orphan punctuation (`।` / `॥`).
4. **No undefined token keys**: Always import `fonts`, `fontSize`, `lineHeight`, and `letterSpacing` directly from `src/theme/typography.ts` so TypeScript catches invalid keys at compile time.

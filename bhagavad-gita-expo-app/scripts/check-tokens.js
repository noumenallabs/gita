#!/usr/bin/env node
/**
 * CI Token Freshness & Active UI Style Audit.
 * 1. Validates src/theme/tokens.json against W3C DTCG 2025.10 and verifies generated files match.
 * 2. Audits all 13 active UI files + src/theme/cardStyles.ts for hardcoded colors,
 *    template-concatenated hex alpha suffixes, raw font families, raw spacing/radius/typography
 *    literals, and invalid token key references.
 */

const fs = require('fs');
const path = require('path');
const { compileTokens } = require('./generate-tokens');

const ROOT_DIR = path.resolve(__dirname, '..');

const ACTIVE_UI_FILES = [
  'app/_layout.tsx',
  'app/(tabs)/_layout.tsx',
  'app/(tabs)/index.tsx',
  'app/(tabs)/chapters.tsx',
  'app/(tabs)/favorites.tsx',
  'app/(tabs)/profile.tsx',
  'app/onboarding.tsx',
  'app/verse/[id].tsx',
  'src/components/ErrorBoundary.tsx',
  'src/components/SacredBackground.tsx',
  'src/components/ChapterPill.tsx',
  'src/components/ActionButton.tsx',
  'src/components/TranslationTabs.tsx',
  'src/theme/cardStyles.ts',
];

const TOKENIZED_NUMERIC_PROPS = [
  'padding',
  'paddingTop',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingHorizontal',
  'paddingVertical',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'gap',
  'rowGap',
  'columnGap',
  'borderRadius',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'fontSize',
  'letterSpacing',
  'lineHeight',
];

const COLOR_LITERAL_RE = /(['"`])(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\))\1/g;
const HEX_ALPHA_TEMPLATE_RE = /`\$\{colors\.[a-zA-Z0-9_]+\}[0-9a-fA-F]{2}`/g;
const RAW_FONT_FAMILY_RE = /\bfontFamily\s*:\s*(['"])([^'"]+)\1/g;
const RAW_NUMERIC_PROP_RE = new RegExp(
  `\\b(${TOKENIZED_NUMERIC_PROPS.join('|')})\\s*:\\s*(-?\\d+(?:\\.\\d+)?)(?!\\s*\\*)\\b`,
  'g'
);
const RAW_LINE_HEIGHT_MULT_RE = /\blineHeight\s*:\s*[^,\n}]*\*\s*(\d+(?:\.\d+)?)\b/g;

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, (match) => ' '.repeat(match.length));
}

function getLineNumber(source, index) {
  return source.slice(0, index).split('\n').length;
}

function auditFile(relPath, tokenMaps) {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) {
    return [{ file: relPath, line: 1, message: 'Active UI file not found' }];
  }

  const raw = fs.readFileSync(fullPath, 'utf8');
  const code = stripComments(raw);
  const violations = [];

  for (const match of code.matchAll(COLOR_LITERAL_RE)) {
    violations.push({
      file: relPath,
      line: getLineNumber(code, match.index),
      message: `Hardcoded color literal ${match[0]} — use colors.* token from src/theme`,
    });
  }

  for (const match of code.matchAll(HEX_ALPHA_TEMPLATE_RE)) {
    violations.push({
      file: relPath,
      line: getLineNumber(code, match.index),
      message: `Template-concatenated hex alpha ${match[0]} — use a semantic alpha color token`,
    });
  }

  for (const match of code.matchAll(RAW_FONT_FAMILY_RE)) {
    violations.push({
      file: relPath,
      line: getLineNumber(code, match.index),
      message: `Hardcoded fontFamily ${match[0]} — use fonts.* token from src/theme`,
    });
  }

  for (const match of code.matchAll(RAW_NUMERIC_PROP_RE)) {
    const prop = match[1];
    const value = Number(match[2]);
    if (value === 0) continue;
    violations.push({
      file: relPath,
      line: getLineNumber(code, match.index),
      message: `Hardcoded ${prop}: ${match[2]} — use a semantic token from src/theme`,
    });
  }

  for (const match of code.matchAll(RAW_LINE_HEIGHT_MULT_RE)) {
    violations.push({
      file: relPath,
      line: getLineNumber(code, match.index),
      message: `Hardcoded lineHeight multiplier ${match[1]} — use lineHeight.* token from src/theme`,
    });
  }

  // Validate token property accesses against generated token keys
  const tokenRefs = [
    { prefix: 'colors', map: tokenMaps.colors },
    { prefix: 'spacing', map: tokenMaps.spacing },
    { prefix: 'radius', map: tokenMaps.radius },
    { prefix: 'fonts', map: tokenMaps.fonts },
    { prefix: 'fontSize', map: tokenMaps.fontSize },
    { prefix: 'lineHeight', map: tokenMaps.lineHeight },
    { prefix: 'lh', map: tokenMaps.lineHeight },
    { prefix: 'letterSpacing', map: tokenMaps.letterSpacing },
  ];

  for (const { prefix, map } of tokenRefs) {
    const refRe = new RegExp(`\\b${prefix}\\.([a-zA-Z0-9_]+)\\b`, 'g');
    for (const match of code.matchAll(refRe)) {
      const key = match[1];
      if (!Object.prototype.hasOwnProperty.call(map, key)) {
        violations.push({
          file: relPath,
          line: getLineNumber(code, match.index),
          message: `Undefined token reference "${prefix}.${key}"`,
        });
      }
    }
  }

  return violations;
}

function main() {
  // 1. Validate DTCG 2025.10 tokens and verify generated files are fresh
  const { tokens, files } = compileTokens();
  const themeDir = path.join(ROOT_DIR, 'src/theme');
  const staleFiles = [];

  for (const [filename, expectedContent] of Object.entries(files)) {
    const targetPath = path.join(themeDir, filename);
    const currentContent = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : null;
    if (currentContent !== expectedContent) {
      staleFiles.push(`src/theme/${filename}`);
    }
  }

  if (staleFiles.length > 0) {
    console.error(
      `✗ Generated token files are stale:\n  - ${staleFiles.join('\n  - ')}\nRun \`npm run tokens:generate\` to regenerate.`
    );
    process.exit(1);
  }

  // 2. Audit all active UI files and cardStyles.ts
  const allViolations = [];
  for (const relPath of ACTIVE_UI_FILES) {
    allViolations.push(...auditFile(relPath, tokens));
  }

  if (allViolations.length > 0) {
    console.error(`✗ Found ${allViolations.length} untokenized or broken style assignment(s):`);
    for (const v of allViolations) {
      console.error(`  ${v.file}:${v.line} — ${v.message}`);
    }
    process.exit(1);
  }

  console.log(
    `✓ Token freshness verified and static style audit passed (0 violations across ${ACTIVE_UI_FILES.length} active files).`
  );
}

main();

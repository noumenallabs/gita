#!/usr/bin/env node
/**
 * Deterministic W3C Design Tokens Format Module 2025.10 compiler.
 * Reads src/theme/tokens.json, validates DTCG 2025.10 schema rules,
 * and generates strictly typed TypeScript exports under src/theme/.
 *
 * Usage:
 *   node scripts/generate-tokens.js         # Write generated files
 *   node scripts/generate-tokens.js --check # Verify generated files are fresh
 */

const fs = require('fs');
const path = require('path');

const THEME_DIR = path.resolve(__dirname, '../src/theme');
const TOKENS_PATH = path.join(THEME_DIR, 'tokens.json');

const VALID_DTCG_TYPES = new Set([
  'color',
  'dimension',
  'fontFamily',
  'fontWeight',
  'duration',
  'cubicBezier',
  'number',
  'strokeStyle',
  'border',
  'transition',
  'shadow',
  'gradient',
  'typography',
]);

function isPlainObject(val) {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function validateColorValue(value, tokenPath) {
  if (!isPlainObject(value)) {
    throw new Error(`${tokenPath}: DTCG 2025.10 color $value must be an object`);
  }
  if (value.colorSpace !== 'srgb') {
    throw new Error(`${tokenPath}: unsupported colorSpace "${value.colorSpace}" (expected "srgb")`);
  }
  if (
    !Array.isArray(value.components) ||
    value.components.length !== 3 ||
    value.components.some((c) => typeof c !== 'number' || Number.isNaN(c) || c < 0 || c > 1)
  ) {
    throw new Error(`${tokenPath}: color components must be 3 numbers in [0, 1]`);
  }
  if (
    value.alpha !== undefined &&
    (typeof value.alpha !== 'number' || Number.isNaN(value.alpha) || value.alpha < 0 || value.alpha > 1)
  ) {
    throw new Error(`${tokenPath}: color alpha must be a number in [0, 1]`);
  }
  if (value.hex !== undefined && !/^#[0-9a-fA-F]{6}$/.test(value.hex)) {
    throw new Error(`${tokenPath}: color hex "${value.hex}" must match #rrggbb`);
  }
}

function formatColorValue(value) {
  const alpha = value.alpha !== undefined ? value.alpha : 1;
  if (alpha < 1) {
    const [r, g, b] = value.components.map((c) => Math.round(c * 255));
    const normalizedAlpha = Number(alpha.toFixed(4));
    return `rgba(${r},${g},${b},${normalizedAlpha})`;
  }
  if (value.hex) {
    return value.hex.toLowerCase();
  }
  const hex = value.components
    .map((c) => Math.round(c * 255).toString(16).padStart(2, '0'))
    .join('');
  return `#${hex}`;
}

function validateDimensionValue(value, tokenPath) {
  if (!isPlainObject(value)) {
    throw new Error(`${tokenPath}: DTCG 2025.10 dimension $value must be { value, unit }`);
  }
  if (typeof value.value !== 'number' || !Number.isFinite(value.value)) {
    throw new Error(`${tokenPath}: dimension.value must be a finite number`);
  }
  if (value.unit !== 'px' && value.unit !== 'rem') {
    throw new Error(`${tokenPath}: dimension.unit must be "px" or "rem"`);
  }
}

function validateFontFamilyValue(value, tokenPath) {
  if (typeof value === 'string') {
    if (!value.trim()) {
      throw new Error(`${tokenPath}: fontFamily string must be non-empty`);
    }
    return value;
  }
  if (Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'string' && v.trim())) {
    return value[0];
  }
  throw new Error(`${tokenPath}: fontFamily $value must be a non-empty string or string array`);
}

function validateNumberValue(value, tokenPath) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${tokenPath}: number $value must be a finite number`);
  }
  return value;
}

function extractGroupTokens(group, groupName, expectedType) {
  if (!isPlainObject(group)) {
    throw new Error(`Missing or invalid token group "${groupName}" in tokens.json`);
  }
  const groupType = group.$type;
  if (groupType !== undefined && !VALID_DTCG_TYPES.has(groupType)) {
    throw new Error(`${groupName}: invalid DTCG $type "${groupType}"`);
  }

  const entries = {};
  for (const [key, node] of Object.entries(group)) {
    if (key.startsWith('$')) continue;
    if (!isPlainObject(node) || !Object.prototype.hasOwnProperty.call(node, '$value')) {
      throw new Error(`${groupName}.${key}: token must be an object containing $value`);
    }
    const tokenType = node.$type || groupType;
    if (!tokenType || !VALID_DTCG_TYPES.has(tokenType)) {
      throw new Error(`${groupName}.${key}: missing or invalid DTCG $type`);
    }
    if (expectedType && tokenType !== expectedType) {
      throw new Error(`${groupName}.${key}: expected $type "${expectedType}", got "${tokenType}"`);
    }

    const tokenPath = `${groupName}.${key}`;
    switch (tokenType) {
      case 'color':
        validateColorValue(node.$value, tokenPath);
        entries[key] = formatColorValue(node.$value);
        break;
      case 'dimension':
        validateDimensionValue(node.$value, tokenPath);
        entries[key] = node.$value.unit === 'rem' ? node.$value.value * 16 : node.$value.value;
        break;
      case 'fontFamily':
        entries[key] = validateFontFamilyValue(node.$value, tokenPath);
        break;
      case 'number':
        entries[key] = validateNumberValue(node.$value, tokenPath);
        break;
      default:
        entries[key] = node.$value;
    }
  }

  if (Object.keys(entries).length === 0) {
    throw new Error(`Token group "${groupName}" contains no tokens`);
  }
  return entries;
}

function formatKey(key) {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : `'${key}'`;
}

function formatTsObject(name, entries) {
  const lines = [`export const ${name} = {`];
  for (const [key, value] of Object.entries(entries)) {
    const formattedValue = typeof value === 'string' ? `'${value}'` : String(value);
    lines.push(`  ${formatKey(key)}: ${formattedValue},`);
  }
  lines.push('} as const;');
  return lines.join('\n');
}

function compileTokens() {
  const raw = fs.readFileSync(TOKENS_PATH, 'utf8');
  const parsed = JSON.parse(raw);

  const colorTokens = extractGroupTokens(parsed.color, 'color', 'color');
  const spacingTokens = extractGroupTokens(parsed.spacing, 'spacing', 'dimension');
  const radiusTokens = extractGroupTokens(parsed.radius, 'radius', 'dimension');
  const fontFamilyTokens = extractGroupTokens(parsed.fontFamily, 'fontFamily', 'fontFamily');
  const fontSizeTokens = extractGroupTokens(parsed.fontSize, 'fontSize', 'dimension');
  const lineHeightTokens = extractGroupTokens(parsed.lineHeight, 'lineHeight', 'number');
  const letterSpacingTokens = extractGroupTokens(parsed.letterSpacing, 'letterSpacing', 'dimension');

  const header = [
    '// AUTO-GENERATED FROM src/theme/tokens.json — DO NOT EDIT DIRECTLY.',
    '// Run `npm run tokens:generate` to regenerate.',
    '',
  ].join('\n');

  const colorsTs = [
    header,
    formatTsObject('colors', colorTokens),
    '',
    'export type ColorToken = keyof typeof colors;',
    '',
    formatTsObject('spacing', spacingTokens),
    '',
    'export type SpacingToken = keyof typeof spacing;',
    '',
    formatTsObject('radius', radiusTokens),
    '',
    'export type RadiusToken = keyof typeof radius;',
    '',
  ].join('\n');

  const typographyTs = [
    header,
    formatTsObject('fonts', fontFamilyTokens),
    '',
    'export type FontToken = keyof typeof fonts;',
    '',
    formatTsObject('fontSize', fontSizeTokens),
    '',
    'export type FontSizeToken = keyof typeof fontSize;',
    '',
    formatTsObject('lineHeight', lineHeightTokens),
    '',
    'export type LineHeightToken = keyof typeof lineHeight;',
    '',
    formatTsObject('letterSpacing', letterSpacingTokens),
    '',
    'export type LetterSpacingToken = keyof typeof letterSpacing;',
    '',
  ].join('\n');

  const indexTs = [
    header,
    "export { colors, spacing, radius, type ColorToken, type SpacingToken, type RadiusToken } from './colors';",
    "export {",
    '  fonts,',
    '  fontSize,',
    '  lineHeight,',
    '  letterSpacing,',
    '  type FontToken,',
    '  type FontSizeToken,',
    '  type LineHeightToken,',
    '  type LetterSpacingToken,',
    "} from './typography';",
    "export { cardStyle, badgeStyle, darkStyles } from './cardStyles';",
    '',
  ].join('\n');

  return {
    tokens: {
      colors: colorTokens,
      spacing: spacingTokens,
      radius: radiusTokens,
      fonts: fontFamilyTokens,
      fontSize: fontSizeTokens,
      lineHeight: lineHeightTokens,
      letterSpacing: letterSpacingTokens,
    },
    files: {
      'colors.ts': colorsTs,
      'typography.ts': typographyTs,
      'index.ts': indexTs,
    },
  };
}

function run(checkOnly) {
  const { files } = compileTokens();
  const staleFiles = [];

  for (const [filename, expectedContent] of Object.entries(files)) {
    const targetPath = path.join(THEME_DIR, filename);
    if (checkOnly) {
      const currentContent = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : null;
      if (currentContent !== expectedContent) {
        staleFiles.push(path.relative(path.resolve(__dirname, '..'), targetPath));
      }
    } else {
      fs.writeFileSync(targetPath, expectedContent, 'utf8');
    }
  }

  if (checkOnly) {
    if (staleFiles.length > 0) {
      console.error(
        `Generated token files are out of date:\n  - ${staleFiles.join('\n  - ')}\nRun \`npm run tokens:generate\` to update them.`
      );
      process.exit(1);
    }
    console.log('✓ W3C DTCG 2025.10 tokens validated and generated files are up to date.');
  } else {
    console.log('✓ Generated src/theme/colors.ts, src/theme/typography.ts, and src/theme/index.ts from src/theme/tokens.json.');
  }
}

if (require.main === module) {
  const checkOnly = process.argv.includes('--check');
  try {
    run(checkOnly);
  } catch (err) {
    console.error(`Token compilation failed: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { compileTokens, run };

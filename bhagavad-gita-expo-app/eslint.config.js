/* eslint-disable @typescript-eslint/no-require-imports */
const js = require('@eslint/js');
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');
const reactPlugin = require('eslint-plugin-react');
const reactHooksPlugin = require('eslint-plugin-react-hooks');
const reactNativePlugin = require('eslint-plugin-react-native');
const globals = require('globals');

const sourceFiles = ['**/*.{js,jsx,ts,tsx}'];

const withSourceFiles = config => (config.files ? config : { ...config, files: sourceFiles });

module.exports = [
  {
    ignores: [
      'node_modules/',
      '.expo/',
      'dist/',
      'web-build/',
      '**/__tests__/**',
      '**/*.test.ts',
      '**/*.test.tsx',
      'scripts/**/*.js',
      'tailwind.config.js',
      'metro.config.js',
    ],
  },
  withSourceFiles(js.configs.recommended),
  withSourceFiles(reactPlugin.configs.flat.recommended),
  withSourceFiles(reactHooksPlugin.configs.flat.recommended),
  ...tsPlugin.configs['flat/recommended'].map(withSourceFiles),
  {
    files: sourceFiles,
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 2020,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.es2020,
        ...globals.node,
        ...globals.browser,
        ...reactNativePlugin.environments['react-native'].globals,
      },
    },
    plugins: {
      'react-native': reactNativePlugin,
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      'no-duplicate-imports': 'error',
      'no-redeclare': 'error',
      'no-unused-vars': 'off', // Using TypeScript's no-unused-vars
      '@typescript-eslint/no-unused-vars': 'error',
      'no-undef': 'off', // TypeScript handles this
      semi: 'error',
      quotes: ['error', 'single', { avoidEscape: true }],
      'react/react-in-jsx-scope': 'off', // Not needed in React 19
      'react/prop-types': 'off', // Using TypeScript
      'react/display-name': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-native/no-unused-styles': 'warn',
      'react-native/split-platform-components': 'off',
      'react-native/no-inline-styles': 'off',
      'react-native/no-color-literals': 'off',
    },
  },
];

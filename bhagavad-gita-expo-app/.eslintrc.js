module.exports = {
  root: true,
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  plugins: ['@typescript-eslint', 'react', 'react-hooks', 'react-native'],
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
    'react-hooks/immutability': 'off', // Reanimated shared values mutate .value
    'react-hooks/refs': 'off',
    'react-hooks/use-memo': 'off',
    '@typescript-eslint/no-require-imports': 'off', // Expo static asset requires
    'react-native/no-unused-styles': 'warn',
    'react-native/split-platform-components': 'off',
    'react-native/no-inline-styles': 'off',
    'react-native/no-color-literals': 'error',
  },
  overrides: [
    {
      // Unmounted legacy components and utilities outside the active UI surface
      files: [
        'patch-fs.js',
        'src/components/AccessibilitySettings.tsx',
        'src/components/AnimatedIcon.tsx',
        'src/components/ChapterCard.tsx',
        'src/components/DesignedLoadingIndicator.tsx',
        'src/components/FrostedNavBar.tsx',
        'src/components/GitaLogo.tsx',
        'src/components/ProgressBar.tsx',
        'src/components/SectionHeader.tsx',
        'src/components/ShlokaCard.tsx',
        'src/components/Skeleton.tsx',
        'src/components/StatsGrid.tsx',
        'src/components/StreakBar.tsx',
        'src/components/VerseCarousel.tsx',
        'src/components/ui/**/*.tsx',
        'src/context/AppContext.tsx',
        'src/hooks/useDailyShloka.ts',
        'src/hooks/useNetworkStatus.ts',
        'src/utils/accessibility.ts',
        'src/utils/accessibilityTesting.ts',
        'src/utils/performanceTesting.ts',
        'src/utils/search.ts',
        'src/utils/validation.ts',
      ],
      rules: {
        'react-native/no-color-literals': 'warn',
        '@typescript-eslint/no-unused-vars': 'warn',
        '@typescript-eslint/no-explicit-any': 'warn',
        'no-duplicate-imports': 'warn',
        'no-useless-escape': 'warn',
        'no-empty': 'warn',
      },
    },
  ],
  settings: {
    react: {
      version: 'detect',
    },
  },
  env: {
    es6: true,
    node: true,
    browser: true,
    'react-native/react-native': true,
  },
  ignorePatterns: [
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
};

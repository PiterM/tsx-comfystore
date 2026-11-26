module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    // Zastępuje reguły bazowe, które nie rozumieją TypeScriptu (np. "no-unused-vars")
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
    project: './tsconfig.app.json',
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  ignorePatterns: ['dist', 'node_modules', '*.config.js', '*.config.ts'],
  rules: {
    // React 19 nie wymaga importu React w zakresie pliku JSX
    'react/react-in-jsx-scope': 'off',
    // propTypes nie mają sensu w projekcie z TypeScriptem - typy pilnuje kompilator
    'react/prop-types': 'off',
  },
}

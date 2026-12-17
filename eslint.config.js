import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['e2e-screenshots', 'test-results', 'dist', 'release', 'node_modules', '.worktrees', 'android', 'electron'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
);

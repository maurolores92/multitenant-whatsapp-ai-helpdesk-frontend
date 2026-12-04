// @ts-check
import { FlatCompat } from '@eslint/eslintrc'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import tseslint from 'typescript-eslint'

// eslint-config-next 15 solo se publica en formato eslintrc: se carga con el adaptador oficial
const compat = new FlatCompat({ baseDirectory: import.meta.dirname })

export default tseslint.config(
  {
    ignores: ['.next/**', 'node_modules/**', 'public/**', 'next-env.d.ts']
  },
  ...compat.extends('next/core-web-vitals'),
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    settings: {
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx']
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: ['./tsconfig.json']
        }
      }
    },
    rules: {
      'react/display-name': 'off',
      '@next/next/no-img-element': 'off',
      'react/no-unescaped-entities': 'off',
      'import/no-anonymous-default-export': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',

      // typescript-eslint 8 reemplazó ban-types: se mantiene permitido el tipo `{}`
      '@typescript-eslint/no-empty-object-type': 'off',

      // add new line above comment
      'lines-around-comment': [
        'error',
        {
          beforeLineComment: true,
          beforeBlockComment: true,
          allowBlockStart: true,
          allowClassStart: true,
          allowObjectStart: true,
          allowArrayStart: true
        }
      ],

      // add new line above return
      'newline-before-return': 'error',

      // add new line below import
      'import/newline-after-import': ['error', { count: 1 }]
    }
  },
  {
    files: ['src/iconify-bundle/*'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off'
    }
  }
)

// @ts-check
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    // bundle-icons-react.mjs es la salida compilada de bundle-icons-react.mts
    ignores: ['.next/**', 'node_modules/**', 'public/**', 'next-env.d.ts', 'src/iconify-bundle/*.mjs']
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  eslintConfigPrettier,
  {
    // El preset de Next deja activo su parser interno (con un typescript-eslint antiguo) en los .ts/.tsx
    files: ['**/*.{ts,tsx,mts,cts}'],
    languageOptions: { parser: tseslint.parser }
  },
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

      // Reglas del React Compiler (react-hooks 7): señalan patrones existentes (cargar datos en un efecto,
      // mutar settings). No son errores sin el compilador; quedan visibles como advertencia hasta refactorizarlos.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',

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
  }
)

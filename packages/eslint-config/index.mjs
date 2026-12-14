import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default [
  // 全局忽略：必须是"只有 ignores 的对象"，否则只对所在配置块生效
  {
    ignores: ['**/dist/**', '**/coverage/**', '**/.turbo/**', '**/node_modules/**']
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,
  // 顺序有意义：vue 的 parser 必须排在 tseslint 之后，才能接管 .vue 文件
  // 用 essential 而不是 recommended：排版类规则交给 Prettier，避免两个工具互相改
  ...pluginVue.configs['flat/essential'],

  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        // .vue 里 <script lang="ts"> 交给 TS parser
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
        // 类型感知：SFC 也要能拿到类型信息
        projectService: true
      }
    }
  },

  {
    files: ['**/*.{ts,vue}'],
    plugins: { 'simple-import-sort': simpleImportSort },
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        // 类型感知：规则可以读 TS 类型，代价是每个文件都必须归属某个 tsconfig
        projectService: true
      }
    },
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-for-in-array': 'error',
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error'
    }
  }
]

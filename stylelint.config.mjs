/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  // 构建产物不是源码，必须排除，否则每次 lint 都在检查 dist
  ignoreFiles: ['**/dist/**', '**/node_modules/**', '**/coverage/**'],
  // 只给 .vue 换解析器，纯 CSS 仍走标准解析器
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: 'postcss-html'
    }
  ],
  rules: {
    'block-no-empty': true
  }
}

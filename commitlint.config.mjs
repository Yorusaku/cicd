export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 中文描述不适用英文大小写规则
    'subject-case': [0],
    'header-max-length': [2, 'always', 100]
  }
}

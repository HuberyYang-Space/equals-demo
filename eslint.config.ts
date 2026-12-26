import antfu from '@antfu/eslint-config'

export default antfu(
  {
    unocss: true,
    formatters: true,
    // 历次交互稿是独立的设计参考，避免自动修复重写定稿。
    ignores: ['.docs/design/**', 'playwright-report/**', 'test-results/**'],
    rules: {
      'no-console': 'off',
    },
  },
)

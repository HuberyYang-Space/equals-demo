import { defineConfig, presetIcons, presetWind3 } from 'unocss'

export default defineConfig({
  // 公共工具类使用独立前缀，保留判等盘和图例的语义类名。
  presets: [presetWind3({ prefix: 'u-' }), presetIcons({ prefix: 'uno-icon-' })],
})

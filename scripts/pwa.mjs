import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

const name = 'JS 判等'
const color = '#7EA6FA'

// 使用竖屏逻辑尺寸，单独保留同尺寸的 2x 与 3x 屏幕。
const screens = [
  [1024, 1366, 2],
  [834, 1194, 2],
  [768, 1024, 2],
  [820, 1180, 2],
  [834, 1112, 2],
  [810, 1080, 2],
  [744, 1133, 2],
  [440, 956, 3],
  [402, 874, 3],
  [420, 912, 3],
  [430, 932, 3],
  [393, 852, 3],
  [390, 844, 3],
  [428, 926, 3],
  [375, 812, 3],
  [414, 896, 3],
  [414, 896, 2],
  [414, 736, 3],
  [375, 667, 2],
  [320, 568, 2],
]

/** @returns {import('vite').Plugin} 构建时生成安装资源。 */
export function pwa() {
  let base
  let icon
  const tags = []
  return {
    name: 'site-pwa',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    async buildStart() {
      tags.length = 0
      // 静态资源可能长期缓存，清单中的相对路径随图标内容一同换版。
      const emit = (key, ext, source) => {
        const hash = createHash('sha256').update(source).digest('hex').slice(0, 12)
        const file = `pwa-${key}-${hash}.${ext}`
        this.emitFile({ type: 'asset', fileName: `assets/${file}`, source })
        return file
      }
      const link = (rel, file, attrs = {}) => {
        tags.push({ tag: 'link', injectTo: 'head', attrs: { rel, href: `${base}assets/${file}`, ...attrs } })
      }
      const sticker = key => emit(key, 'png', readFileSync(new URL(`../brand/${key}.png`, import.meta.url)))
      const svg = readFileSync(new URL('../public/logo.svg', import.meta.url))
      icon = `${base}assets/${emit('favicon', 'svg', svg)}`
      const icons = [192, 512].flatMap(size => ['any', 'maskable'].map((purpose) => {
        const prefix = purpose === 'any' ? 'icon' : 'maskable'
        return { src: sticker(`${prefix}-${size}`), sizes: `${size}x${size}`, type: 'image/png', purpose }
      }))
      const manifest = {
        name,
        short_name: name,
        id: base,
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: color,
        theme_color: color,
        icons,
      }
      link('manifest', emit('manifest', 'json', Buffer.from(JSON.stringify(manifest))))
      link('apple-touch-icon', sticker('apple-touch-icon'), { sizes: '180x180' })

      // 启动图只用透明站标，桌面贴纸保留定稿原图，避免二次裁切和压缩。
      const marks = new Map()
      for (const [w, h, dpr] of screens) {
        let input = marks.get(dpr)
        if (!input) {
          const size = 72 * dpr
          input = await sharp(svg, { density: 72 * size / 64 }).resize(size).png().toBuffer()
          marks.set(dpr, input)
        }
        for (const direction of ['portrait', 'landscape']) {
          const width = (direction === 'portrait' ? w : h) * dpr
          const height = (direction === 'portrait' ? h : w) * dpr
          const png = await sharp({ create: { width, height, channels: 3, background: color } })
            .composite([{ input, gravity: 'centre' }])
            .png({ compressionLevel: 9 })
            .toBuffer()
          const media = `screen and (device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${dpr}) and (orientation: ${direction})`
          link('apple-touch-startup-image', emit(`startup-${width}x${height}`, 'png', png), { media })
        }
      }
    },
    transformIndexHtml(html) {
      return {
        html: html.replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/svg+xml" href="${icon}">`),
        tags,
      }
    },
  }
}

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const scope = '/'
const root = new URL('../dist/', import.meta.url)
const html = readFileSync(new URL('index.html', root), 'utf8')
const links = html.match(/<link\b[^>]*>/g) || []
function attr(tag, key) {
  const value = tag.match(new RegExp(` ${key}="([^"]+)"`))?.[1]
  assert.ok(value, `缺少 ${key} 属性：${tag}`)
  return value
}

function href(rel) {
  const items = links.filter(link => link.includes(`rel="${rel}"`))
  assert.equal(items.length, 1, rel)
  const path = attr(items[0], 'href')
  assert.ok(path.startsWith(`${scope}assets/`), path)
  return new URL(path.slice(scope.length), root)
}

function checkPng(file, width, height) {
  const bytes = readFileSync(file)
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [width, height])
  return bytes
}

const manifest = href('manifest')
const app = JSON.parse(readFileSync(manifest, 'utf8'))
assert.equal(app.name, 'JS 判等')
assert.deepEqual([app.id, app.start_url, app.scope], [scope, scope, scope])
assert.equal(app.display, 'standalone')
assert.equal(app.background_color, '#7EA6FA')
assert.equal(app.theme_color, app.background_color)
assert.match(html, /name="apple-mobile-web-app-capable" content="yes"/)
assert.deepEqual(readFileSync(href('icon')), readFileSync(new URL('../public/logo.svg', import.meta.url)))
const original = name => readFileSync(new URL(`../brand/${name}.png`, import.meta.url))
assert.deepEqual(checkPng(href('apple-touch-icon'), 180, 180), original('apple-touch-icon'))
assert.equal(app.icons.length, 4)
for (const size of [192, 512]) {
  for (const purpose of ['any', 'maskable']) {
    const icon = app.icons.find(i => i.purpose === purpose && i.sizes === `${size}x${size}`)
    assert.equal(icon.type, 'image/png')
    const name = purpose === 'maskable' ? 'maskable' : 'icon'
    assert.deepEqual(checkPng(new URL(icon.src, manifest), size, size), original(`${name}-${size}`))
  }
}

const images = links.filter(link => link.includes('rel="apple-touch-startup-image"'))
assert.equal(images.length, 40)
const profiles = new Set()
for (const link of images) {
  const media = attr(link, 'media')
  const match = media.match(
    /device-width: (\d+)px.*device-height: (\d+)px.*device-pixel-ratio: (\d).*orientation: (portrait|landscape)/,
  )
  assert.ok(match, media)
  const [, w, h, dpr, direction] = match
  profiles.add(`${w}-${h}-${dpr}`)
  const path = attr(link, 'href')
  assert.ok(path.startsWith(`${scope}assets/`))
  const [width, height] = direction === 'portrait' ? [w * dpr, h * dpr] : [h * dpr, w * dpr]
  assert.ok(checkPng(new URL(path.slice(scope.length), root), width, height).length <= 100 * 1024)
}
assert.equal(profiles.size, 20)
assert.equal(new Set(images.map(link => attr(link, 'media'))).size, 40)
assert.equal(new Set(images.map(link => attr(link, 'href'))).size, 40)

checkPng(new URL('social.png', root), 1200, 630)
const worker = readFileSync(new URL('sw.js', root), 'utf8')
for (const file of [
  'index.html',
  'logo.svg',
  ...links.filter(tag => tag.includes('rel="manifest"')).map(tag => attr(tag, 'href').slice(1)),
]) {
  assert.ok(worker.includes(file), `缺少预缓存资源 ${file}`)
}

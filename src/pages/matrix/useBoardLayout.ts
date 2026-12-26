import type { Ref } from 'vue'
import { handheld, landscape, reveal } from '~/composables/useScreen'

export function useBoardLayout(board: Readonly<Ref<HTMLElement | null>>, count: Readonly<Ref<number>>) {
  const zoom = ref(false)
  const solo = ref(false)
  function center() {
    const el = board.value
    const cell = el?.querySelector<HTMLElement>('.cell[tabindex="0"]')
    if (!zoom.value || !el || !cell)
      return
    el.scrollLeft = cell.offsetLeft - el.clientWidth / 2 + 24
    el.scrollTop = cell.offsetTop - el.clientHeight / 2 + 24
  }
  function fit() {
    const el = board.value
    if (!el)
      return
    const body = document.body.classList
    const vh = window.innerHeight
    const vw = document.documentElement.clientWidth
    const phone = handheld.value
    const focused = solo.value
    const n = count.value
    const short = phone && vh < vw + 373
    body.toggle('solo', focused)
    body.toggle('hand', phone)
    body.toggle('across', landscape.value)
    body.toggle('short', short)
    body.toggle('tiny', phone && !landscape.value && !focused && vh < 615)
    if (vw > 1080)
      zoom.value = false
    const big = zoom.value
    el.classList.toggle('big', big)
    const height = (sel: string) => document.querySelector<HTMLElement>(sel)?.offsetHeight ?? 0
    const w = el.clientWidth
    const narrow = w < 500
    const space = vh - height('header') - height('.navMobile')
    const rich = phone && (focused ? vh - w >= 426 : space - w >= 344)
    body.toggle('rich', rich)
    const h = el.clientHeight
    const portrait = phone
      ? Math.min(72, Math.max(58, Math.floor(w * 0.185)))
      : narrow
        ? Math.min(64, Math.floor(w * 0.19))
        : w < 660
          ? 86
          : 96
    const inset = narrow ? Math.min(68, portrait + 4) : h < 500 ? 72 : 92
    const axis = big ? 98 : phone || !focused ? portrait : inset
    const top = big ? 98 : phone ? portrait : focused ? inset : narrow ? 70 : 88
    const maxCell = vw <= 760 ? 44 : Math.max(26, Math.min(37, (vh - (vh <= 860 ? 328 : 368)) / 16))
    const roomX = w - axis - (narrow ? 10 : 20)
    const roomY = h - top - (narrow ? 14 : 26)
    const available = phone
      ? space - height('.toolbar') - height('.deck') - height('.map>.legend') - (short ? 40 : rich ? 61 : 62) - top
      : roomX
    const limit
      = focused || landscape.value
        ? Math.min(roomX, roomY)
        : Math.min(roomX, n * maxCell, phone ? Math.max(174, available) : roomX)
    // 在两轴使用相同的 CSS 子像素精度，避免取整误差累积到盘边。
    const unit = big ? 48 : Math.max(1, Math.floor((64 * limit) / n) / 64)
    const dense = !big && (unit < 27 || narrow)
    const label = big
      ? 14
      : phone
        ? Math.max(8, Math.min(Math.floor((axis - 7) / 5.5), 12, Math.floor(unit * 0.91)))
        : narrow
          ? Math.max(8, Math.min(11, Math.floor((axis - 3) / 5.5), Math.floor(unit)))
          : dense
            ? Math.max(8, Math.min(12, Math.floor(unit * 0.8)))
            : focused
              ? 15
              : 14
    const wing = (Math.max(w, h) - axis - unit * n) / 2
    const vertical = h > w
    const art = Math.min(vertical ? 125 : 218, wing * 0.81, (vertical ? w : h) * 0.42)
    el.classList.toggle('dense', dense)
    el.classList.toggle('sparse', unit < 9.6)
    el.classList.toggle('stackArt', vertical)
    el.classList.toggle('scenery', focused && !big && art >= (phone ? 43 : 72))
    for (const [k, v] of Object.entries({ axisW: axis, axisH: top, unit, label, art, wing }))
      el.style.setProperty(`--${k}`, `${v}px`)
    el.style.height = big
      ? `${phone ? Math.min(top + 48 * n, Math.max(207, available + top), 460) : Math.min(450, top + 48 * Math.max(4, Math.min(n, Math.floor((vh - 390) / 48))))}px`
      : 'auto'
    if (!big)
      el.scrollTop = el.scrollLeft = 0
    else center()
    el.closest('main')?.style.setProperty('--mapH', `${height('.map')}px`)
  }
  let animation: Animation | undefined
  async function toggle() {
    const el = board.value
    if (!el)
      return
    const grid = el.querySelector<HTMLElement>('.matrix')!
    const paper = el.parentElement!.querySelector<HTMLElement>('.backing')!
    const start = paper.getBoundingClientRect()
    const prev = grid.querySelector('.cell')!.getBoundingClientRect()
    animation?.cancel()
    paper.getAnimations().forEach(a => a.cancel())
    solo.value = !solo.value
    zoom.value = false
    await nextTick()
    if (!el.isConnected)
      return
    window.scrollTo(0, 0)
    fit()
    const after = grid.getBoundingClientRect()
    const end = grid.querySelector('.cell')!.getBoundingClientRect()
    const scale = prev.width / end.width
    const dx = prev.left - after.left - (end.left - after.left) * scale
    const dy = prev.top - after.top - (end.top - after.top) * scale
    const finish = paper.getBoundingClientRect()
    if (finish.width && finish.height) {
      const translate = `translate(${start.x - finish.x}px, ${start.y - finish.y}px)`
      const resize = `scale(${start.width / finish.width}, ${start.height / finish.height})`
      reveal(paper, { transformOrigin: 'top left', transform: `${translate} ${resize}` }, 360)
    }
    if (prev.width && Number.isFinite(scale))
      animation = reveal(grid, { transform: `translate(${dx}px,${dy}px) scale(${scale})` }, 360)
    document.querySelector<HTMLElement>('#expand')?.focus({ preventScroll: true })
  }
  onMounted(fit)
  useEventListener('resize', () => nextTick(fit))
  useResizeObserver(board, fit)
  watch([count, zoom, handheld, landscape], fit, { flush: 'post' })
  onBeforeUnmount(() => {
    animation?.cancel()
    document.body.classList.remove('hand', 'solo', 'across', 'tiny', 'short', 'rich')
    board.value?.closest('main')?.style.removeProperty('--mapH')
  })
  return { solo, zoom, center, toggle, fit }
}

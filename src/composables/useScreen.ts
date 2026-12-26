const { width, height } = useWindowSize()
export const landscape = computed(() => width.value >= 520 && width.value <= 960 && height.value <= 500)
export const handheld = computed(() => width.value <= 600 || landscape.value)
export const pocket = computed(() => width.value <= 760 || landscape.value)
export const reduced = usePreferredReducedMotion()
export function reveal(el: Element | null, from: Keyframe, duration = 180) {
  if (!el || reduced.value === 'reduce' || !el.animate)
    return
  return el.animate([from, {}], { duration, easing: 'cubic-bezier(.23,.86,.34,1)' })
}

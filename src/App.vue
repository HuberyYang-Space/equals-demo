<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { pocket, reduced } from '~/composables/useScreen'
import { SITES } from '~/data/sites'

const route = useRoute()
const router = useRouter()
const scheme = useColorMode({ emitAuto: true })
const dark = computed(() => scheme.value === 'dark' || (scheme.value === 'auto' && scheme.system.value === 'dark'))
const sites = ref(false)
const aura = useTemplateRef('aura')
function switchTheme(e: MouseEvent) {
  scheme.value = dark.value ? 'light' : 'dark'
  const halo = aura.value
  if (!halo || reduced.value === 'reduce')
    return
  const button = e.currentTarget as HTMLButtonElement
  const r = button.getBoundingClientRect()
  halo.style.left = `${r.left + r.width / 2 - 74}px`
  halo.style.top = `${r.top + r.height / 2 - 74}px`
  halo.getAnimations().forEach(a => a.cancel())
  halo.animate(
    [
      { opacity: 0.46, transform: 'scale(.18)' },
      { opacity: 0.12, transform: 'scale(1.22)', offset: 0.48 },
      { opacity: 0, transform: 'scale(3.3)' },
    ],
    { duration: 385, easing: 'cubic-bezier(.2,.63,.34,1)' },
  )
}
const launcher = useTemplateRef('launcher')
const { bottom, right } = useElementBounding(launcher)
const NAV = [
  ['/', 'matrix', '判等矩阵'],
  ['/lab', 'flask', '判等实验'],
  ['/cases', 'book', '经典案例'],
] as const
const section = computed(() => (route.path === '/' ? 'home' : [route.path.slice(1), { pocket: pocket.value }]))
watch(
  () => route.path,
  () => {
    sites.value = false
  },
)
</script>

<template>
  <div class="shell">
    <div class="scroller">
      <header>
        <button class="brand" @click="router.push('/')">
          <img alt="" src="/logo.svg">JS 判等
        </button>
        <nav class="wide" aria-label="主导航">
          <button
            v-for="[path, icon, label] in NAV"
            :key="path"
            :class="{ on: route.path === path }"
            :aria-current="route.path === path ? 'page' : undefined"
            @click="router.push(path)"
          >
            <BaseIcon :name="icon" />{{ label }}
          </button>
        </nav>
        <div class="tools">
          <button aria-label="切换主题" :title="dark ? '切换浅色' : '切换深色'" class="tool theme" @click="switchTheme">
            <BaseIcon :key="String(dark)" :name="dark ? 'moon' : 'theme'" />
          </button>
          <a
            class="tool"
            href="https://github.com/HuberyYang-Space/equals-demo"
            aria-label="GitHub 仓库"
            target="_blank"
            rel="noopener noreferrer"
          ><BaseIcon name="github" /></a><i />
          <button
            ref="launcher"
            class="siteLaunch"
            aria-label="工作室站点"
            aria-haspopup="dialog"
            :aria-expanded="sites"
            @click="sites = true"
          >
            <svg class="hubMark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle
                v-for="i in 9"
                :key="i"
                :cx="4 + ((i - 1) % 3) * 8"
                :cy="4 + Math.floor((i - 1) / 3) * 8"
                r="2.3"
              />
            </svg>
            <span class="stack"><img v-for="s in SITES.slice(1, 4)" :key="s.name" :src="s.img" alt=""></span><span class="siteText">工作室</span><BaseIcon name="down" />
          </button>
        </div>
      </header>
      <main id="main" :class="section">
        <RouterView v-slot="{ Component }">
          <KeepAlive include="CasesPage">
            <component :is="Component" />
          </KeepAlive>
        </RouterView>
      </main>
      <footer class="wide">
        <a :href="SITES[0].url" target="_blank" rel="noopener noreferrer">Hubery Yang</a><code>JavaScript Equality</code>
      </footer>
      <nav class="navMobile" aria-label="主导航">
        <button
          v-for="[path, icon, label] in NAV"
          :key="path"
          :class="{ on: route.path === path }"
          :aria-current="route.path === path ? 'page' : undefined"
          @click="router.push(path)"
        >
          <BaseIcon :name="icon" />{{ label }}
        </button>
      </nav>
    </div>
  </div>
  <div id="aura" ref="aura" aria-hidden="true" />
  <AppUpdate />
  <BaseDialog
    v-if="sites"
    title="HuberyYang Studio"
    class="sites"
    :style="{ top: `${bottom + 13}px`, right: `max(12px, calc(100% - ${right}px))`, left: 'auto' }"
    @dismiss="sites = false"
  >
    <div class="siteList">
      <a v-for="s in SITES" :key="s.name" class="siteLink" target="_blank" rel="noopener noreferrer" :href="s.url"><img width="39" height="39" :src="s.img" alt="">{{ s.name }}<BaseIcon name="arrow" /></a>
    </div>
  </BaseDialog>
</template>

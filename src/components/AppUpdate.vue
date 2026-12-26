<script setup lang="ts">
const ready = ref(false)
const later = ref(false)
const applying = ref(false)
const failed = ref(false)
let registration: ServiceWorkerRegistration | undefined
let timer: ReturnType<typeof setTimeout> | undefined
// 别的窗口激活新版本时，当前窗口可能还有未提交的输入。
function controlling() {
  if (applying.value && !document.querySelector('[data-draft]'))
    location.reload()
  else if (ready.value)
    applying.value = false
}
function watchUpdate() {
  const worker = registration?.installing
  if (!worker)
    return
  worker.addEventListener('statechange', () => {
    if (worker.state === 'installed' && navigator.serviceWorker.controller)
      ready.value = true
  })
}
function update() {
  if (document.querySelector('[data-draft]')) {
    later.value = true
    return
  }
  if (!registration?.waiting) {
    location.reload()
    return
  }
  applying.value = true
  registration.waiting.postMessage({ type: 'SKIP_WAITING' })
  timer = setTimeout(() => {
    applying.value = false
  }, 10000)
}
onMounted(async () => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator))
    return
  try {
    navigator.serviceWorker.addEventListener('controllerchange', controlling)
    registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    ready.value = !!registration.waiting
    registration.addEventListener('updatefound', watchUpdate)
    watchUpdate()
  }
  catch {
    failed.value = true
    timer = setTimeout(() => {
      failed.value = false
    }, 3000)
  }
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  navigator.serviceWorker?.removeEventListener('controllerchange', controlling)
  registration?.removeEventListener('updatefound', watchUpdate)
})
</script>

<template>
  <div v-if="failed" id="snack" role="status">
    离线缓存不可用，可继续在线查询。
  </div>
  <Teleport v-if="ready && later" to=".tools">
    <button class="tool new-version" title="新版本" aria-label="新版本" @click="later = false">
      <BaseIcon name="reset" /><span class="u-sr-only">新版本</span>
    </button>
  </Teleport>
  <div v-if="ready && !later" class="update-notice" role="status">
    <span>新版本已就绪。刷新会重置本次实验。</span>
    <button class="btn" @click="later = true">
      稍后
    </button>
    <button class="btn primary" :disabled="applying" @click="update">
      {{ applying ? '正在更新' : '立即更新' }}
    </button>
  </div>
</template>

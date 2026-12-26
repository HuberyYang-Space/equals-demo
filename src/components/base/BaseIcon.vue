<script setup lang="ts">
defineProps<{
  name:
    | 'matrix'
    | 'flask'
    | 'book'
    | 'theme'
    | 'moon'
    | 'github'
    | 'adjust'
    | 'lock'
    | 'share'
    | 'close'
    | 'copy'
    | 'idea'
    | 'arrow'
    | 'down'
    | 'check'
    | 'axis'
    | 'strict'
    | 'loose'
    | 'none'
    | 'swap'
    | 'zoom'
    | 'fit'
    | 'cursor'
    | 'expand'
    | 'shrink'
    | 'panel'
    | 'reset'
    | 'transform'
    | 'number'
    | 'cubes'
    | 'pen'
}>()
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linejoin="round"
    stroke-linecap="round"
    fill="none"
    aria-hidden="true"
  >
    <g v-if="name === 'matrix'">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </g>
    <g v-if="name === 'flask'"><path d="M9 3h6M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7.5 14h9" /></g>
    <g v-if="name === 'book'"><path d="M12 6q-4-3-10-1v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14" /></g>
    <g v-if="name === 'theme'">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" />
    </g>
    <g v-if="name === 'moon'"><path d="M20.8 14.1A9 9 0 1 1 10 3.2a7.3 7.3 0 0 0 10.8 10.9Z" /></g>
    <g v-if="name === 'github'">
      <path
        d="M9 21c-4 1.3-4-2-6-2.5m12 3v-3a3.6 3.6 0 0 0-1-2.6c3.4-.4 7-1.7 7-7.6A5.7 5.7 0 0 0 19.5 4a6 6 0 0 0-.1-3S18.2.6 15 2.5a15 15 0 0 0-6 0C5.8.6 4.6 1 4.6 1a6 6 0 0 0-.1 3A5.7 5.7 0 0 0 3 8.3c0 5.9 3.6 7.2 7 7.6a3.5 3.5 0 0 0-1 2.6v3"
      />
    </g>
    <g v-if="name === 'adjust'">
      <path d="M3 7h4m4 0h10M3 17h10m4 0h4" />
      <circle cx="9" cy="7" r="2.4" />
      <circle cx="15" cy="17" r="2.4" />
    </g>
    <g v-if="name === 'lock'">
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
    </g>
    <g v-if="name === 'share'"><path d="M12 15V2m-5 5 5-5 5 5M8 10H5q-2 0-2 2v7q0 2 2 2h14q2 0 2-2v-7q0-2-2-2h-3" /></g>
    <g v-if="name === 'close'"><path d="M5 5l14 14M5 19 19 5" /></g>
    <g v-if="name === 'copy'">
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 5q0-2-2-2H5Q3 3 3 5v9q0 2 2 2" />
    </g>
    <g v-if="name === 'idea'"><path d="M9 17v-1c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8v1zM10 21h4" /></g>
    <g v-if="name === 'arrow'"><path d="M3 12h17m-6-6 6 6-6 6" /></g>
    <g v-if="name === 'down'"><path d="m6 9 6 6 6-6" /></g>
    <g v-if="name === 'check'"><path d="m4 13 5 5L20 6" /></g>
    <g v-if="name === 'axis'"><path d="M4 20 20 4M10 4H4v6m10 10h6v-6" /></g>
    <g v-if="name === 'strict'"><path d="M5 5.5h14M5 12h14M5 18.5h14" /></g>
    <g v-if="name === 'loose'"><path d="M5 8.5h14M5 15.5h14" /></g>
    <g v-if="name === 'none'"><path d="M5 8.5h14M5 15.5h14M16.5 4l-9 16" /></g>
    <g v-if="name === 'swap'"><path d="M3 7h17l-4-4M21 17H4l4 4" /></g>
    <g v-if="name === 'zoom'">
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6M7 10h6m-3-3v6" />
    </g>
    <g v-if="name === 'fit'">
      <path d="M3 9V4h5m8 0h5v5m0 6v5h-5M3 15v5h5" />
      <rect x="8" y="8" width="8" height="8" rx="1" />
    </g>
    <g v-if="name === 'cursor'"><path d="m4 3 16 9-7 1-3 7z" /></g>
    <g v-if="name === 'expand'"><path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5" /></g>
    <g v-if="name === 'shrink'"><path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5" /></g>
    <g v-if="name === 'panel'">
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
      <path d="M15 4v16M8 9l3 3-3 3" />
    </g>
    <g v-if="name === 'reset'"><path d="M4 5v6h6M4 11a8 8 0 1 1 2 7" /></g>
    <g v-if="name === 'transform'"><path d="M3 7h17m-4-4 4 4-4 4m5 6H4m4-4-4 4 4 4" /></g>
    <g v-if="name === 'number'"><path d="M5 8h15M4 16h15M10 4l-3 16M17 4l-3 16" /></g>
    <g v-if="name === 'cubes'"><path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5" /></g>
    <g v-if="name === 'pen'"><path d="M4 20l4.5-1L21 6.5 17.5 3 5 15.5 4 20ZM14.5 6 18 9.5" /></g>
  </svg>
</template>

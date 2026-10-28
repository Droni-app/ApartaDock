<template>
  <figure class="space-y-2">
    <img
      v-if="src"
      :src="src"
      :alt="alt"
      class="mx-auto max-h-[32rem] w-full rounded object-contain shadow-md shadow-slate-900/20"
    />
    <div
      v-else
      role="img"
      :aria-label="alt"
      class="flex min-h-48 flex-col items-center justify-center gap-2 rounded border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
    >
      <i class="mdi mdi-image-outline text-4xl" />
      <span class="font-medium">Imagen pendiente</span>
      <code v-if="file" class="text-xs">src/assets/img/guides/{{ file }}</code>
      <span class="max-w-md text-xs">{{ alt }}</span>
    </div>
    <figcaption v-if="caption" class="text-center text-sm text-slate-600 dark:text-slate-400">
      {{ caption }}
    </figcaption>
  </figure>
</template>
<script setup lang="ts">
/**
 * Figure for help guides. Without `src` it renders a placeholder showing the
 * expected file so the guide can ship before its screenshots exist.
 */
defineProps<{
  src?: string
  alt: string
  caption?: string
  file?: string
}>()
</script>

<template>
  <form class="space-y-3" @submit.prevent="emit('submit')">
    <WysiwygEditor v-model="content" />
    <DuiLabel class="block" title="Adjunto (opcional)" help-text="Enlace al documento (PDF o imagen).">
      <AttachmentUrlInput v-model="attachment" accept="image/*,application/pdf" />
    </DuiLabel>
    <slot />
    <DuiAlert v-if="errorMessage" color="danger" variant="outline">
      {{ errorMessage }}
    </DuiAlert>
    <DuiButton type="submit" color="primary" :loading :disabled="!hasContent">
      <i class="mdi mdi-send-outline" />
      Enviar respuesta
    </DuiButton>
  </form>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { DuiAlert, DuiButton, DuiLabel } from '@dronico/droni-kit'
import AttachmentUrlInput from '@/components/AttachmentUrlInput.vue'
import WysiwygEditor from '@/components/WysiwygEditor.vue'

defineProps<{
  loading?: boolean
  errorMessage?: string
}>()

const emit = defineEmits<{ submit: [] }>()

const content = defineModel<string>('content', { required: true })
const attachment = defineModel<string | null>('attachment', { default: null })

// The editor leaves empty markup like <p><br></p> when cleared
const hasContent = computed(() => content.value.replace(/<[^>]*>/g, '').trim().length > 0)
</script>

<template>
  <DuiCard>
    <div class="flex gap-3">
      <div class="shrink-0 text-4xl text-gray-500 dark:text-slate-400">
        <i class="mdi" :class="ticketStatusIcon(ticket.status)" />
      </div>
      <div class="min-w-0 flex-1 space-y-2">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <h3 class="min-w-0 break-words text-lg font-semibold text-slate-900 dark:text-slate-100">
            <RouterLink :to="`/user/tickets/${ticket.id}`" class="hover:text-primary-600 hover:underline">
              <span class="text-gray-500 dark:text-slate-400">#{{ ticket.id }}</span>
              {{ ticket.name }}
            </RouterLink>
          </h3>
          <div class="flex flex-wrap gap-2">
            <DuiBadge :color="ticketPriorityColor(ticket.priority)" variant="outline" size="sm">
              Prioridad: {{ ticketPriorityLabel(ticket.priority) }}
            </DuiBadge>
            <DuiBadge :color="ticketStatusColor(ticket.status)" variant="soft" size="sm">
              {{ ticketStatusLabel(ticket.status) }}
            </DuiBadge>
          </div>
        </div>

        <p class="text-sm text-gray-600 dark:text-slate-300">
          {{ ticketStatusDescription(ticket.status) }}
        </p>

        <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-slate-400">
          <span><i class="mdi mdi-home-outline" /> {{ ticket.unit?.name ?? '-' }}</span>
          <span><i class="mdi mdi-account-group-outline" /> {{ ownersLabel }}</span>
          <span><i class="mdi mdi-calendar-outline" /> Creado {{ formatDate(ticket.createdAt) }}</span>
          <span v-if="ticket.updatedAt !== ticket.createdAt">
            <i class="mdi mdi-update" /> Actualizado {{ formatDate(ticket.updatedAt) }}
          </span>
          <span><i class="mdi mdi-comment-text-multiple-outline" /> {{ repliesLabel }}</span>
          <span v-if="ticket.attachment"><i class="mdi mdi-attachment" /> Con adjunto</span>
        </div>
      </div>
      <RouterLink
        :to="`/user/tickets/${ticket.id}`"
        class="hidden shrink-0 self-center text-2xl text-gray-400 hover:text-primary-600 sm:block"
        aria-label="Ver detalle"
      >
        <i class="mdi mdi-chevron-right" />
      </RouterLink>
    </div>
  </DuiCard>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { DuiBadge, DuiCard } from '@dronico/droni-kit'
import type { Ticket } from '@/types/user/tickets'
import { formatDate } from '@/utils/helpers'
import {
  ticketOwnerLabel,
  ticketPriorityColor,
  ticketPriorityLabel,
  ticketStatusColor,
  ticketStatusDescription,
  ticketStatusIcon,
  ticketStatusLabel,
} from '@/utils/tickets'

const props = defineProps<{
  ticket: Ticket
}>()

const ownersLabel = computed(() => props.ticket.owners.map(ticketOwnerLabel).join(', ') || 'Sin destinatario')

const repliesLabel = computed(() => {
  const count = props.ticket.repliesCount ?? 0
  if (count === 0) return 'Sin respuestas'
  return count === 1 ? '1 respuesta' : `${count} respuestas`
})
</script>

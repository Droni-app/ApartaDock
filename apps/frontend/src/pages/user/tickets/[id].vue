<template>
  <div class="space-y-6">
    <UiTitlePage
      :title="ticket ? `PQR #${ticket.id}` : 'Detalle del PQR'"
      description="Consulta el estado de tu petición, queja o reclamo y las respuestas recibidas."
    >
      <DuiButton variant="ghost" color="neutral" to="/user/tickets">
        <i class="mdi mdi-arrow-left" />
        Volver
      </DuiButton>
    </UiTitlePage>

    <DuiAlert v-if="error" color="danger" variant="outline">
      {{ error }}
    </DuiAlert>

    <p v-if="loading && !ticket" class="text-gray-500 dark:text-slate-400">Cargando...</p>

    <div v-if="ticket" class="space-y-6">
      <DuiCard>
        <div class="mb-4 flex flex-wrap items-start justify-between gap-2">
          <h2 class="min-w-0 break-words text-xl font-semibold text-slate-900 dark:text-slate-100">
            {{ ticket.name }}
          </h2>
          <DuiBadge :color="ticketStatusColor(ticket.status)" variant="soft">
            <i class="mdi mr-1" :class="ticketStatusIcon(ticket.status)" />
            {{ ticketStatusLabel(ticket.status) }}
          </DuiBadge>
        </div>
        <p class="mb-4 text-sm text-gray-600 dark:text-slate-300">
          {{ ticketStatusDescription(ticket.status) }}
        </p>

        <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Unidad</dt>
            <dd class="text-slate-900 dark:text-slate-100">{{ ticket.unit?.name ?? '-' }}</dd>
          </div>
          <div>
            <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Prioridad</dt>
            <dd>
              <DuiBadge :color="ticketPriorityColor(ticket.priority)" variant="outline" size="sm">
                {{ ticketPriorityLabel(ticket.priority) }}
              </DuiBadge>
            </dd>
          </div>
          <div>
            <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Dirigido a</dt>
            <dd class="flex flex-wrap gap-1">
              <DuiBadge v-for="owner in ticket.owners" :key="owner" color="neutral" variant="soft" size="sm">
                {{ ticketOwnerLabel(owner) }}
              </DuiBadge>
              <span v-if="!ticket.owners.length" class="text-slate-900 dark:text-slate-100">-</span>
            </dd>
          </div>
          <div>
            <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Creado</dt>
            <dd class="text-slate-900 dark:text-slate-100">{{ formatDate(ticket.createdAt) }}</dd>
          </div>
          <div>
            <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Última actualización</dt>
            <dd class="text-slate-900 dark:text-slate-100">{{ formatDate(ticket.updatedAt) }}</dd>
          </div>
        </dl>
      </DuiCard>

      <DuiCard title="Solicitud">
        <article
          class="prose max-w-none break-words dark:prose-invert"
          v-html="sanitizeHtml(ticket.content ?? '')"
        />
        <div v-if="ticket.attachment" class="mt-4">
          <p class="mb-1 text-xs uppercase text-gray-500 dark:text-slate-400">Adjunto</p>
          <AttachmentOpen :attachment="ticket.attachment" />
        </div>
      </DuiCard>

      <DuiCard title="Respuestas">
        <p v-if="!ticket.replies?.length" class="text-sm text-gray-500 dark:text-slate-400">
          Aún no hay respuestas a este PQR. Te avisaremos aquí cuando sea atendido.
        </p>
        <ol v-else class="space-y-4">
          <li
            v-for="reply in ticket.replies"
            :key="reply.id"
            class="rounded-md border p-4"
            :class="reply.userId === ticket.userId
              ? 'border-gray-200 dark:border-slate-700'
              : 'border-primary-200 bg-primary-50/50 dark:border-primary-900 dark:bg-primary-950/30'"
          >
            <div class="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span class="font-semibold text-slate-900 dark:text-slate-100">
                {{ replyAuthor(reply) }}
              </span>
              <span class="text-xs text-gray-500 dark:text-slate-400">{{ formatDate(reply.createdAt) }}</span>
            </div>
            <div
              class="prose prose-sm max-w-none break-words dark:prose-invert"
              v-html="sanitizeHtml(reply.content ?? '')"
            />
            <AttachmentOpen v-if="reply.attachment" class="mt-3" :attachment="reply.attachment" />
          </li>
        </ol>
      </DuiCard>

      <DuiCard title="Responder">
        <p v-if="ticket.status === 'close'" class="text-sm text-gray-500 dark:text-slate-400">
          Este PQR está cerrado y ya no admite respuestas. Si necesitas algo más, radica un nuevo PQR.
        </p>
        <p v-else-if="ticket.status === 'rejected'" class="text-sm text-gray-500 dark:text-slate-400">
          Este PQR fue rechazado y ya no admite respuestas. Si consideras que tu caso debe revisarse de nuevo, radica un nuevo PQR.
        </p>
        <template v-else>
          <p class="mb-3 text-sm text-gray-600 dark:text-slate-300">
            Agrega información adicional o responde a las preguntas del personal que atiende tu PQR.
          </p>
          <TicketReplyForm
            v-model:content="newReply.content"
            v-model:attachment="newReply.attachment"
            :loading="replying"
            :error-message="replyError"
            @submit="submitReply"
          />
        </template>
      </DuiCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { AxiosError } from 'axios'
import { DuiAlert, DuiBadge, DuiButton, DuiCard, useToast } from '@dronico/droni-kit'
import UiTitlePage from '@/components/Ui/TitlePage.vue'
import AttachmentOpen from '@/components/AttachmentOpen.vue'
import TicketReplyForm from '@/components/tickets/ReplyForm.vue'
import { api } from '@/services/api'
import type { ApiErrorResponse } from '@/types/api'
import type { Ticket, TicketReply } from '@/types/user/tickets'
import { formatDate } from '@/utils/helpers'
import { sanitizeHtml } from '@/utils/sanitizeHtml'
import { ROLE_META } from '@/utils/roles'
import {
  ticketOwnerLabel,
  ticketPriorityColor,
  ticketPriorityLabel,
  ticketStatusColor,
  ticketStatusDescription,
  ticketStatusIcon,
  ticketStatusLabel,
} from '@/utils/tickets'

const route = useRoute()
const toast = useToast()
const ticketId = route.params.id as string

const ticket = ref<Ticket | null>(null)
const loading = ref(false)
const error = ref('')

const newReply = ref<{ content: string; attachment: string | null }>({ content: '', attachment: null })
const replying = ref(false)
const replyError = ref('')

function replyAuthor(reply: TicketReply) {
  if (reply.userId === ticket.value?.userId) return 'Tú'
  const name = reply.user?.fullName || 'Usuario'
  const role = reply.user ? ROLE_META[reply.user.role]?.label : undefined
  return role ? `${name} · ${role}` : name
}

function extractErrorMessage(err: unknown, fallback: string) {
  const axiosError = err as AxiosError<ApiErrorResponse>
  const body = axiosError.response?.data
  if (axiosError.response?.status === 404) {
    return 'No encontramos este PQR o no tienes acceso a él.'
  }
  return (
    body?.errors?.[0]?.message ??
    body?.message ??
    (err instanceof Error ? err.message : fallback)
  )
}

async function fetchTicket() {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get<Ticket>(`/user/tickets/${ticketId}`)
    ticket.value = response.data
  } catch (err) {
    ticket.value = null
    error.value = extractErrorMessage(err, 'Error inesperado al cargar el PQR.')
  } finally {
    loading.value = false
  }
}

async function submitReply() {
  replying.value = true
  replyError.value = ''

  try {
    await api.post<TicketReply>(`/user/tickets/${ticketId}/replies`, {
      content: newReply.value.content,
      attachment: newReply.value.attachment || null,
    })
    newReply.value = { content: '', attachment: null }
    toast.success('Respuesta enviada.')
    await fetchTicket()
  } catch (err) {
    replyError.value = extractErrorMessage(err, 'Error inesperado al enviar la respuesta.')
  } finally {
    replying.value = false
  }
}

onMounted(fetchTicket)
</script>

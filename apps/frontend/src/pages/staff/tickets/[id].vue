<template>
  <div class="space-y-6">
    <UiTitlePage
      :title="ticket ? `PQR #${ticket.id}` : 'Detalle del PQR'"
      description="Revisa la solicitud, actualiza su estado y responde al residente."
    >
      <DuiButton variant="ghost" color="neutral" to="/staff/tickets">
        <i class="mdi mdi-arrow-left" />
        Volver
      </DuiButton>
    </UiTitlePage>

    <DuiAlert v-if="error" color="danger" variant="outline">
      {{ error }}
    </DuiAlert>

    <p v-if="loading && !ticket" class="text-gray-500 dark:text-slate-400">Cargando...</p>

    <div v-if="ticket" class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div class="space-y-6 lg:col-span-2">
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
            Aún no hay respuestas a este PQR.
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
          <TicketReplyForm
            v-model:content="newReply.content"
            v-model:attachment="newReply.attachment"
            :loading="replying"
            :error-message="replyError"
            @submit="submitReply"
          >
            <DuiLabel class="block" title="Cambiar estado a" help-text="Se aplica al enviar la respuesta.">
              <DuiSelect v-model="newReply.status" :options="replyStatusOptions" block />
            </DuiLabel>
          </TicketReplyForm>
        </DuiCard>
      </div>

      <div class="space-y-6">
        <DuiCard title="Gestión">
          <form class="space-y-3" @submit.prevent="saveManagement">
            <DuiLabel class="block" title="Estado">
              <DuiSelect v-model="management.status" :options="statusSelectOptions" block />
            </DuiLabel>
            <DuiLabel class="block" title="Prioridad">
              <DuiSelect v-model="management.priority" :options="prioritySelectOptions" block />
            </DuiLabel>
            <DuiButton type="submit" color="primary" variant="outline" :loading="saving" :disabled="!managementChanged">
              <i class="mdi mdi-content-save-outline" />
              Guardar cambios
            </DuiButton>
          </form>
        </DuiCard>

        <DuiCard title="Información">
          <dl class="space-y-3">
            <div>
              <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Residente</dt>
              <dd class="text-slate-900 dark:text-slate-100">{{ ticket.user?.fullName || '-' }}</dd>
            </div>
            <div v-if="ticket.user?.phone">
              <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Teléfono</dt>
              <dd class="text-slate-900 dark:text-slate-100">{{ ticket.user.phone }}</dd>
            </div>
            <div>
              <dt class="text-xs uppercase text-gray-500 dark:text-slate-400">Unidad</dt>
              <dd class="text-slate-900 dark:text-slate-100">{{ ticket.unit?.name ?? '-' }}</dd>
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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { AxiosError } from 'axios'
import { DuiAlert, DuiBadge, DuiButton, DuiCard, DuiLabel, DuiSelect, useToast } from '@dronico/droni-kit'
import UiTitlePage from '@/components/Ui/TitlePage.vue'
import AttachmentOpen from '@/components/AttachmentOpen.vue'
import TicketReplyForm from '@/components/tickets/ReplyForm.vue'
import { api } from '@/services/api'
import { getAuthUser } from '@/composables/useAuth'
import type { ApiErrorResponse } from '@/types/api'
import type { NewTicketReply, Ticket, TicketReply, TicketUpdate } from '@/types/staff/tickets'
import { formatDate } from '@/utils/helpers'
import { sanitizeHtml } from '@/utils/sanitizeHtml'
import { ROLE_META } from '@/utils/roles'
import {
  ticketOwnerLabel,
  ticketPriorityOptions,
  ticketStatusColor,
  ticketStatusIcon,
  ticketStatusLabel,
  ticketStatusOptions,
} from '@/utils/tickets'

const route = useRoute()
const toast = useToast()
const ticketId = route.params.id as string
const currentUserId = getAuthUser()?.id

const ticket = ref<Ticket | null>(null)
const loading = ref(false)
const error = ref('')

const management = reactive({ status: '', priority: '' })
const saving = ref(false)

const newReply = ref<NewTicketReply>({ content: '', attachment: null, status: '' })
const replying = ref(false)
const replyError = ref('')

const statusSelectOptions = ticketStatusOptions.map(({ value, label }) => ({ value, label }))
const replyStatusOptions = [{ value: '', label: 'Sin cambio' }, ...statusSelectOptions]
const prioritySelectOptions = [
  { value: '', label: 'Sin asignar' },
  ...ticketPriorityOptions.map(({ value, label }) => ({ value, label })),
]

const managementChanged = computed(() =>
  !!ticket.value &&
  (management.status !== ticket.value.status || management.priority !== (ticket.value.priority ?? ''))
)

function replyAuthor(reply: TicketReply) {
  if (reply.userId === currentUserId) return 'Tú'
  const name = reply.user?.fullName || 'Usuario'
  if (reply.userId === ticket.value?.userId) return `${name} · Residente`
  const role = reply.user ? ROLE_META[reply.user.role]?.label : undefined
  return role ? `${name} · ${role}` : name
}

function extractErrorMessage(err: unknown, fallback: string) {
  const axiosError = err as AxiosError<ApiErrorResponse>
  const body = axiosError.response?.data
  if (axiosError.response?.status === 404) {
    return 'No encontramos este PQR o no está dirigido a tu rol.'
  }
  return (
    body?.errors?.[0]?.message ??
    body?.message ??
    (err instanceof Error ? err.message : fallback)
  )
}

function syncManagement() {
  management.status = ticket.value?.status ?? ''
  management.priority = ticket.value?.priority ?? ''
}

async function fetchTicket() {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get<Ticket>(`/staff/tickets/${ticketId}`)
    ticket.value = response.data
    syncManagement()
  } catch (err) {
    ticket.value = null
    error.value = extractErrorMessage(err, 'Error inesperado al cargar el PQR.')
  } finally {
    loading.value = false
  }
}

async function saveManagement() {
  saving.value = true

  try {
    const payload: TicketUpdate = {
      status: management.status,
      priority: management.priority || null,
    }
    await api.put<Ticket>(`/staff/tickets/${ticketId}`, payload)
    toast.success('PQR actualizado.')
    await fetchTicket()
  } catch (err) {
    toast.error(extractErrorMessage(err, 'Error inesperado al actualizar el PQR.'))
  } finally {
    saving.value = false
  }
}

async function submitReply() {
  replying.value = true
  replyError.value = ''

  try {
    await api.post<TicketReply>(`/staff/tickets/${ticketId}/replies`, {
      content: newReply.value.content,
      attachment: newReply.value.attachment || null,
      status: newReply.value.status || undefined,
    })
    newReply.value = { content: '', attachment: null, status: '' }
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

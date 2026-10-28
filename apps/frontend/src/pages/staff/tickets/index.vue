<template>
  <div class="space-y-6">
    <UiTitlePage
      title="Bandeja de PQRs"
      :description="isAdmin
        ? 'Peticiones, quejas y reclamos radicados por los residentes.'
        : `Peticiones, quejas y reclamos dirigidos a ${ticketOwnerLabel(role).toLowerCase()}.`"
    />

    <DuiAlert v-if="error" color="danger" variant="outline">
      {{ error }}
    </DuiAlert>

    <div class="flex flex-wrap gap-2">
      <DuiButton
        size="sm"
        :variant="filters.status === '' ? 'solid' : 'outline'"
        color="neutral"
        @click="filterByStatus('')"
      >
        Todos ({{ summaryTotal }})
      </DuiButton>
      <DuiButton
        v-for="option in ticketStatusOptions"
        :key="option.value"
        size="sm"
        :variant="filters.status === option.value ? 'solid' : 'outline'"
        :color="option.color"
        @click="filterByStatus(option.value)"
      >
        <i class="mdi mr-1" :class="option.icon" />
        {{ option.label }} ({{ statusCount(option.value) }})
      </DuiButton>
    </div>

    <form class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" @submit.prevent="handleSearch">
      <DuiLabel title="Buscar">
        <DuiInput v-model="filters.q" placeholder="Asunto, unidad o residente" block />
      </DuiLabel>
      <DuiLabel title="Estado">
        <DuiSelect v-model="filters.status" :options="statusFilterOptions" block />
      </DuiLabel>
      <DuiLabel title="Prioridad">
        <DuiSelect v-model="filters.priority" :options="priorityFilterOptions" block />
      </DuiLabel>
      <DuiLabel v-if="isAdmin" title="Dirigido a">
        <DuiSelect v-model="filters.owner" :options="ownerFilterOptions" block />
      </DuiLabel>

      <div class="col-span-full flex gap-2">
        <DuiButton type="submit" color="primary">
          <i class="mdi mdi-magnify mr-1"></i>
          Filtrar
        </DuiButton>
        <DuiButton type="button" variant="outline" color="neutral" @click="handleClear">
          Limpiar
        </DuiButton>
      </div>
    </form>

    <DuiTable
      :loading="loading"
      :columns="columns"
      :rows="tableRows"
      :pagination="tablePagination"
      @paginate="handlePageChange"
    >
      <template #name="row">
        <RouterLink :to="`/staff/tickets/${row.id}`" class="font-medium hover:text-primary-600 hover:underline">
          <span class="text-gray-500 dark:text-slate-400">#{{ row.id }}</span>
          {{ row.name }}
        </RouterLink>
      </template>
      <template #priority="row">
        <DuiBadge :color="ticketPriorityColor(row.priority)" variant="outline" size="sm">
          {{ ticketPriorityLabel(row.priority) }}
        </DuiBadge>
      </template>
      <template #status="row">
        <DuiBadge :color="ticketStatusColor(row.status)" variant="soft" size="sm">
          {{ ticketStatusLabel(row.status) }}
        </DuiBadge>
      </template>
      <template #actions="row">
        <DuiButton size="sm" variant="outline" :to="`/staff/tickets/${row.id}`">
          Ver
        </DuiButton>
      </template>
    </DuiTable>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { AxiosError } from 'axios'
import { DuiAlert, DuiBadge, DuiButton, DuiInput, DuiLabel, DuiSelect, DuiTable } from '@dronico/droni-kit'
import UiTitlePage from '@/components/Ui/TitlePage.vue'
import { api } from '@/services/api'
import { getAuthUser } from '@/composables/useAuth'
import type { ApiErrorResponse, PaginatedResponse } from '@/types/api'
import type { Ticket, TicketStatusSummary } from '@/types/staff/tickets'
import { formatDate } from '@/utils/helpers'
import {
  ticketOwnerLabel,
  ticketOwnerOptions,
  ticketPriorityColor,
  ticketPriorityLabel,
  ticketPriorityOptions,
  ticketStatusColor,
  ticketStatusLabel,
  ticketStatusOptions,
} from '@/utils/tickets'

const role = getAuthUser()?.role ?? ''
const isAdmin = role === 'admin'

const tickets = ref<Ticket[]>([])
const summary = ref<TicketStatusSummary[]>([])
const loading = ref(false)
const error = ref('')
const total = ref(0)
const currentPage = ref(1)
const perPage = ref(20)

const filters = reactive({
  q: '',
  status: '',
  priority: '',
  owner: '',
})

const statusFilterOptions = [
  { value: '', label: 'Todos' },
  ...ticketStatusOptions.map(({ value, label }) => ({ value, label })),
]
const priorityFilterOptions = [
  { value: '', label: 'Todas' },
  { value: 'none', label: 'Sin asignar' },
  ...ticketPriorityOptions.map(({ value, label }) => ({ value, label })),
]
const ownerFilterOptions = [{ value: '', label: 'Todos' }, ...ticketOwnerOptions]

const columns = [
  { name: 'name', label: 'Asunto' },
  { name: 'unitName', label: 'Unidad' },
  { name: 'requester', label: 'Residente' },
  { name: 'ownersLabel', label: 'Dirigido a' },
  { name: 'priority', label: 'Prioridad' },
  { name: 'status', label: 'Estado' },
  { name: 'repliesCount', label: 'Respuestas' },
  { name: 'updatedAtLabel', label: 'Actualizado' },
  { name: 'actions', label: '' },
]

const summaryTotal = computed(() => summary.value.reduce((sum, row) => sum + row.total, 0))
const tablePagination = computed(() => ({
  page: currentPage.value,
  perPage: perPage.value,
  total: total.value,
}))
const tableRows = computed(() =>
  tickets.value.map((ticket) => ({
    ...ticket,
    unitName: ticket.unit?.name ?? '-',
    requester: ticket.user?.fullName || '-',
    ownersLabel: ticket.owners.map(ticketOwnerLabel).join(', ') || '-',
    repliesCount: ticket.repliesCount ?? 0,
    updatedAtLabel: formatDate(ticket.updatedAt),
  }))
)

function statusCount(status: string) {
  return summary.value.find((row) => row.status === status)?.total ?? 0
}

function extractErrorMessage(err: unknown, fallback: string) {
  const axiosError = err as AxiosError<ApiErrorResponse>
  const body = axiosError.response?.data
  return (
    body?.errors?.[0]?.message ??
    body?.message ??
    (err instanceof Error ? err.message : fallback)
  )
}

async function fetchSummary() {
  try {
    const response = await api.get<TicketStatusSummary[]>('/staff/tickets/summary')
    summary.value = response.data
  } catch {
    summary.value = []
  }
}

async function fetchTickets(page = currentPage.value) {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get<PaginatedResponse<Ticket>>('/staff/tickets', {
      params: {
        page,
        perPage: perPage.value,
        q: filters.q || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        owner: filters.owner || undefined,
      },
    })
    const payload = response.data
    tickets.value = Array.isArray(payload.data) ? payload.data : []
    currentPage.value = payload.meta?.currentPage ?? page
    perPage.value = payload.meta?.perPage ?? perPage.value
    total.value = payload.meta?.total ?? tickets.value.length
  } catch (err) {
    tickets.value = []
    total.value = 0
    error.value = extractErrorMessage(err, 'Error inesperado al cargar los PQRs.')
  } finally {
    loading.value = false
  }
}

function handlePageChange(page: number) {
  fetchTickets(page)
}

function handleSearch() {
  fetchTickets(1)
}

function filterByStatus(status: string) {
  filters.status = status
  fetchTickets(1)
}

function handleClear() {
  filters.q = ''
  filters.status = ''
  filters.priority = ''
  filters.owner = ''
  fetchTickets(1)
}

onMounted(() => {
  fetchSummary()
  fetchTickets()
})
</script>

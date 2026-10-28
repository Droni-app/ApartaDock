type BadgeColor = 'primary' | 'neutral' | 'secondary' | 'success' | 'danger' | 'warning'

export const ticketStatusOptions: Array<{ value: string; label: string; color: BadgeColor; icon: string; description: string }> = [
  { value: 'open', label: 'Abierto', color: 'primary', icon: 'mdi-email-open-outline', description: 'Recibido, a la espera de revisión.' },
  { value: 'pending', label: 'Pendiente', color: 'warning', icon: 'mdi-clock-outline', description: 'En revisión, pendiente de respuesta o de información adicional.' },
  { value: 'accepted', label: 'Aceptado', color: 'secondary', icon: 'mdi-check-circle-outline', description: 'Aceptado, se está trabajando en la solución.' },
  { value: 'solved', label: 'Resuelto', color: 'success', icon: 'mdi-check-decagram-outline', description: 'Se dio solución a tu solicitud.' },
  { value: 'rejected', label: 'Rechazado', color: 'danger', icon: 'mdi-close-circle-outline', description: 'La solicitud no fue aceptada.' },
  { value: 'close', label: 'Cerrado', color: 'neutral', icon: 'mdi-lock-outline', description: 'El caso fue cerrado.' },
]

export const ticketPriorityOptions: Array<{ value: string; label: string; color: BadgeColor }> = [
  { value: 'low', label: 'Baja', color: 'neutral' },
  { value: 'medium', label: 'Media', color: 'primary' },
  { value: 'high', label: 'Alta', color: 'warning' },
  { value: 'critical', label: 'Crítica', color: 'danger' },
]

export const ticketOwnerOptions = [
  { value: 'board', label: 'Consejo de administración' },
  { value: 'admin', label: 'Administración' },
  { value: 'security', label: 'Seguridad' },
  { value: 'connivance', label: 'Convivencia' },
]

function findStatus(status: string) {
  return ticketStatusOptions.find((option) => option.value === status)
}

export function ticketStatusLabel(status: string) {
  return findStatus(status)?.label ?? status
}

export function ticketStatusColor(status: string): BadgeColor {
  return findStatus(status)?.color ?? 'neutral'
}

export function ticketStatusIcon(status: string) {
  return findStatus(status)?.icon ?? 'mdi-ticket-outline'
}

export function ticketStatusDescription(status: string) {
  return findStatus(status)?.description ?? ''
}

export function ticketPriorityLabel(priority: string | null) {
  if (!priority) return 'Sin asignar'
  return ticketPriorityOptions.find((option) => option.value === priority)?.label ?? priority
}

export function ticketPriorityColor(priority: string | null): BadgeColor {
  return ticketPriorityOptions.find((option) => option.value === priority)?.color ?? 'neutral'
}

export function ticketOwnerLabel(owner: string) {
  return ticketOwnerOptions.find((option) => option.value === owner)?.label ?? owner
}


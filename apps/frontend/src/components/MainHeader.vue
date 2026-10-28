<template>
  <header class="z-10 sticky top-0 border-b border-slate-200/80 bg-slate-100/80 backdrop-blur-md transition-colors dark:border-white/10 dark:bg-slate-950/80">
    <DuiNavbar :items="navItems"
    underline-color="primary">
      <template #brand>
        <RouterLink to="/" class="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img
            src="/logo.webp"
            alt="ApartaDock logo"
            class="h-9 w-9 rounded-lg object-contain shadow-sm ring-1 ring-black/5 dark:ring-white/10"
          />
          <span class="text-xs font-semibold leading-tight tracking-tight text-slate-900 dark:text-slate-100">Fontibón<br /><span class="font-normal text-slate-500 dark:text-slate-400">Reservado</span></span>
        </RouterLink>
      </template>

      <template #actions>
        <DuiButton size="sm" color="neutral" variant="outline" @click="toggleTheme">
          <i :class="isDark ? 'mdi mdi-weather-sunny' : 'mdi mdi-weather-night'"></i>
        </DuiButton>
        <DuiButton size="sm" color="neutral" variant="outline" to="/profile">
          <i class="mdi mdi-account-circle-outline mr-1"></i>
          Perfil
        </DuiButton>
        <DuiButton size="sm" color="danger" variant="outline" @click="signOut">
          <i class="mdi mdi-logout"></i>
        </DuiButton>
      </template>
    </DuiNavbar>
    <ConsentPolicy />
  </header>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { DuiButton, DuiNavbar } from '@dronico/droni-kit'
import { computed } from 'vue'
import { getAuthUser, useAuth } from '../composables/useAuth'
import { useTheme } from '../composables/useTheme'
import ConsentPolicy from './ConsentPolicy.vue'

const router = useRouter()
const { logout } = useAuth()
const { isDark, toggleTheme } = useTheme()
const isAdmin = computed(() => getAuthUser()?.role === 'admin')
const isBoard = computed(() => ['board', 'admin'].includes(getAuthUser()?.role ?? ''))
const isSecurity = computed(() => ['security', 'admin'].includes(getAuthUser()?.role ?? ''))
const role = computed(() => getAuthUser()?.role ?? '')
const isUser = computed(() => ['user', 'board', 'admin'].includes(getAuthUser()?.role ?? ''))

const navItems = computed(() => [
  {
    label: 'Comunicaciones',
    icon: 'mdi mdi-message-text',
    to: '#',
    children: [
      { label: 'Documentos', to: '/communications/documents' },
    ],
  },
  ...(isUser.value
    ? [
        {
          label: 'Gestión',
          icon: 'mdi mdi-office-building-cog-outline',
          to: '#',
          children: [
            { label: 'Unidades', to: '/user/units' },
            { label: 'Visitantes', to: '/user/visitors' },
            { label: 'Vehículos', to: '/user/vehicles' },
            { label: 'PQRs', to: '/user/tickets' },
          ],
        },
      ]
    : []),
  ...(isBoard.value
    ? [
        {
          label: 'Consejo',
          icon: 'mdi mdi-account-tie-outline',
          to: '#',
          children: [
            { label: 'Solicitudes de parqueo', to: '/board/parking-requests' },
            { label: 'Documentos', to: '/board/documents' },
            { label: 'Bandeja de PQRs', to: '/staff/tickets' },
          ],
        },
      ]
    : []),
  ...(isAdmin.value
    ? [
        {
          label: 'Administrar',
          icon: 'mdi mdi-shield-account-outline',
          to: '#',
          children: [
            { label: 'Unidades', to: '/admin/units' },
            { label: 'Usuarios', to: '/admin/users' },
            { label: 'Imports', to: '/admin/imports' },
            { label: 'Records', to: '/admin/records' },
          ],
        },
      ]
    : []),
  ...(isSecurity.value
    ? [
        {
          label: 'Seguridad',
          icon: 'mdi mdi-shield-lock-outline',
          to: '#',
          children: [
            { label: 'Visitantes', to: '/security/visitors' },
            // admin already reaches the inbox from the board menu
            ...(role.value === 'security' ? [{ label: 'Bandeja de PQRs', to: '/staff/tickets' }] : []),
          ],
        },
      ]
    : []),
])

function signOut() {
  logout()
  router.push('/auth/login')
}
</script>

import { ref } from 'vue'

const suspended = ref(false)

export function setServiceSuspended(value: boolean) {
  suspended.value = value
}

export function useServiceStatus() {
  return { suspended }
}

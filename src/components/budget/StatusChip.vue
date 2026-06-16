<template>
  <q-chip
    :outline="config.outline"
    :color="config.color"
    :text-color="config.textColor"
    :icon="config.icon"
    dense
    size="sm"
  >
    {{ config.label }}
  </q-chip>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, required: true },
})

const STATUS_MAP = {
  DRAFT: { label: 'Draft', outline: true, color: 'grey-5', textColor: 'grey-8', icon: undefined },
  ACTIVE: { label: 'Active', outline: false, color: 'primary', textColor: 'white', icon: undefined },
  APPROVED: { label: 'Approved', outline: false, color: 'primary', textColor: 'white', icon: undefined },
  PENDING: { label: 'Pending', outline: false, color: 'warning', textColor: 'white', icon: undefined },
  PENDING_MOF: { label: 'Pending MoF', outline: false, color: 'warning', textColor: 'white', icon: undefined },
  WARNING: { label: 'Warning', outline: false, color: 'warning', textColor: 'white', icon: undefined },
  SUBMITTED: { label: 'Submitted', outline: false, color: 'positive', textColor: 'white', icon: undefined },
  VERIFIED: { label: 'Verified', outline: false, color: 'info', textColor: 'white', icon: undefined },
  COMPLETED: { label: 'Completed', outline: false, color: 'positive', textColor: 'white', icon: undefined },
  FULLY_PAID: { label: 'Fully Paid', outline: false, color: 'positive', textColor: 'white', icon: undefined },
  PARTIALLY_PAID: { label: 'Partially Paid', outline: false, color: 'warning', textColor: 'white', icon: undefined },
  EXECUTED: { label: 'Executed', outline: false, color: 'positive', textColor: 'white', icon: undefined },
  REJECTED: { label: 'Rejected', outline: false, color: 'negative', textColor: 'white', icon: undefined },
  CANCELLED: { label: 'Cancelled', outline: false, color: 'negative', textColor: 'white', icon: undefined },
  BLOCKED: { label: 'Blocked', outline: false, color: 'negative', textColor: 'white', icon: undefined },
  ERROR: { label: 'Error', outline: false, color: 'negative', textColor: 'white', icon: undefined },
  FROZEN: { label: 'Frozen', outline: true, color: 'grey-5', textColor: 'grey-8', icon: 'lock' },
  CLOSED: { label: 'Closed', outline: true, color: 'grey-5', textColor: 'grey-8', icon: 'lock' },
  LOCKED: { label: 'Locked', outline: true, color: 'grey-5', textColor: 'grey-8', icon: 'lock' },
}

const config = computed(() => {
  return (
    STATUS_MAP[props.status] || {
      label: props.status,
      outline: true,
      color: 'grey-5',
      textColor: 'grey-8',
    }
  )
})
</script>

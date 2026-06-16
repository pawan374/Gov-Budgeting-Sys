<template>
  <ConfirmDestructiveDialog
    :model-value="modelValue"
    title="Lock Budget"
    :message="lockMessage"
    confirm-label="Lock Budget"
    confirm-color="warning"
    confirm-icon="lock"
    @update:model-value="$emit('update:modelValue', $event)"
    @confirm="onConfirm"
  />
</template>

<script setup>
import { computed } from 'vue'
import { useBudgetEntryStore } from '@/stores/budget-entry'
import { formatNPR } from '@/utils/formatNPR'
import ConfirmDestructiveDialog from '@/components/budget/ConfirmDestructiveDialog.vue'

defineProps({
  modelValue: Boolean,
})

const emit = defineEmits(['update:modelValue', 'locked'])
const store = useBudgetEntryStore()

const lockMessage = computed(() => {
  const t = store.totals
  const b = store.typeBreakdown
  return `Total Approved: ${formatNPR(t.approved)} | ${store.lines.length} lines | Recurrent: ${b.recurrent} | Capital: ${b.capital} | Financial: ${b.financial}. Once locked, changes require Chief Account Officer approval.${
    store.appropriationMismatch ? ' WARNING: Total does not match Appropriation Act total.' : ''
  }`
})

function onConfirm() {
  store.lockBudget()
  emit('locked')
  emit('update:modelValue', false)
}
</script>

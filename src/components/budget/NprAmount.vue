<template>
  <span :class="['npr-amount', `npr-amount--${size}`, color ? `text-${color}` : '']">
    {{ formatted }}
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { formatNPR } from '@/utils/formatNPR'

const props = defineProps({
  amount: { type: Number, default: null },
  size: { type: String, default: 'md' },
  color: { type: String, default: '' },
})

const formatted = computed(() => formatNPR(props.amount))
</script>

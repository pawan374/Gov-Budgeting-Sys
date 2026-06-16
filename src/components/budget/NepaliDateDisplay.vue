<template>
  <div>
    <div class="text-body2 text-weight-medium">{{ bsDate }}</div>
    <div v-if="showAd" class="text-caption text-grey-6">{{ adDate }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatBS, formatAD } from '@/utils/nepaliDate'

const props = defineProps({
  adDate: { type: String, default: '' },
  showAd: { type: Boolean, default: true },
  bsPattern: { type: String, default: 'YYYY MMMM DD' },
})

const bsDate = computed(() => formatBS(props.adDate, props.bsPattern))
const adDate = computed(() => (props.showAd ? `AD: ${formatAD(props.adDate)}` : ''))
</script>

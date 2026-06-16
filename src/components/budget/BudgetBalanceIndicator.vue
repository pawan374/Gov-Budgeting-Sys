<template>
  <div>
    <div class="row items-center q-gutter-sm">
      <q-icon name="fiber_manual_record" :color="dotColor" size="12px" />
      <span class="text-body2">
        Available:
        <NprAmount :amount="available" size="md" :color="dotColor" class="text-weight-medium" />
      </span>
    </div>
    <div class="text-caption text-grey-6 q-mt-xs">
      Released <NprAmount :amount="released" size="sm" /> − Spent
      <NprAmount :amount="spent" size="sm" /> − Committed
      <NprAmount :amount="committed" size="sm" /> = Available
      <NprAmount :amount="available" size="sm" />
    </div>

    <q-chip
      v-if="voucherAmount > 0"
      dense
      class="q-mt-sm"
      :color="chipColor"
      text-color="white"
      icon="payments"
    >
      After voucher:
      <NprAmount :amount="remainingAfter" size="sm" color="white" />
    </q-chip>

    <q-banner v-if="isOverspend" class="q-mt-sm" rounded dense color="negative" text-color="white">
      <template #avatar>
        <q-icon name="error" color="white" />
      </template>
      <div class="text-weight-medium">Budget Exceeded — (बजेट अपर्याप्त)</div>
      <div v-if="headingLabel" class="text-caption">Heading: {{ headingLabel }}</div>
      <div class="text-caption">
        Available: {{ formatNPR(available) }} | Voucher Amount: {{ formatNPR(voucherAmount) }} |
        Overshoot: {{ formatNPR(overshoot) }}
      </div>
      <div class="text-caption">Contact Chief Account Officer for override.</div>
    </q-banner>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { headings, getEffectiveAvailable } from '@/mocks/coa-headings'
import { formatNPR } from '@/utils/formatNPR'
import {
  getBalanceDotColor,
  getRemainingAfterVoucher,
  getVoucherChipColor,
} from '@/utils/balanceColor'
import NprAmount from './NprAmount.vue'

const props = defineProps({
  headingId: { type: String, default: '' },
  heading: { type: Object, default: null },
  voucherAmount: { type: Number, default: 0 },
})

const headingData = computed(() => {
  if (props.heading) return props.heading
  return headings.find((h) => h.id === props.headingId) || null
})

const released = computed(() => headingData.value?.released || 0)
const spent = computed(() => headingData.value?.spent || 0)
const committed = computed(() => headingData.value?.committed || 0)
const approved = computed(() => headingData.value?.approved || 0)
const available = computed(() =>
  headingData.value ? getEffectiveAvailable(headingData.value) : 0,
)

const remainingAfter = computed(() => getRemainingAfterVoucher(available.value, props.voucherAmount))
const isOverspend = computed(() => props.voucherAmount > 0 && remainingAfter.value < 0)
const overshoot = computed(() => (isOverspend.value ? Math.abs(remainingAfter.value) : 0))

const dotColor = computed(() =>
  getBalanceDotColor(available.value, approved.value, released.value),
)
const chipColor = computed(() =>
  getVoucherChipColor(available.value, released.value, props.voucherAmount),
)

const headingLabel = computed(() => {
  if (!headingData.value) return ''
  return `${headingData.value.code} ${headingData.value.nameNp}`
})

defineExpose({ available, isOverspend, remainingAfter })
</script>

<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="width: 760px; max-width: 95vw">
      <q-card-section>
        <div class="text-h6">New Transfer Request (नयाँ रकमान्तर अनुरोध)</div>
      </q-card-section>

      <q-stepper v-model="step" vertical color="primary" animated>
        <q-step :name="1" title="Select Headings" icon="list" :done="step > 1">
          <div class="q-mb-md">
            <BilingualLabel label="Source Heading" label-np="स्रोत शीर्षक" />
            <HeadingSelector v-model="form.sourceHeadingId" filter-appropriated class="q-mt-xs" @select="source = $event" />
            <q-card v-if="source" flat bordered class="q-mt-sm q-pa-sm bg-blue-1">
              <div class="text-caption">Approved: <NprAmount :amount="source.approved" size="sm" /></div>
              <div class="text-caption">Released: <NprAmount :amount="source.released" size="sm" /></div>
              <div class="text-caption">Committed: <NprAmount :amount="source.committed" size="sm" /></div>
              <div class="text-body2 text-weight-medium">Effective Available: <NprAmount :amount="sourceAvailable" /></div>
            </q-card>
          </div>
          <div class="q-mb-md">
            <BilingualLabel label="Destination Heading" label-np="गन्तव्य शीर्षक" />
            <HeadingSelector v-model="form.destHeadingId" filter-appropriated class="q-mt-xs" @select="dest = $event" />
            <q-card v-if="dest" flat bordered class="q-mt-sm q-pa-sm bg-blue-1">
              <div class="text-body2 text-weight-medium">Effective Available: <NprAmount :amount="destAvailable" /></div>
            </q-card>
          </div>

          <q-banner v-for="(b, i) in blockBanners" :key="i" dense rounded class="bg-red-1 text-negative q-mb-sm">
            <template #avatar><q-icon name="error" color="negative" /></template>
            {{ b }}
          </q-banner>

          <q-stepper-navigation>
            <q-btn color="primary" icon="arrow_forward" label="Next" :disable="!!blockBanners.length || !source || !dest" @click="step = 2" />
          </q-stepper-navigation>
        </q-step>

        <q-step :name="2" title="Amount & Justification" icon="edit" :done="step > 2">
          <div class="q-mb-md">
            <BilingualLabel label="Transfer Amount" label-np="रकमान्तर रकम" />
            <q-input v-model.number="form.amount" type="number" outlined dense class="q-mt-xs" />
          </div>
          <q-banner v-if="needsMof" dense rounded color="warning" text-color="white" class="q-mb-md">
            MoF Approval Required: Amount exceeds office transfer limit. A Ministry of Finance approval letter will be required before execution.
          </q-banner>
          <div class="q-mb-md">
            <BilingualLabel label="Justification" label-np="औचित्य" />
            <q-input v-model="form.justification" type="textarea" outlined dense rows="4" class="q-mt-xs" />
            <div class="text-caption" :class="form.justification.length >= 100 ? 'text-positive' : 'text-grey-6'">
              {{ form.justification.length }} / 100 minimum
            </div>
          </div>
          <q-stepper-navigation>
            <q-btn flat icon="arrow_back" label="Back" @click="step = 1" />
            <q-btn color="primary" icon="arrow_forward" label="Next" :disable="form.justification.length < 100 || form.amount <= 0 || form.amount > sourceAvailable" @click="step = 3" />
          </q-stepper-navigation>
        </q-step>

        <q-step :name="3" title="Impact Preview" icon="preview">
          <q-table :rows="impactRows" :columns="impactColumns" dense flat hide-pagination :pagination="{ rowsPerPage: 0 }">
            <template #body-cell-before="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.before" /></q-td></template>
            <template #body-cell-transfer="p"><q-td :props="p" class="text-right">{{ p.row.transfer }}</q-td></template>
            <template #body-cell-after="p"><q-td :props="p" class="text-right" :class="p.row.afterClass"><NprAmount :amount="p.row.after" /></q-td></template>
          </q-table>
          <q-checkbox v-model="confirmed" label="I confirm the above transfer is operationally necessary and complies with the relevant regulations." class="q-mt-md" />
          <q-stepper-navigation>
            <q-btn flat icon="arrow_back" label="Back" @click="step = 2" />
            <q-btn color="primary" icon="send" label="Submit Request" :disable="!confirmed" @click="submit" />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRakamanantarStore } from '@/stores/rakamanantar'
import { getEffectiveAvailable } from '@/mocks/coa-headings'
import { isBeforeAshwinEnd } from '@/utils/nepaliDate'
import { formatNPR } from '@/utils/formatNPR'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'
import HeadingSelector from '@/components/budget/HeadingSelector.vue'
import NprAmount from '@/components/budget/NprAmount.vue'

defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'saved'])

const store = useRakamanantarStore()
const step = ref(1)
const source = ref(null)
const dest = ref(null)
const confirmed = ref(false)

const form = ref({
  sourceHeadingId: '',
  destHeadingId: '',
  amount: 0,
  justification: '',
})

const sourceAvailable = computed(() => (source.value ? getEffectiveAvailable(source.value) : 0))
const destAvailable = computed(() => (dest.value ? getEffectiveAvailable(dest.value) : 0))
const needsMof = computed(() => form.value.amount > store.permissibleLimit)

const blockBanners = computed(() => {
  const blocks = []
  if (isBeforeAshwinEnd()) {
    blocks.push('Q1 Block: Budget transfers are not permitted before Ashwin end (मंसिर).')
  }
  if (dest.value && !dest.value.appropriated) {
    blocks.push(`Unappropriated Destination: ${dest.value.nameNp} has not been appropriated.`)
  }
  if (source.value && dest.value) {
    const sLast = source.value.code.slice(-1)
    const dLast = dest.value.code.slice(-1)
    if ((sLast === '1' && dLast === '2') || (sLast === '2' && dLast === '1')) {
      blocks.push('Cross-Category Blocked: Capital to Recurrent transfers are not permitted.')
    }
  }
  if (source.value && dest.value && source.value.id === dest.value.id) {
    blocks.push('Source and destination must be different.')
  }
  return blocks
})

const impactColumns = [
  { name: 'heading', label: 'Heading', field: 'heading', align: 'left' },
  { name: 'before', label: 'Before Balance', field: 'before', align: 'right' },
  { name: 'transfer', label: 'Transfer', field: 'transfer', align: 'right' },
  { name: 'after', label: 'After Balance', field: 'after', align: 'right' },
]

const impactRows = computed(() => {
  if (!source.value || !dest.value) return []
  return [
    {
      heading: `${source.value.code} ${source.value.nameNp}`,
      before: sourceAvailable.value,
      transfer: `−${formatNPR(form.value.amount)}`,
      after: sourceAvailable.value - form.value.amount,
      afterClass: 'text-negative',
    },
    {
      heading: `${dest.value.code} ${dest.value.nameNp}`,
      before: destAvailable.value,
      transfer: `+${formatNPR(form.value.amount)}`,
      after: destAvailable.value + form.value.amount,
      afterClass: 'text-positive',
    },
  ]
})

function submit() {
  store.submitRequest({ ...form.value })
  emit('saved')
  emit('update:modelValue', false)
  step.value = 1
  confirmed.value = false
}
</script>

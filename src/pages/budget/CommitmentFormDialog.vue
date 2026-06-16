<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="width: 720px; max-width: 95vw">
      <q-card-section class="row items-center">
        <div class="text-h6">New Commitment (नयाँ प्रतिबद्धता)</div>
        <q-space />
        <q-btn flat round icon="close" @click="$emit('update:modelValue', false)" />
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="q-mb-md">
          <BilingualLabel label="Party" label-np="पक्ष" />
          <q-select v-model="form.partyId" :options="partyOptions" emit-value map-options use-input outlined dense class="q-mt-xs" />
          <a href="#" class="text-accent text-caption" @click.prevent>+ New Party</a>
        </div>
        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-6">
            <BilingualLabel label="Contract Reference" label-np="सम्झौता सन्दर्भ" />
            <q-input v-model="form.contractRef" outlined dense class="q-mt-xs" />
          </div>
          <div class="col-6">
            <BilingualLabel label="Contract Date" label-np="सम्झौता मिति" />
            <q-input v-model="form.contractDate" type="date" outlined dense class="q-mt-xs" />
          </div>
        </div>
        <div class="q-mb-md">
          <BilingualLabel label="Budget Heading" label-np="बजेट शीर्षक" />
          <HeadingSelector v-model="form.headingId" filter-appropriated class="q-mt-xs" @select="selectedHeading = $event" />
          <q-banner v-if="selectedHeading" dense rounded class="bg-blue-1 q-mt-sm">
            <BudgetBalanceIndicator :heading="selectedHeading" :voucher-amount="form.contractAmt" />
          </q-banner>
        </div>
        <div class="q-mb-md">
          <BilingualLabel label="Commitment Amount" label-np="प्रतिबद्धता रकम" />
          <q-input v-model.number="form.contractAmt" type="number" outlined dense class="q-mt-xs" />
        </div>
        <div class="q-mb-md">
          <BilingualLabel label="Description" label-np="विवरण" />
          <q-input v-model="form.description" type="textarea" outlined dense rows="3" class="q-mt-xs" />
          <div class="text-caption" :class="form.description.length >= 20 ? 'text-positive' : 'text-grey-6'">
            {{ form.description.length }} / 20 minimum
          </div>
        </div>
        <div class="q-mb-md">
          <BilingualLabel label="Retention Rate (%)" label-np="रिटेन्सन दर" />
          <q-input v-model.number="form.retentionPct" type="number" outlined dense class="q-mt-xs" />
          <div v-if="form.retentionPct > 0" class="text-caption text-grey-6 q-mt-xs">
            Max Retention: {{ formatNPR((form.contractAmt * form.retentionPct) / 100) }}
          </div>
        </div>
        <div>
          <BilingualLabel label="Document Upload" label-np="कागजात अपलोड" />
          <q-file v-model="form.file" outlined dense class="q-mt-xs" accept=".pdf,image/*" />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat icon="close" label="Cancel" @click="$emit('update:modelValue', false)" />
        <q-btn color="primary" icon="save" label="Save Commitment" :disable="!canSave" @click="save" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useCommitmentStore } from '@/stores/commitment'
import { parties, getEffectiveAvailable } from '@/mocks/coa-headings'
import { formatNPR } from '@/utils/formatNPR'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'
import HeadingSelector from '@/components/budget/HeadingSelector.vue'
import BudgetBalanceIndicator from '@/components/budget/BudgetBalanceIndicator.vue'

defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'saved'])

const store = useCommitmentStore()
const selectedHeading = ref(null)

const partyOptions = parties.map((p) => ({ label: p.name, value: p.id }))

const form = ref({
  partyId: '',
  contractRef: '',
  contractDate: new Date().toISOString().slice(0, 10),
  headingId: '',
  contractAmt: 0,
  description: '',
  retentionPct: 0,
  file: null,
  paid: 0,
})

const canSave = computed(() => {
  if (form.value.description.length < 20) return false
  if (selectedHeading.value && form.value.contractAmt > getEffectiveAvailable(selectedHeading.value)) return false
  return form.value.partyId && form.value.headingId && form.value.contractAmt > 0
})

function save() {
  const party = parties.find((p) => p.id === form.value.partyId)
  store.saveCommitment({ ...form.value, party: party?.name, status: 'DRAFT' })
  emit('saved')
  emit('update:modelValue', false)
}
</script>

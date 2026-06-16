<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="min-width: 400px">
      <q-card-section>
        <div class="text-h6">Generate Statement (फाँटवारी तयार गर्नुहोस्)</div>
      </q-card-section>
      <q-card-section class="q-pt-none">
        <BilingualLabel label="Month (BS)" label-np="महिना" />
        <q-select v-model="month" :options="monthOptions" emit-value map-options outlined dense class="q-mt-xs q-mb-md" />
        <BilingualLabel label="Fiscal Year" label-np="आर्थिक वर्ष" />
        <q-input v-model="fiscalYear" outlined dense readonly class="q-mt-xs q-mb-md" />
        <BilingualLabel label="Source" label-np="स्रोत" />
        <q-btn-toggle
          v-model="source"
          spread
          no-caps
          toggle-color="primary"
          :options="sourceOptions"
          class="q-mt-xs full-width"
        />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn flat icon="close" label="Cancel" @click="$emit('update:modelValue', false)" />
        <q-btn color="primary" icon="add_circle" label="Generate" @click="generate" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { BS_MONTH_NAMES } from '@/utils/nepaliDate'
import { activeFiscalYear } from '@/mocks/fiscal-years'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'

defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'generated'])

const month = ref('Mangsir')
const fiscalYear = ref(activeFiscalYear)
const source = ref('GON')

const monthOptions = BS_MONTH_NAMES.map((m) => ({ label: m, value: m }))
const sourceOptions = [
  { label: 'GoN Source (फा.नं. १३)', value: 'GON' },
  { label: 'Foreign Source (फा.नं. २१३)', value: 'FOREIGN' },
  { label: 'Both', value: 'BOTH' },
]

function generate() {
  emit('generated', { month: month.value, fiscalYear: fiscalYear.value, source: source.value })
  emit('update:modelValue', false)
}
</script>

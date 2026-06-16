<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="width: 680px; max-width: 95vw">
      <q-card-section class="row items-center">
        <div class="text-h6">New Shrotantar (नयाँ स्रोतान्तर)</div>
        <q-space />
        <q-btn flat round icon="close" @click="$emit('update:modelValue', false)" />
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="q-mb-md">
          <BilingualLabel label="Budget Heading" label-np="बजेट शीर्षक" />
          <HeadingSelector v-model="form.headingId" filter-appropriated class="q-mt-xs" @select="onHeadingSelect" />
          <q-card v-if="selectedHeading" flat bordered class="q-mt-sm q-pa-sm">
            <div>Planned Source: {{ sourceLabel(selectedHeading.plannedSource) }}</div>
            <div>Actual Spend Source: {{ sourceLabel(selectedHeading.actualSource) }}</div>
            <q-badge v-if="mismatch" color="warning" label="Mismatch detected" class="q-mt-xs" />
          </q-card>
        </div>
        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-6">
            <BilingualLabel label="From Source" label-np="बाट स्रोत" />
            <q-select v-model="form.fromSource" :options="sourceOptions" emit-value map-options outlined dense class="q-mt-xs" />
          </div>
          <div class="col-6">
            <BilingualLabel label="To Source" label-np="मा स्रोत" />
            <q-select v-model="form.toSource" :options="sourceOptions" emit-value map-options outlined dense class="q-mt-xs" />
          </div>
        </div>
        <div class="q-mb-md">
          <BilingualLabel label="Amount" label-np="रकम" />
          <q-input v-model.number="form.amount" type="number" outlined dense class="q-mt-xs" />
        </div>
        <div class="q-mb-md">
          <BilingualLabel label="Reason" label-np="कारण" />
          <q-input v-model="form.reason" type="textarea" outlined dense rows="3" class="q-mt-xs" />
          <div class="text-caption">{{ form.reason.length }} / 50 minimum</div>
        </div>
        <div class="q-mb-md">
          <BilingualLabel label="MoF Reference" label-np="वित्त मन्त्रालय सन्दर्भ" />
          <q-input v-model="form.mofRef" outlined dense class="q-mt-xs" />
        </div>
        <div class="text-caption text-grey-6">
          On approval, Ko.Le.Ni.Ka. and Mahalekha Niyantrak will be notified.
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat icon="close" label="Cancel" @click="$emit('update:modelValue', false)" />
        <q-btn color="primary" icon="send" label="Submit" :disable="!canSave" @click="save" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useShrotantarStore } from '@/stores/shrotantar'
import { FUNDING_SOURCES } from '@/mocks/coa-headings'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'
import HeadingSelector from '@/components/budget/HeadingSelector.vue'

defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'saved'])

const store = useShrotantarStore()
const selectedHeading = ref(null)

const form = ref({
  headingId: '',
  fromSource: '',
  toSource: '',
  amount: 0,
  reason: '',
  mofRef: '',
})

const sourceOptions = FUNDING_SOURCES.map((s) => ({ label: s.label, value: s.value }))

const mismatch = computed(
  () => selectedHeading.value && selectedHeading.value.plannedSource !== selectedHeading.value.actualSource,
)

const canSave = computed(
  () =>
    form.value.headingId &&
    form.value.fromSource &&
    form.value.toSource &&
    form.value.fromSource !== form.value.toSource &&
    form.value.amount > 0 &&
    form.value.reason.length >= 50,
)

function sourceLabel(val) {
  return FUNDING_SOURCES.find((s) => s.value === val)?.label || val
}

function onHeadingSelect(h) {
  selectedHeading.value = h
  form.value.fromSource = h.actualSource
  form.value.toSource = h.plannedSource
}

function save() {
  store.submitRequest({ ...form.value })
  emit('saved')
  emit('update:modelValue', false)
}
</script>

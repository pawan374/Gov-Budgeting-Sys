<template>
  <q-dialog :model-value="modelValue" persistent maximized @update:model-value="$emit('update:modelValue', $event)">
    <q-card>
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">{{ editLine ? 'Edit Budget Line' : 'Add Budget Line' }}</div>
        <q-space />
        <q-btn flat round icon="close" @click="$emit('update:modelValue', false)" />
      </q-card-section>

      <q-card-section class="q-pt-md" style="max-width: 720px">
        <div class="text-subtitle2 q-mb-md">Expenditure Heading (खर्च शीर्षक)</div>

        <div class="q-mb-md">
          <BilingualLabel label="Heading Code" label-np="खर्च शीर्षक Code" />
          <HeadingSelector
            v-model="form.headingId"
            filter-appropriated
            class="q-mt-xs"
            @select="onHeadingSelect"
          />
          <div v-if="duplicateError" class="text-negative text-caption q-mt-xs">{{ duplicateError }}</div>
        </div>

        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-6">
            <BilingualLabel label="Heading Name (Nepali)" label-np="शीर्षकको नाम" />
            <q-input v-model="form.nameNp" outlined dense readonly class="q-mt-xs" />
          </div>
          <div class="col-6">
            <BilingualLabel label="Heading Name (English)" label-np="शीर्षकको नाम (अंग्रेजी)" />
            <q-input v-model="form.nameEn" outlined dense readonly class="q-mt-xs" />
          </div>
        </div>

        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-6">
            <BilingualLabel label="Heading Level" label-np="शीर्षक स्तर" />
            <q-select
              v-model="form.level"
              :options="levelOptions"
              emit-value
              map-options
              outlined
              dense
              class="q-mt-xs"
            />
          </div>
          <div v-if="form.level !== 'MAIN'" class="col-6">
            <BilingualLabel label="Parent Heading" label-np="मुख्य शीर्षक" />
            <HeadingSelector v-model="form.parentId" filter-appropriated class="q-mt-xs" />
          </div>
        </div>

        <div class="q-mb-md">
          <BilingualLabel label="Expenditure Type" label-np="खर्च प्रकार" />
          <q-btn-toggle
            v-model="form.type"
            spread
            no-caps
            toggle-color="primary"
            :options="typeOptions"
            class="q-mt-xs full-width"
          />
        </div>

        <q-banner v-if="typeMismatch" rounded dense class="bg-red-1 text-negative q-mb-md">
          <template #avatar><q-icon name="warning" color="negative" /></template>
          Code last digit indicates Financial Arrangement but type is set to Recurrent.
        </q-banner>

        <div class="text-subtitle2 q-mb-md">Budget Amounts (विनियोजन रकम)</div>

        <div class="q-mb-md">
          <BilingualLabel label="Approved Amount (NPR)" label-np="स्वीकृत रकम" />
          <q-input v-model.number="form.approved" type="number" outlined dense class="q-mt-xs" />
          <div class="text-caption text-grey-6 q-mt-xs">Preview: <NprAmount :amount="form.approved" /></div>
        </div>

        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-6">
            <BilingualLabel label="Funding Source" label-np="वित्तीय स्रोत" />
            <q-select
              v-model="form.fundingSource"
              :options="fundingOptions"
              emit-value
              map-options
              outlined
              dense
              class="q-mt-xs"
            />
          </div>
          <div class="col-6">
            <BilingualLabel label="Fiscal Year" label-np="आर्थिक वर्ष" />
            <q-input v-model="form.fiscalYear" outlined dense readonly class="q-mt-xs" />
          </div>
        </div>

        <div class="q-mb-md">
          <BilingualLabel label="Notes" label-np="कैफियत" />
          <q-input v-model="form.notes" type="textarea" outlined dense rows="2" class="q-mt-xs" />
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat icon="close" label="Cancel" @click="$emit('update:modelValue', false)" />
        <q-btn outline icon="save" label="Save as Draft" @click="save('DRAFT')" />
        <q-btn color="primary" icon="send" label="Submit" @click="save('APPROVED')" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useBudgetEntryStore } from '@/stores/budget-entry'
import { typeFromCode, FUNDING_SOURCES } from '@/mocks/coa-headings'
import { activeFiscalYear } from '@/mocks/fiscal-years'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'
import HeadingSelector from '@/components/budget/HeadingSelector.vue'
import NprAmount from '@/components/budget/NprAmount.vue'

const props = defineProps({
  modelValue: Boolean,
  editLine: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])
const store = useBudgetEntryStore()

const levelOptions = [
  { label: 'Main Heading', value: 'MAIN' },
  { label: 'Sub-Heading', value: 'SUB' },
  { label: 'Activity', value: 'ACTIVITY' },
]

const typeOptions = [
  { label: 'Recurrent', value: 'RECURRENT' },
  { label: 'Capital', value: 'CAPITAL' },
  { label: 'Financial Arrangement', value: 'FINANCIAL' },
]

const fundingOptions = FUNDING_SOURCES.map((f) => ({ label: f.label, value: f.value }))

const defaultForm = () => ({
  id: '',
  headingId: '',
  code: '',
  nameNp: '',
  nameEn: '',
  type: 'RECURRENT',
  level: 'MAIN',
  parentId: '',
  approved: 0,
  released: 0,
  spent: 0,
  committed: 0,
  fundingSource: 'GON_INTERNAL',
  fiscalYear: activeFiscalYear,
  notes: '',
  status: 'DRAFT',
})

const form = ref(defaultForm())

watch(
  () => props.editLine,
  (line) => {
    form.value = line ? { ...line } : defaultForm()
  },
  { immediate: true },
)

const typeMismatch = computed(
  () => form.value.code?.endsWith('4') && form.value.type === 'RECURRENT',
)

const duplicateError = computed(() => {
  if (!form.value.code) return ''
  const dup = store.lines.find(
    (l) => l.code === form.value.code && l.fiscalYear === form.value.fiscalYear && l.id !== form.value.id,
  )
  return dup ? 'Duplicate code for this fiscal year' : ''
})

function onHeadingSelect(heading) {
  form.value.code = heading.code
  form.value.nameNp = heading.nameNp
  form.value.nameEn = heading.nameEn
  form.value.type = typeFromCode(heading.code) || heading.type
  form.value.level = heading.level
  form.value.parentId = heading.parentId || ''
}

function save(status) {
  if (duplicateError.value || typeMismatch.value) return
  store.saveLine({ ...form.value, status })
  emit('saved')
  emit('update:modelValue', false)
}
</script>

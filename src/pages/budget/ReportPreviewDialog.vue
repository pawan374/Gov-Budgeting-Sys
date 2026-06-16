<template>
  <q-dialog :model-value="modelValue" maximized @update:model-value="$emit('update:modelValue', $event)">
    <q-card class="report-preview">
      <q-card-section class="row items-center no-print">
        <div class="text-h6">Report Preview</div>
        <q-space />
        <q-btn flat icon="print" label="Print" @click="printReport" />
        <q-btn flat icon="close" label="Close" @click="$emit('update:modelValue', false)" />
      </q-card-section>
      <q-card-section id="report-content">
        <GovernmentReportHeader
          :title="report?.name || 'Report'"
          :title-np="report?.nameNp"
          :form-no="report?.formNo"
          fiscal-year="2081/82"
        />
        <q-table
          :rows="sampleRows"
          :columns="reportColumns"
          dense
          flat
          bordered
          separator="cell"
          hide-pagination
          :pagination="{ rowsPerPage: 0 }"
        />
        <div class="text-caption text-grey-6 q-mt-lg text-center">
          Page 1 of 1 | Official seal placeholder
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { useBudgetDashboardStore } from '@/stores/budget-dashboard'
import GovernmentReportHeader from '@/components/budget/GovernmentReportHeader.vue'

const props = defineProps({
  modelValue: Boolean,
  reportId: { type: String, default: '' },
})

defineEmits(['update:modelValue'])

const store = useBudgetDashboardStore()

const report = computed(() => store.reports.find((r) => r.id === props.reportId))

const reportColumns = [
  { name: 'code', label: 'Code', field: 'code', align: 'left' },
  { name: 'name', label: 'Heading', field: 'name', align: 'left' },
  { name: 'approved', label: 'Approved', field: 'approved', align: 'right' },
  { name: 'spent', label: 'Spent', field: 'spent', align: 'right' },
  { name: 'balance', label: 'Balance', field: 'balance', align: 'right' },
]

const sampleRows = computed(() =>
  store.headingsData.slice(0, 8).map((h) => ({
    code: h.code,
    name: h.nameNp,
    approved: h.approved,
    spent: h.spent,
    balance: h.balance,
  })),
)

function printReport() {
  window.print()
}
</script>

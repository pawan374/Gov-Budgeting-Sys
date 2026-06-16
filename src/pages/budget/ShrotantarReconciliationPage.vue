<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Shrotantar Reconciliation" current-label-np="स्रोतान्तर मिलान" />

      <q-card flat bordered class="gov-card--bordered q-mb-md">
        <q-card-section>
          <div class="text-subtitle1">Year-End Reconciliation (वर्षान्त मिलान)</div>
        </q-card-section>
        <q-table
          :rows="store.mismatches"
          :columns="columns"
          row-key="headingId"
          dense
          flat
          separator="cell"
          :row-class="(row) => (row.difference > 0 ? 'balance-row--warning' : '')"
          class="gov-table"
        >
          <template #body-cell-plannedSource="p"><q-td :props="p">{{ sourceLabel(p.row.plannedSource) }}</q-td></template>
          <template #body-cell-amountPlanned="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.amountPlanned" /></q-td></template>
          <template #body-cell-actualSource="p"><q-td :props="p">{{ sourceLabel(p.row.actualSource) }}</q-td></template>
          <template #body-cell-amountSpent="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.amountSpent" /></q-td></template>
          <template #body-cell-difference="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.difference" color="warning" /></q-td></template>
        </q-table>
        <q-card-actions align="right">
          <q-btn flat icon="arrow_back" label="Back" :to="{ name: 'budget-shrotantar' }" />
          <q-btn color="primary" icon="playlist_add" label="Create Shrotantar for all mismatches" @click="bulkCreate" />
        </q-card-actions>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useShrotantarStore } from '@/stores/shrotantar'
import { FUNDING_SOURCES } from '@/mocks/coa-headings'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import NprAmount from '@/components/budget/NprAmount.vue'

const $q = useQuasar()
const store = useShrotantarStore()

const columns = [
  { name: 'headingCode', label: 'Heading', field: 'headingCode', align: 'left' },
  { name: 'plannedSource', label: 'Planned Source', field: 'plannedSource', align: 'left' },
  { name: 'amountPlanned', label: 'Amount Planned', field: 'amountPlanned', align: 'right' },
  { name: 'actualSource', label: 'Actual Source', field: 'actualSource', align: 'left' },
  { name: 'amountSpent', label: 'Amount Spent', field: 'amountSpent', align: 'right' },
  { name: 'difference', label: 'Difference', field: 'difference', align: 'right' },
]

function sourceLabel(val) {
  return FUNDING_SOURCES.find((s) => s.value === val)?.label || val
}

function bulkCreate() {
  store.mismatches.forEach((m) => {
    store.submitRequest({
      headingId: m.headingId,
      fromSource: m.actualSource,
      toSource: m.plannedSource,
      amount: m.difference,
      reason: 'Auto-generated from year-end reconciliation mismatch batch process.',
    })
  })
  $q.notify({ message: 'Batch Shrotantar requests created', color: 'positive', icon: 'check' })
}

onMounted(() => store.fetchRequests())
</script>

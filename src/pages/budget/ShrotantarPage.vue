<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Shrotantar" current-label-np="स्रोतान्तर" />

      <q-card
        v-if="store.mismatches.length"
        flat
        bordered
        class="q-mb-md q-pa-md"
        style="border-color: #e65100"
      >
        <div class="text-body2">
          {{ store.mismatches.length }} headings have expenditure recorded against a different source than planned.
          Year-end Shrotantar reconciliation may be required.
        </div>
        <q-btn
          outline
          color="warning"
          icon="search"
          label="Review Mismatches"
          class="q-mt-sm"
          :to="{ name: 'budget-shrotantar-reconciliation' }"
        />
      </q-card>

      <div class="row justify-end q-mb-md">
        <q-btn color="primary" icon="add" label="New Shrotantar" @click="showForm = true" />
      </div>

      <q-card flat bordered class="gov-card--bordered">
        <q-table :rows="store.requests" :columns="columns" row-key="id" dense flat separator="cell" class="gov-table">
          <template #body-cell-requestNo="p"><q-td :props="p"><span class="monospace">{{ p.row.requestNo }}</span></q-td></template>
          <template #body-cell-heading="p"><q-td :props="p">{{ p.row.headingCode }} {{ p.row.headingName }}</q-td></template>
          <template #body-cell-fromSource="p"><q-td :props="p">{{ sourceLabel(p.row.fromSource) }}</q-td></template>
          <template #body-cell-toSource="p"><q-td :props="p">{{ sourceLabel(p.row.toSource) }}</q-td></template>
          <template #body-cell-amount="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.amount" /></q-td></template>
          <template #body-cell-status="p"><q-td :props="p"><StatusChip :status="p.row.status" /></q-td></template>
          <template #body-cell-requestDate="p"><q-td :props="p"><NepaliDateDisplay :ad-date="p.row.requestDate" /></q-td></template>
          <template #body-cell-actions="p">
            <q-td :props="p">
              <q-btn flat dense round icon="visibility" size="sm" />
              <q-btn flat dense round icon="edit" size="sm" />
            </q-td>
          </template>
        </q-table>
      </q-card>
    </div>

    <ShrotantarFormDialog v-model="showForm" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useShrotantarStore } from '@/stores/shrotantar'
import { FUNDING_SOURCES } from '@/mocks/coa-headings'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import NprAmount from '@/components/budget/NprAmount.vue'
import StatusChip from '@/components/budget/StatusChip.vue'
import NepaliDateDisplay from '@/components/budget/NepaliDateDisplay.vue'
import ShrotantarFormDialog from './ShrotantarFormDialog.vue'

const store = useShrotantarStore()
const showForm = ref(false)

const columns = [
  { name: 'requestNo', label: 'Request No.', field: 'requestNo', align: 'left' },
  { name: 'heading', label: 'Heading', field: 'headingCode', align: 'left' },
  { name: 'fromSource', label: 'From Source', field: 'fromSource', align: 'left' },
  { name: 'toSource', label: 'To Source', field: 'toSource', align: 'left' },
  { name: 'amount', label: 'Amount', field: 'amount', align: 'right' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'requestDate', label: 'Date', field: 'requestDate', align: 'left' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

function sourceLabel(val) {
  return FUNDING_SOURCES.find((s) => s.value === val)?.label || val
}

onMounted(() => store.fetchRequests())
</script>

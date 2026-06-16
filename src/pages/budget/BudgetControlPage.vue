<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Budget Control" current-label-np="बजेट नियन्त्रण" />

      <q-banner v-if="!hasMinRole(authStore.role, 'ACCOUNT_OFFICER')" color="negative" text-color="white" rounded class="q-mb-md">
        <template #avatar><q-icon name="lock" /></template>
        Override Log is visible to Account Officer and above only.
      </q-banner>

      <div class="text-h6 q-mb-sm">Override Log — Budget Control (बजेट अतिक्रमण लग)</div>

      <q-card flat bordered class="gov-card--bordered q-pa-md q-mb-md">
        <div class="text-body2 q-mb-sm">
          {{ store.monthlyStats.count }} overrides this month |
          Total overshoot: <NprAmount :amount="store.monthlyStats.totalOvershoot" size="sm" color="negative" />
        </div>
        <q-linear-progress :value="store.monthlyStats.trend" color="negative" size="8px" rounded />
      </q-card>

      <div class="row q-gutter-sm q-mb-md">
        <q-input v-model="dateFrom" type="date" dense outlined label="From" style="width: 150px" />
        <q-input v-model="dateTo" type="date" dense outlined label="To" style="width: 150px" />
        <q-select v-model="headingFilter" :options="headingOptions" emit-value map-options dense outlined clearable label="Heading" style="width: 200px" />
      </div>

      <q-card flat bordered class="gov-card--bordered">
        <q-table
          :rows="filtered"
          :columns="columns"
          row-key="id"
          dense
          flat
          separator="cell"
          class="gov-table"
          :table-row-class-fn="() => 'override-row'"
        >
          <template #body-cell-date="p"><q-td :props="p"><NepaliDateDisplay :ad-date="p.row.date" /></q-td></template>
          <template #body-cell-voucherNo="p"><q-td :props="p"><span class="monospace">{{ p.row.voucherNo }}</span></q-td></template>
          <template #body-cell-heading="p"><q-td :props="p">{{ p.row.headingCode }} {{ p.row.headingName }}</q-td></template>
          <template #body-cell-available="p"><q-td :props="p" class="text-right text-negative"><NprAmount :amount="p.row.available" color="negative" /></q-td></template>
          <template #body-cell-voucherAmt="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.voucherAmt" /></q-td></template>
          <template #body-cell-overshoot="p"><q-td :props="p" class="text-right text-negative text-weight-medium"><NprAmount :amount="p.row.overshoot" color="negative" /></q-td></template>
          <template #body-cell-overriddenBy="p">
            <q-td :props="p">
              <div>{{ p.row.overriddenBy }}</div>
              <div class="text-caption text-grey-6">{{ p.row.designation }}</div>
            </q-td>
          </template>
          <template #body-cell-reason="p">
            <q-td :props="p">
              <span>{{ expandedReason === p.row.id ? p.row.reason : p.row.reason.slice(0, 60) + '...' }}</span>
              <q-btn flat dense size="sm" :label="expandedReason === p.row.id ? 'Less' : 'More'" @click="toggleReason(p.row.id)" />
            </q-td>
          </template>
        </q-table>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBudgetControlStore } from '@/stores/budget-control'
import { useAuthStore } from '@/stores/auth'
import { hasMinRole } from '@/utils/roles'
import { headings } from '@/mocks/coa-headings'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import NprAmount from '@/components/budget/NprAmount.vue'
import NepaliDateDisplay from '@/components/budget/NepaliDateDisplay.vue'

const store = useBudgetControlStore()
const authStore = useAuthStore()

const dateFrom = ref('')
const dateTo = ref('')
const headingFilter = ref('')
const expandedReason = ref('')

const headingOptions = headings.map((h) => ({ label: `${h.code} ${h.nameNp}`, value: h.code }))

const columns = [
  { name: 'date', label: 'Date', field: 'date', align: 'left' },
  { name: 'voucherNo', label: 'Voucher No.', field: 'voucherNo', align: 'left' },
  { name: 'heading', label: 'Heading', field: 'headingCode', align: 'left' },
  { name: 'available', label: 'Available रू', field: 'available', align: 'right' },
  { name: 'voucherAmt', label: 'Voucher Amt रू', field: 'voucherAmt', align: 'right' },
  { name: 'overshoot', label: 'Overshoot रू', field: 'overshoot', align: 'right' },
  { name: 'overriddenBy', label: 'Overridden by', field: 'overriddenBy', align: 'left' },
  { name: 'reason', label: 'Reason', field: 'reason', align: 'left' },
]

const filtered = computed(() => {
  let rows = store.overrides
  if (dateFrom.value) rows = rows.filter((r) => r.date >= dateFrom.value)
  if (dateTo.value) rows = rows.filter((r) => r.date <= dateTo.value)
  if (headingFilter.value) rows = rows.filter((r) => r.headingCode === headingFilter.value)
  return rows
})

function toggleReason(id) {
  expandedReason.value = expandedReason.value === id ? '' : id
}

onMounted(() => store.fetchOverrides())
</script>

<style scoped>
:deep(.override-row) {
  border-left: 3px solid #b00020;
}
</style>

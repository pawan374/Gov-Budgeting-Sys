<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Dashboard & Reports" current-label-np="प्रतिवेदन" />

      <q-tabs v-model="tab" dense class="text-primary q-mb-md" active-color="primary" indicator-color="primary">
        <q-tab name="dashboard" icon="dashboard" label="Dashboard" />
        <q-tab name="reports" icon="description" label="Reports" />
      </q-tabs>

      <q-tab-panels v-model="tab" animated>
        <q-tab-panel name="dashboard" class="q-pa-none">
          <SummaryCardRow :cards="kpiCards" class="q-mb-md" />

          <div class="row q-gutter-sm q-mb-md items-center">
            <FiscalYearSelector v-model="fiscalYear" />
            <q-select v-model="typeFilter" :options="typeOptions" emit-value map-options dense outlined label="Type" style="width: 140px" />
            <q-select v-model="quarter" :options="quarterOptions" emit-value map-options dense outlined label="Quarter" style="width: 100px" />
            <q-input v-model="search" dense outlined placeholder="Search heading" style="width: 200px">
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>

          <q-card flat bordered class="gov-card--bordered">
            <q-table
              :rows="filteredHeadings"
              :columns="columns"
              row-key="id"
              dense
              flat
              separator="cell"
              class="gov-table sticky-header-table"
              :pagination="{ rowsPerPage: 15 }"
              @row-click="(_, row) => openLedger(row)"
            >
              <template #body-cell-type="props">
                <q-td :props="props">
                  <q-chip dense size="sm" :color="typeColor(props.row.type)" text-color="white">{{ props.row.type }}</q-chip>
                </q-td>
              </template>
              <template #body-cell-approved="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.approved" /></q-td></template>
              <template #body-cell-released="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.released" /></q-td></template>
              <template #body-cell-committed="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.committed" /></q-td></template>
              <template #body-cell-spent="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.spent" /></q-td></template>
              <template #body-cell-balance="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.balance" /></q-td></template>
              <template #body-cell-utilPct="props">
                <q-td :props="props">
                  <div class="row items-center no-wrap q-gutter-xs">
                    <q-linear-progress :value="props.row.utilPct / 100" :color="utilColor(props.row.utilPct)" style="width: 60px" />
                    <span class="text-caption">{{ props.row.utilPct }}%</span>
                  </div>
                </q-td>
              </template>
            </q-table>
          </q-card>
        </q-tab-panel>

        <q-tab-panel name="reports" class="q-pa-none">
          <div class="row q-col-gutter-md">
            <div v-for="rpt in store.reports" :key="rpt.id" class="col-12 col-md-6">
              <q-card flat bordered class="gov-card--bordered q-pa-md full-height">
                <div class="text-subtitle1 text-weight-medium">{{ rpt.name }}</div>
                <div class="text-caption text-grey-6">{{ rpt.nameNp }}</div>
                <div v-if="rpt.formNo" class="text-caption q-mt-xs">{{ rpt.formNo }}</div>
                <div v-if="rpt.frozenOnly" class="text-caption text-warning q-mt-xs">Available after year-end freeze only</div>
                <q-select v-if="rpt.hasQuarter" v-model="reportQuarter" :options="quarterOptions" dense outlined class="q-mt-sm" style="max-width: 120px" />
                <div class="row q-gutter-sm q-mt-md">
                  <q-btn color="primary" icon="article" label="Generate" size="sm" @click="openReport(rpt.id)" />
                  <q-btn outline icon="picture_as_pdf" label="Export PDF" size="sm" @click="openReport(rpt.id)" />
                  <q-btn v-if="rpt.hasXls" outline icon="table_chart" label="Export XLS" size="sm" @click="notifyExport('XLS')" />
                </div>
              </q-card>
            </div>
          </div>
        </q-tab-panel>
      </q-tab-panels>
    </div>

    <q-drawer v-model="ledgerOpen" side="right" bordered :width="480" overlay>
      <q-scroll-area class="fit">
        <div class="q-pa-md">
          <div class="text-h6">{{ selectedHeading?.nameNp }}</div>
          <div class="text-caption text-grey-6">{{ selectedHeading?.code }} — Heading Ledger</div>
          <q-separator class="q-my-md" />
          <q-table
            :rows="ledgerRows"
            :columns="ledgerColumns"
            dense
            flat
            separator="cell"
            hide-pagination
            :pagination="{ rowsPerPage: 0 }"
          >
            <template #body-cell-date="p"><q-td :props="p"><NepaliDateDisplay :ad-date="p.row.date" /></q-td></template>
            <template #body-cell-type="props">
              <q-td :props="props">
                <q-icon :name="typeIcon(props.row.type)" size="18px" class="q-mr-xs" />
                {{ props.row.type }}
              </q-td>
            </template>
            <template #body-cell-dr="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.dr" /></q-td></template>
            <template #body-cell-cr="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.cr" /></q-td></template>
            <template #body-cell-balance="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.balance" /></q-td></template>
          </q-table>
        </div>
      </q-scroll-area>
    </q-drawer>

    <ReportPreviewDialog v-model="showReport" :report-id="selectedReportId" />
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useBudgetDashboardStore } from '@/stores/budget-dashboard'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import SummaryCardRow from '@/components/budget/SummaryCardRow.vue'
import FiscalYearSelector from '@/components/budget/FiscalYearSelector.vue'
import NprAmount from '@/components/budget/NprAmount.vue'
import NepaliDateDisplay from '@/components/budget/NepaliDateDisplay.vue'
import ReportPreviewDialog from './ReportPreviewDialog.vue'

const $q = useQuasar()
const store = useBudgetDashboardStore()

const tab = ref('dashboard')
const fiscalYear = ref('2081/82')
const typeFilter = ref('ALL')
const quarter = ref('Q2')
const search = ref('')
const ledgerOpen = ref(false)
const selectedHeading = ref(null)
const showReport = ref(false)
const selectedReportId = ref('')
const reportQuarter = ref('Q1')

const typeOptions = [
  { label: 'All', value: 'ALL' },
  { label: 'Recurrent', value: 'RECURRENT' },
  { label: 'Capital', value: 'CAPITAL' },
  { label: 'Financial', value: 'FINANCIAL' },
]
const quarterOptions = ['Q1', 'Q2', 'Q3', 'Q4']

const kpiCards = computed(() => {
  const k = store.kpis
  const remColor = k.remainingPct < 10 ? 'text-negative' : k.remainingPct < 20 ? 'text-warning' : 'text-positive'
  return [
    { label: 'Total Approved', labelNp: 'कुल स्वीकृत', amount: k.approved },
    { label: 'Total Released', labelNp: 'कुल निकासा', amount: k.released, subtitle: `${k.releasedPct}% of approved`, subtitleColor: 'text-accent' },
    { label: 'Total Spent', labelNp: 'कुल खर्च', amount: k.spent, subtitle: `${k.spentPct}% of released` },
    { label: 'Remaining', labelNp: 'बाँकी', amount: k.remaining, subtitle: `${k.remainingPct}% of approved`, subtitleColor: remColor },
  ]
})

const columns = [
  { name: 'code', label: 'Code', field: 'code', align: 'left' },
  { name: 'nameNp', label: 'Name (NP)', field: 'nameNp', align: 'left' },
  { name: 'type', label: 'Type', field: 'type', align: 'center' },
  { name: 'approved', label: 'Approved', field: 'approved', align: 'right' },
  { name: 'released', label: 'Released', field: 'released', align: 'right' },
  { name: 'committed', label: 'Committed', field: 'committed', align: 'right' },
  { name: 'spent', label: 'Spent', field: 'spent', align: 'right' },
  { name: 'balance', label: 'Balance', field: 'balance', align: 'right' },
  { name: 'utilPct', label: 'Util%', field: 'utilPct', align: 'left' },
]

const ledgerColumns = [
  { name: 'date', label: 'Date', field: 'date', align: 'left' },
  { name: 'type', label: 'Type', field: 'type', align: 'left' },
  { name: 'ref', label: 'Ref', field: 'ref', align: 'left' },
  { name: 'dr', label: 'Dr रू', field: 'dr', align: 'right' },
  { name: 'cr', label: 'Cr रू', field: 'cr', align: 'right' },
  { name: 'balance', label: 'Balance', field: 'balance', align: 'right' },
]

const filteredHeadings = computed(() => {
  let rows = store.headingsData
  if (typeFilter.value !== 'ALL') rows = rows.filter((h) => h.type === typeFilter.value)
  if (search.value) {
    const q = search.value.toLowerCase()
    rows = rows.filter((h) => h.code.includes(q) || h.nameNp.includes(q))
  }
  return rows
})

const ledgerRows = computed(() =>
  selectedHeading.value ? store.getLedger(selectedHeading.value.id) : [],
)

function typeColor(t) {
  return { RECURRENT: 'primary', CAPITAL: 'secondary', FINANCIAL: 'accent' }[t] || 'grey'
}
function utilColor(pct) {
  if (pct > 90) return 'negative'
  if (pct >= 70) return 'warning'
  return 'positive'
}
function typeIcon(type) {
  return { RELEASE: 'arrow_downward', VOUCHER: 'receipt', RAKAMANANTAR: 'swap_horiz', COMMITMENT: 'handshake' }[type] || 'circle'
}
function openLedger(row) {
  selectedHeading.value = row
  ledgerOpen.value = true
}
function openReport(id) {
  selectedReportId.value = id
  showReport.value = true
}
function notifyExport(fmt) {
  $q.notify({ message: `${fmt} export simulated for prototype`, color: 'info', icon: 'info' })
}

onMounted(() => store.fetchDashboard())
</script>

<style scoped>
.sticky-header-table :deep(thead tr th) {
  position: sticky;
  top: 0;
  z-index: 1;
  background: white;
}
</style>

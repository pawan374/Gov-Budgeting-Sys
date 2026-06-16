<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Budget Entry" current-label-np="विनियोजन प्रविष्टि" />

      <div class="row items-center justify-between q-mb-md">
        <FiscalYearSelector v-model="store.fiscalYear" />
        <div class="row q-gutter-sm">
          <q-btn color="primary" icon="add" label="Add Budget Line" @click="openDialog()" />
          <q-btn
            v-if="store.status === 'DRAFT' && hasMinRole(authStore.role, 'ACCOUNT_OFFICER')"
            outline
            color="warning"
            icon="lock"
            label="Lock Budget"
            @click="showLock = true"
          />
        </div>
      </div>

      <SummaryCardRow :cards="summaryCards" class="q-mb-md" />

      <q-card flat bordered class="gov-card--bordered">
        <q-card-section class="q-pb-sm">
          <div class="row q-gutter-sm items-center">
            <q-input v-model="search" dense outlined placeholder="Search code or name" style="width: 240px">
              <template #prepend><q-icon name="search" /></template>
            </q-input>
            <q-chip
              v-for="t in typeFilters"
              :key="t.value"
              clickable
              :outline="typeFilter !== t.value"
              :color="typeFilter === t.value ? 'primary' : 'grey-5'"
              :text-color="typeFilter === t.value ? 'white' : 'grey-8'"
              @click="typeFilter = typeFilter === t.value ? '' : t.value"
            >
              {{ t.label }}
            </q-chip>
            <q-chip
              v-for="s in statusFilters"
              :key="s"
              clickable
              :outline="statusFilter !== s"
              :color="statusFilter === s ? 'primary' : 'grey-5'"
              :text-color="statusFilter === s ? 'white' : 'grey-8'"
              @click="statusFilter = statusFilter === s ? '' : s"
            >
              {{ s }}
            </q-chip>
          </div>
        </q-card-section>

        <q-table
          :rows="filteredLines"
          :columns="columns"
          row-key="id"
          dense
          flat
          separator="cell"
          class="gov-table"
          :row-class="rowClass"
          :loading="store.loading"
        >
          <template #body-cell-type="props">
            <q-td :props="props">
              <q-chip dense size="sm" :color="typeColor(props.row.type)" text-color="white">
                {{ typeLabel(props.row.type) }}
              </q-chip>
            </q-td>
          </template>
          <template #body-cell-approved="props">
            <q-td :props="props" class="text-right"><NprAmount :amount="props.row.approved" /></q-td>
          </template>
          <template #body-cell-released="props">
            <q-td :props="props" class="text-right"><NprAmount :amount="props.row.released" /></q-td>
          </template>
          <template #body-cell-spent="props">
            <q-td :props="props" class="text-right"><NprAmount :amount="props.row.spent" /></q-td>
          </template>
          <template #body-cell-balance="props">
            <q-td :props="props" class="text-right">
              <NprAmount :amount="props.row.balance" :color="balanceColor(props.row)" />
            </q-td>
          </template>
          <template #body-cell-status="props">
            <q-td :props="props" class="text-center"><StatusChip :status="props.row.status" /></q-td>
          </template>
          <template #body-cell-actions="props">
            <q-td :props="props" class="text-center">
              <q-btn flat dense round icon="edit" size="sm" @click="openDialog(props.row)" />
              <q-btn flat dense round icon="visibility" size="sm" @click="openDialog(props.row)" />
            </q-td>
          </template>
        </q-table>
      </q-card>
    </div>

    <BudgetLineDialog v-model="showDialog" :edit-line="editLine" />
    <LockBudgetDialog v-model="showLock" />
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBudgetEntryStore } from '@/stores/budget-entry'
import { useAuthStore } from '@/stores/auth'
import { hasMinRole } from '@/utils/roles'
import { getBalanceRowClass } from '@/utils/balanceColor'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import FiscalYearSelector from '@/components/budget/FiscalYearSelector.vue'
import SummaryCardRow from '@/components/budget/SummaryCardRow.vue'
import NprAmount from '@/components/budget/NprAmount.vue'
import StatusChip from '@/components/budget/StatusChip.vue'
import BudgetLineDialog from './BudgetLineDialog.vue'
import LockBudgetDialog from './LockBudgetDialog.vue'

const store = useBudgetEntryStore()
const authStore = useAuthStore()

const search = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const showDialog = ref(false)
const showLock = ref(false)
const editLine = ref(null)

const typeFilters = [
  { label: 'Recurrent', value: 'RECURRENT' },
  { label: 'Capital', value: 'CAPITAL' },
  { label: 'Financial', value: 'FINANCIAL' },
]
const statusFilters = ['DRAFT', 'APPROVED']

const summaryCards = computed(() => [
  { label: 'Approved Total', labelNp: 'कुल स्वीकृत', amount: store.totals.approved },
  { label: 'Recurrent Total', labelNp: 'चालु कुल', amount: store.totals.recurrent },
  { label: 'Capital Total', labelNp: 'पुँजीगत कुल', amount: store.totals.capital },
  { label: 'Financial Arrangement Total', labelNp: 'वित्तीय व्यवस्था कुल', amount: store.totals.financial },
])

const columns = [
  { name: 'code', label: 'Code', field: 'code', align: 'left', style: 'width: 100px' },
  { name: 'nameNp', label: 'Heading Name', field: 'nameNp', align: 'left', style: 'width: 250px' },
  { name: 'type', label: 'Type', field: 'type', align: 'center', style: 'width: 110px' },
  { name: 'approved', label: 'Approved Amt', field: 'approved', align: 'right', style: 'width: 140px' },
  { name: 'released', label: 'Released Amt', field: 'released', align: 'right', style: 'width: 140px' },
  { name: 'spent', label: 'Spent Amt', field: 'spent', align: 'right', style: 'width: 140px' },
  { name: 'balance', label: 'Balance', field: 'balance', align: 'right', style: 'width: 140px' },
  { name: 'status', label: 'Status', field: 'status', align: 'center', style: 'width: 90px' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center', style: 'width: 80px' },
]

const filteredLines = computed(() => {
  let rows = store.lines
  if (search.value) {
    const q = search.value.toLowerCase()
    rows = rows.filter((l) => l.code.includes(q) || l.nameNp.includes(q) || l.nameEn.toLowerCase().includes(q))
  }
  if (typeFilter.value) rows = rows.filter((l) => l.type === typeFilter.value)
  if (statusFilter.value) rows = rows.filter((l) => l.status === statusFilter.value)
  return rows
})

function typeLabel(t) {
  return { RECURRENT: 'Recurrent', CAPITAL: 'Capital', FINANCIAL: 'Financial' }[t] || t
}
function typeColor(t) {
  return { RECURRENT: 'primary', CAPITAL: 'secondary', FINANCIAL: 'accent' }[t] || 'grey'
}
function balanceColor(row) {
  const pct = (row.balance / row.approved) * 100
  if (pct < 10) return 'negative'
  if (pct < 20) return 'warning'
  return 'positive'
}
function rowClass(row) {
  return getBalanceRowClass(row.balance, row.approved)
}
function openDialog(line = null) {
  editLine.value = line
  showDialog.value = true
}

onMounted(() => store.fetchLines())
</script>

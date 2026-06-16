<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Commitments" current-label-np="प्रतिबद्धता" />

      <div class="row items-center justify-between q-mb-md">
        <div class="summary-strip">
          <span>Total Commitments: <NprAmount :amount="store.summary.total" size="sm" /></span>
          <span class="summary-strip__divider">|</span>
          <span>Outstanding: <NprAmount :amount="store.summary.outstanding" size="sm" /></span>
          <span class="summary-strip__divider">|</span>
          <span>Paid to Date: <NprAmount :amount="store.summary.paid" size="sm" /></span>
          <span class="summary-strip__divider">|</span>
          <span>Carry-Forward: {{ store.summary.carryForward }} items</span>
        </div>
        <div class="row q-gutter-sm">
          <q-btn
            v-if="authStore.isCAO"
            outline
            color="primary"
            icon="forward"
            label="Carry Forward"
            :to="{ name: 'budget-commitments-carry-forward' }"
          />
          <q-btn color="primary" icon="add" label="Add Commitment" @click="showForm = true" />
        </div>
      </div>

      <q-card flat bordered class="gov-card--bordered">
        <q-table
          v-model:expanded="expanded"
          :rows="store.commitments"
          :columns="columns"
          row-key="id"
          dense
          flat
          separator="cell"
          class="gov-table"
        >
          <template #body="props">
            <q-tr :props="props">
              <q-td v-for="col in props.cols" :key="col.name" :props="props">
                <template v-if="col.name === 'commitNo'">
                  <span class="monospace">{{ props.row.commitNo }}</span>
                </template>
                <template v-else-if="col.name === 'heading'">
                  {{ props.row.headingCode }} {{ props.row.headingName }}
                </template>
                <template v-else-if="col.name === 'contractDate'">
                  <NepaliDateDisplay :ad-date="props.row.contractDate" />
                </template>
                <template v-else-if="['contractAmt', 'paid'].includes(col.name)">
                  <NprAmount :amount="props.row[col.name]" />
                </template>
                <template v-else-if="col.name === 'outstanding'">
                  <NprAmount :amount="props.row.outstanding" :color="outstandingColor(props.row)" />
                </template>
                <template v-else-if="col.name === 'retentionPct'">{{ props.row.retentionPct }}%</template>
                <template v-else-if="col.name === 'status'">
                  <StatusChip :status="props.row.status" />
                </template>
                <template v-else-if="col.name === 'actions'">
                  <q-btn flat dense round icon="visibility" size="sm" @click="toggleExpand(props.row.id)" />
                  <q-btn flat dense round icon="edit" size="sm" />
                  <q-btn flat dense round icon="link" size="sm" title="Link Payment" />
                </template>
                <template v-else>{{ col.value }}</template>
              </q-td>
            </q-tr>
            <q-tr v-show="props.expand" :props="props">
              <q-td colspan="100%">
                <div class="q-pa-md bg-grey-1">
                  <div class="text-subtitle2 q-mb-sm">Payment History</div>
                  <q-timeline v-if="store.getPayments(props.row.id).length" color="primary">
                    <q-timeline-entry
                      v-for="(p, i) in store.getPayments(props.row.id)"
                      :key="i"
                      :title="p.voucherRef"
                      :subtitle="p.date"
                    >
                      <NprAmount :amount="p.amount" />
                    </q-timeline-entry>
                  </q-timeline>
                  <div v-else class="text-caption text-grey-6">No payments recorded yet.</div>
                </div>
              </q-td>
            </q-tr>
          </template>
        </q-table>
      </q-card>
    </div>

    <CommitmentFormDialog v-model="showForm" />
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useCommitmentStore } from '@/stores/commitment'
import { useAuthStore } from '@/stores/auth'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import NprAmount from '@/components/budget/NprAmount.vue'
import StatusChip from '@/components/budget/StatusChip.vue'
import NepaliDateDisplay from '@/components/budget/NepaliDateDisplay.vue'
import CommitmentFormDialog from './CommitmentFormDialog.vue'

const store = useCommitmentStore()
const authStore = useAuthStore()
const showForm = ref(false)
const expanded = ref([])

const columns = [
  { name: 'commitNo', label: 'Commit No.', field: 'commitNo', align: 'left' },
  { name: 'party', label: 'Party', field: 'party', align: 'left' },
  { name: 'heading', label: 'Heading', field: 'headingCode', align: 'left' },
  { name: 'contractDate', label: 'Contract Date', field: 'contractDate', align: 'left' },
  { name: 'contractAmt', label: 'Contract Amt', field: 'contractAmt', align: 'right' },
  { name: 'paid', label: 'Paid', field: 'paid', align: 'right' },
  { name: 'outstanding', label: 'Outstanding', field: 'outstanding', align: 'right' },
  { name: 'retentionPct', label: 'Retention %', field: 'retentionPct', align: 'center' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

function outstandingColor(row) {
  if (row.outstanding === 0) return 'positive'
  const paidPct = row.paid / row.contractAmt
  if (paidPct < 0.5) return 'negative'
  return 'warning'
}

function toggleExpand(id) {
  const idx = expanded.value.indexOf(id)
  if (idx >= 0) expanded.value.splice(idx, 1)
  else expanded.value.push(id)
}

onMounted(() => store.fetchCommitments())
</script>

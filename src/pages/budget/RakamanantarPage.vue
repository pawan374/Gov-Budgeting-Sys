<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Rakamanantar" current-label-np="रकमान्तर" />

      <q-tabs v-model="statusTab" dense class="text-primary q-mb-md" active-color="primary">
        <q-tab v-for="t in statusTabs" :key="t.value" :name="t.value" :label="t.label" />
      </q-tabs>

      <div class="row justify-end q-mb-md">
        <q-btn color="primary" icon="add" label="New Transfer Request" @click="showForm = true" />
      </div>

      <q-card flat bordered class="gov-card--bordered">
        <q-table :rows="filtered" :columns="columns" row-key="id" dense flat separator="cell" class="gov-table">
          <template #body="props">
            <q-tr :props="props">
              <q-td v-for="col in props.cols" :key="col.name" :props="props">
                <template v-if="col.name === 'requestNo'"><span class="monospace">{{ props.row.requestNo }}</span></template>
                <template v-else-if="col.name === 'requestDate'"><NepaliDateDisplay :ad-date="props.row.requestDate" /></template>
                <template v-else-if="col.name === 'source'">{{ props.row.sourceCode }} {{ props.row.sourceName }}</template>
                <template v-else-if="col.name === 'dest'">{{ props.row.destCode }} {{ props.row.destName }}</template>
                <template v-else-if="col.name === 'amount'"><NprAmount :amount="props.row.amount" /></template>
                <template v-else-if="col.name === 'status'"><StatusChip :status="props.row.status" /></template>
                <template v-else-if="col.name === 'actions'">
                  <q-btn flat dense round icon="visibility" size="sm" @click="viewDetail(props.row)" />
                  <q-btn
                    v-if="authStore.isCAO && props.row.status === 'SUBMITTED'"
                    flat dense round icon="gavel" size="sm"
                    @click="viewDetail(props.row)"
                  />
                </template>
                <template v-else>{{ col.value }}</template>
              </q-td>
            </q-tr>
            <q-tr v-show="props.expand" :props="props">
              <q-td colspan="100%">
                <div class="q-pa-md text-body2">{{ props.row.justification || 'No justification provided.' }}</div>
              </q-td>
            </q-tr>
          </template>
        </q-table>
      </q-card>
    </div>

    <RakamanantarFormDialog v-model="showForm" />
    <RakamanantarDetailDialog v-model="showDetail" :request="selected" />
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRakamanantarStore } from '@/stores/rakamanantar'
import { useAuthStore } from '@/stores/auth'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import NprAmount from '@/components/budget/NprAmount.vue'
import StatusChip from '@/components/budget/StatusChip.vue'
import NepaliDateDisplay from '@/components/budget/NepaliDateDisplay.vue'
import RakamanantarFormDialog from './RakamanantarFormDialog.vue'
import RakamanantarDetailDialog from './RakamanantarDetailDialog.vue'

const store = useRakamanantarStore()
const authStore = useAuthStore()

const statusTab = ref('ALL')
const showForm = ref(false)
const showDetail = ref(false)
const selected = ref(null)

const statusTabs = [
  { label: 'All', value: 'ALL' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Submitted', value: 'SUBMITTED' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Executed', value: 'EXECUTED' },
  { label: 'Pending MoF', value: 'PENDING_MOF' },
]

const columns = [
  { name: 'requestNo', label: 'Request No.', field: 'requestNo', align: 'left' },
  { name: 'requestDate', label: 'Request Date', field: 'requestDate', align: 'left' },
  { name: 'source', label: 'Source Heading', field: 'sourceCode', align: 'left' },
  { name: 'dest', label: 'Dest. Heading', field: 'destCode', align: 'left' },
  { name: 'amount', label: 'Amount', field: 'amount', align: 'right' },
  { name: 'requestedBy', label: 'Requested by', field: 'requestedBy', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const filtered = computed(() => {
  if (statusTab.value === 'ALL') return store.requests
  return store.requests.filter((r) => r.status === statusTab.value)
})

function viewDetail(row) {
  selected.value = row
  showDetail.value = true
}

onMounted(() => store.fetchRequests())
</script>

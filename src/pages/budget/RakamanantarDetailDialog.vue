<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card style="width: 720px; max-width: 95vw">
      <q-card-section>
        <div class="text-h6">{{ request?.requestNo }}</div>
        <StatusChip :status="request?.status" />
      </q-card-section>

      <q-stepper v-if="request" :model-value="stepIndex" color="primary" flat animated>
        <q-step v-for="(s, i) in lifecycle" :key="s" :name="i + 1" :title="s" :icon="stepIcon(s)" />
      </q-stepper>

      <q-card-section>
        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-6">
            <div class="text-caption text-grey-6">Source</div>
            <div>{{ request?.sourceCode }} {{ request?.sourceName }}</div>
          </div>
          <div class="col-6">
            <div class="text-caption text-grey-6">Destination</div>
            <div>{{ request?.destCode }} {{ request?.destName }}</div>
          </div>
        </div>
        <div class="q-mb-md">Amount: <NprAmount :amount="request?.amount" size="md" color="primary" /></div>
        <div class="q-mb-md text-body2">{{ request?.justification }}</div>

        <q-table
          v-if="impactRows.length"
          :rows="impactRows"
          :columns="impactColumns"
          dense
          flat
          hide-pagination
          :pagination="{ rowsPerPage: 0 }"
          class="q-mb-md"
        />

        <div v-if="request?.status === 'PENDING_MOF'" class="q-mb-md">
          <BilingualLabel label="MoF Approval Letter" label-np="वित्त मन्त्रालय स्वीकृति" />
          <q-file outlined dense class="q-mt-xs" />
          <q-input v-model="mofRef" outlined dense label="MoF Reference Number" class="q-mt-sm" />
          <q-btn color="primary" icon="upload" label="Upload & Execute Transfer" class="q-mt-sm" @click="execute" />
        </div>

        <q-card v-if="request?.status === 'EXECUTED'" flat bordered class="q-pa-md q-mb-md">
          <div class="text-subtitle2">Generate Notification Letters (सूचना पत्र)</div>
          <div v-for="recipient in notificationRecipients" :key="recipient" class="row items-center q-mt-sm">
            <div class="col">{{ recipient }}</div>
            <q-btn outline icon="download" label="Download PDF" size="sm" />
          </div>
        </q-card>

        <q-expansion-item v-if="request?.approvals?.length" label="Approval History" icon="history">
          <q-list dense>
            <q-item v-for="(a, i) in request.approvals" :key="i">
              <q-item-section>
                <q-item-label>{{ a.action }} — {{ a.by }}</q-item-label>
                <q-item-label caption>{{ a.date }} {{ a.reason ? `— ${a.reason}` : '' }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-expansion-item>
      </q-card-section>

      <q-card-actions v-if="canApprove" align="right">
        <q-btn outline color="negative" icon="cancel" label="Reject with Reason" @click="showReject = true" />
        <q-btn color="positive" icon="check" label="Approve" @click="approve" />
      </q-card-actions>

      <q-dialog v-model="showReject">
        <q-card style="min-width: 400px">
          <q-card-section>
            <BilingualLabel label="Rejection Reason" label-np="अस्वीकार कारण" />
            <q-input v-model="rejectReason" type="textarea" outlined dense rows="3" class="q-mt-sm" />
            <div class="text-caption">{{ rejectReason.length }} / 30 minimum</div>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat label="Cancel" @click="showReject = false" />
            <q-btn color="negative" label="Reject" :disable="rejectReason.length < 30" @click="reject" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRakamanantarStore } from '@/stores/rakamanantar'
import { useAuthStore } from '@/stores/auth'
import { formatNPR } from '@/utils/formatNPR'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'
import StatusChip from '@/components/budget/StatusChip.vue'
import NprAmount from '@/components/budget/NprAmount.vue'

const props = defineProps({
  modelValue: Boolean,
  request: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue'])
const store = useRakamanantarStore()
const authStore = useAuthStore()

const mofRef = ref('')
const showReject = ref(false)
const rejectReason = ref('')

const lifecycle = ['Draft', 'Submitted', 'Approved', 'Executed']
const notificationRecipients = ['Auditor General', 'Ministry of Finance', 'Ko.Le.Ni.Ka.']

const stepIndex = computed(() => {
  const map = { DRAFT: 1, SUBMITTED: 2, APPROVED: 3, PENDING_MOF: 3, EXECUTED: 4, REJECTED: 2 }
  return map[props.request?.status] || 1
})

const canApprove = computed(
  () => authStore.isCAO && ['SUBMITTED', 'PENDING_MOF'].includes(props.request?.status),
)

const impactColumns = [
  { name: 'heading', label: 'Heading', field: 'heading' },
  { name: 'transfer', label: 'Transfer', field: 'transfer', align: 'right' },
]

const impactRows = computed(() => {
  if (!props.request) return []
  return [
    { heading: `${props.request.sourceCode} ${props.request.sourceName}`, transfer: `−${formatNPR(props.request.amount)}` },
    { heading: `${props.request.destCode} ${props.request.destName}`, transfer: `+${formatNPR(props.request.amount)}` },
  ]
})

function stepIcon(s) {
  return { Draft: 'edit', Submitted: 'send', Approved: 'check', Executed: 'done_all' }[s] || 'circle'
}

function approve() {
  store.approveRequest(props.request.id)
  emit('update:modelValue', false)
}

function reject() {
  store.rejectRequest(props.request.id, rejectReason.value)
  showReject.value = false
  emit('update:modelValue', false)
}

function execute() {
  store.executeTransfer(props.request.id, mofRef.value)
  emit('update:modelValue', false)
}
</script>

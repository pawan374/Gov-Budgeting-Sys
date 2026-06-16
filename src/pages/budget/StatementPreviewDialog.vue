<template>
  <q-dialog :model-value="modelValue" maximized @update:model-value="$emit('update:modelValue', $event)">
    <q-card class="report-preview">
      <q-card-section class="row items-center no-print">
        <div class="text-h6">Monthly Expenditure Statement Preview</div>
        <q-space />
        <q-btn
          v-if="hasMinRole(authStore.role, 'ACCOUNT_OFFICER') && localStatus === 'DRAFT'"
          outline
          color="info"
          icon="verified"
          label="Verify Statement"
          @click="verify"
        />
        <q-btn
          v-if="localStatus === 'VERIFIED'"
          color="positive"
          icon="send"
          label="Mark as Submitted"
          @click="showSubmit = true"
        />
        <q-btn flat icon="print" label="Print / PDF" @click="printReport" />
        <q-btn flat icon="close" label="Close" @click="$emit('update:modelValue', false)" />
      </q-card-section>

      <q-banner v-if="amendmentNote" color="warning" class="no-print q-mx-md">
        This statement has been submitted. Generating a new statement for this period will create an amended version.
        Please attach an amendment note.
      </q-banner>

      <q-card-section id="statement-content">
        <GovernmentReportHeader
          title="Monthly Expenditure Statement"
          title-np="मासिक खर्च फाँटवारी"
          :form-no="data?.formNo"
          :fiscal-year="data?.fiscalYear"
          :month="`${data?.month} BS`"
        />

        <q-table
          :rows="data?.rows || []"
          :columns="columns"
          dense
          flat
          bordered
          separator="cell"
          hide-pagination
          :pagination="{ rowsPerPage: 0 }"
        >
          <template #body-cell-approved="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.approved" /></q-td></template>
          <template #body-cell-released="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.released" /></q-td></template>
          <template #body-cell-thisMonth="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.thisMonth" /></q-td></template>
          <template #body-cell-cumulative="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.cumulative" /></q-td></template>
          <template #body-cell-balance="p"><q-td :props="p" class="text-right"><NprAmount :amount="p.row.balance" /></q-td></template>
          <template #bottom-row>
            <q-tr class="text-weight-medium">
              <q-td colspan="2">Recurrent Total</q-td>
              <q-td />
              <q-td />
              <q-td class="text-right"><NprAmount :amount="data?.totals?.recurrent" /></q-td>
              <q-td />
              <q-td />
            </q-tr>
            <q-tr class="text-weight-medium">
              <q-td colspan="2">Capital Total</q-td>
              <q-td />
              <q-td />
              <q-td class="text-right"><NprAmount :amount="data?.totals?.capital" /></q-td>
              <q-td />
              <q-td />
            </q-tr>
            <q-tr class="text-weight-medium">
              <q-td colspan="2">Financial Arrangement Total</q-td>
              <q-td />
              <q-td />
              <q-td class="text-right"><NprAmount :amount="data?.totals?.financial" /></q-td>
              <q-td />
              <q-td />
            </q-tr>
            <q-tr class="text-weight-bold">
              <q-td colspan="2">Grand Total</q-td>
              <q-td />
              <q-td />
              <q-td class="text-right"><NprAmount :amount="data?.totals?.grand" /></q-td>
              <q-td />
              <q-td />
            </q-tr>
          </template>
        </q-table>

        <div class="row q-col-gutter-xl q-mt-xl">
          <div class="col-6">
            <div>Prepared by: ____________</div>
            <div class="q-mt-sm">Date: ____</div>
            <div class="text-caption text-grey-6 q-mt-xs">Account Officer</div>
          </div>
          <div class="col-6">
            <div>Verified by: ____________</div>
            <div class="q-mt-sm">Date: ____</div>
            <div class="text-caption text-grey-6 q-mt-xs">Account Officer</div>
          </div>
        </div>
      </q-card-section>

      <q-dialog v-model="showSubmit">
        <q-card style="min-width: 400px">
          <q-card-section>
            <BilingualLabel label="Submitted to" label-np="पेश गरिएको" />
            <q-input v-model="submittedTo" outlined dense class="q-mt-sm" placeholder="Ko.Le.Ni.Ka. [name], Taaluk Office" />
            <BilingualLabel label="Submission Date" label-np="पेश मिति" class="q-mt-md" />
            <q-input v-model="submittedAt" type="date" outlined dense class="q-mt-sm" />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat label="Cancel" @click="showSubmit = false" />
            <q-btn color="positive" label="Submit" :disable="!submittedTo" @click="submit" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useMonthlyStatementStore } from '@/stores/monthly-statement'
import { useAuthStore } from '@/stores/auth'
import { hasMinRole } from '@/utils/roles'
import GovernmentReportHeader from '@/components/budget/GovernmentReportHeader.vue'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'
import NprAmount from '@/components/budget/NprAmount.vue'
import { office } from '@/mocks/office'

const props = defineProps({
  modelValue: Boolean,
  data: { type: Object, default: null },
  amendmentNote: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])

const store = useMonthlyStatementStore()
const authStore = useAuthStore()

const localStatus = ref(props.data?.status || 'DRAFT')

watch(
  () => props.data,
  (val) => {
    localStatus.value = val?.status || 'DRAFT'
  },
)

const showSubmit = ref(false)
const submittedTo = ref(office.koLeNiKa)
const submittedAt = ref(new Date().toISOString().slice(0, 10))

const columns = [
  { name: 'code', label: 'खर्च शीर्षक (Code)', field: 'code', align: 'left' },
  { name: 'nameNp', label: 'शीर्षकको नाम', field: 'nameNp', align: 'left' },
  { name: 'approved', label: 'विनियोजित रकम', field: 'approved', align: 'right' },
  { name: 'released', label: 'निकासा प्राप्त', field: 'released', align: 'right' },
  { name: 'thisMonth', label: 'यस महिना खर्च', field: 'thisMonth', align: 'right' },
  { name: 'cumulative', label: 'संचित खर्च', field: 'cumulative', align: 'right' },
  { name: 'balance', label: 'बाँकी रकम', field: 'balance', align: 'right' },
]

function verify() {
  store.verifyStatement(props.data?.id)
  localStatus.value = 'VERIFIED'
}

function submit() {
  store.submitStatement(props.data?.id, submittedTo.value, submittedAt.value)
  showSubmit.value = false
  emit('update:modelValue', false)
}

function printReport() {
  window.print()
}
</script>

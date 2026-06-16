<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Voucher Integration Demo" current-label-np="भुक्तानी एकीकरण" />

      <q-card flat bordered class="gov-card--bordered q-pa-md" style="max-width: 640px">
        <div class="text-subtitle1 q-mb-md">Payment Voucher — Budget Check (Prototype Stub)</div>
        <div class="text-caption text-grey-6 q-mb-lg">
          This demonstrates B-04 inline integration beside the heading selector in existing payment forms.
        </div>

        <div class="q-mb-md">
          <BilingualLabel label="Budget Heading" label-np="बजेट शीर्षक" />
          <HeadingSelector v-model="headingId" filter-appropriated class="q-mt-xs" @select="heading = $event" />
        </div>

        <div v-if="heading" class="q-mb-md q-pa-sm bg-grey-1 rounded-borders">
          <BudgetBalanceIndicator :heading="heading" :voucher-amount="voucherAmount" />
        </div>

        <div class="q-mb-md">
          <BilingualLabel label="Voucher Amount (NPR)" label-np="भुक्तानी रकम" />
          <q-input v-model.number="voucherAmount" type="number" outlined dense class="q-mt-xs" />
        </div>

        <div class="row q-gutter-sm">
          <q-btn
            color="primary"
            icon="save"
            label="Post Voucher"
            :disable="isBlocked"
            @click="postVoucher"
          />
          <q-btn
            v-if="isBlocked && authStore.isCAO"
            outline
            color="negative"
            icon="gavel"
            label="Override"
            @click="showOverride = true"
          />
        </div>
      </q-card>
    </div>

    <BudgetOverrideDialog v-model="showOverride" @submit="onOverride" />
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useBudgetControlStore } from '@/stores/budget-control'
import { useAuthStore } from '@/stores/auth'
import { getEffectiveAvailable } from '@/mocks/coa-headings'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import BilingualLabel from '@/components/budget/BilingualLabel.vue'
import HeadingSelector from '@/components/budget/HeadingSelector.vue'
import BudgetBalanceIndicator from '@/components/budget/BudgetBalanceIndicator.vue'
import BudgetOverrideDialog from '@/components/budget/BudgetOverrideDialog.vue'

const $q = useQuasar()
const controlStore = useBudgetControlStore()
const authStore = useAuthStore()

const headingId = ref('')
const heading = ref(null)
const voucherAmount = ref(0)
const showOverride = ref(false)
const overrideApproved = ref(false)

const isBlocked = computed(() => {
  if (!heading.value || overrideApproved.value) return false
  return voucherAmount.value > getEffectiveAvailable(heading.value)
})

function postVoucher() {
  $q.notify({ message: 'Voucher posted (prototype simulation)', color: 'positive', icon: 'check' })
}

function onOverride({ reason }) {
  controlStore.addOverride({
    voucherNo: `PV-2081/82-${String(Math.floor(Math.random() * 900) + 100)}`,
    headingCode: heading.value.code,
    headingName: heading.value.nameNp,
    available: getEffectiveAvailable(heading.value),
    voucherAmt: voucherAmount.value,
    overshoot: voucherAmount.value - getEffectiveAvailable(heading.value),
    overriddenBy: 'गोपाल शर्मा',
    designation: 'प्रमुख लेखा अधिकृत',
    reason,
  })
  overrideApproved.value = true
  $q.notify({ message: 'Override recorded — voucher may proceed', color: 'warning', icon: 'gavel' })
}
</script>

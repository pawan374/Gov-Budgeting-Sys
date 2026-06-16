<template>
  <q-page class="bg-grey-1">
    <div class="page-container">
      <PageBreadcrumb current-label="Carry Forward" current-label-np="अगाडि बढाउने" />

      <q-banner v-if="!authStore.isCAO" class="q-mb-md" color="negative" text-color="white" rounded>
        <template #avatar><q-icon name="lock" /></template>
        This screen is restricted to Chief Account Officer (CAO) only.
      </q-banner>

      <q-card flat bordered class="gov-card--bordered">
        <q-card-section>
          <div class="text-subtitle1">Year-End Carry Forward (वर्षान्त प्रतिबद्धता अगाडि बढाउने)</div>
          <div class="text-caption text-grey-6">Select APPROVED / PARTIALLY_PAID commitments to carry forward to FY 2082/83</div>
        </q-card-section>
        <q-table
          :rows="eligible"
          :columns="columns"
          row-key="id"
          dense
          flat
          separator="cell"
          selection="multiple"
          v-model:selected="selected"
          class="gov-table"
        >
          <template #body-cell-outstanding="p">
            <q-td :props="p" class="text-right"><NprAmount :amount="p.row.outstanding" /></q-td>
          </template>
        </q-table>
        <q-card-actions align="right">
          <q-btn flat icon="arrow_back" label="Back" :to="{ name: 'budget-commitments' }" />
          <q-btn
            color="primary"
            icon="forward"
            label="Confirm Carry Forward"
            :disable="!selected.length || !authStore.isCAO"
            @click="confirm"
          />
        </q-card-actions>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useCommitmentStore } from '@/stores/commitment'
import { useAuthStore } from '@/stores/auth'
import PageBreadcrumb from '@/components/budget/PageBreadcrumb.vue'
import NprAmount from '@/components/budget/NprAmount.vue'

const $q = useQuasar()
const store = useCommitmentStore()
const authStore = useAuthStore()
const selected = ref([])

const eligible = computed(() =>
  store.commitments.filter(
    (c) => ['APPROVED', 'PARTIALLY_PAID'].includes(c.status) && c.outstanding > 0,
  ),
)

const columns = [
  { name: 'commitNo', label: 'Commitment No.', field: 'commitNo', align: 'left' },
  { name: 'party', label: 'Party', field: 'party', align: 'left' },
  { name: 'headingCode', label: 'Heading', field: 'headingCode', align: 'left' },
  { name: 'outstanding', label: 'Outstanding Balance', field: 'outstanding', align: 'right' },
]

function confirm() {
  store.carryForward(selected.value.map((s) => s.id))
  $q.notify({ message: `${selected.value.length} commitments carried forward`, color: 'positive', icon: 'check' })
  selected.value = []
}

onMounted(() => store.fetchCommitments())
</script>

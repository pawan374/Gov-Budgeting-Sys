import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { headings, EXPENDITURE_TYPES } from '@/mocks/coa-headings'
import { activeFiscalYear, APPROPRIATION_ACT_TOTAL } from '@/mocks/fiscal-years'

function buildLines() {
  return headings.map((h, i) => ({
    id: `line-${i + 1}`,
    headingId: h.id,
    code: h.code,
    nameNp: h.nameNp,
    nameEn: h.nameEn,
    type: h.type,
    approved: h.approved,
    released: h.released,
    spent: h.spent,
    committed: h.committed,
    balance: h.released - h.spent - h.committed,
    status: i < 10 ? 'APPROVED' : 'DRAFT',
    fundingSource: h.plannedSource,
    fiscalYear: activeFiscalYear,
    notes: '',
    level: h.level,
    parentId: h.parentId,
  }))
}

export const useBudgetEntryStore = defineStore('budgetEntry', () => {
  const lines = ref(buildLines())
  const fiscalYear = ref(activeFiscalYear)
  const status = ref('DRAFT')
  const loading = ref(false)

  const totals = computed(() => {
    const result = { approved: 0, recurrent: 0, capital: 0, financial: 0 }
    lines.value.forEach((l) => {
      result.approved += l.approved
      if (l.type === 'RECURRENT') result.recurrent += l.approved
      else if (l.type === 'CAPITAL') result.capital += l.approved
      else result.financial += l.approved
    })
    return result
  })

  const typeBreakdown = computed(() => ({
    recurrent: lines.value.filter((l) => l.type === 'RECURRENT').length,
    capital: lines.value.filter((l) => l.type === 'CAPITAL').length,
    financial: lines.value.filter((l) => l.type === 'FINANCIAL').length,
  }))

  const appropriationMismatch = computed(
    () => totals.value.approved !== APPROPRIATION_ACT_TOTAL,
  )

  async function fetchLines() {
    loading.value = true
    await new Promise((r) => setTimeout(r, 300))
    loading.value = false
  }

  function saveLine(line) {
    const idx = lines.value.findIndex((l) => l.id === line.id)
    const balance = line.released - line.spent - line.committed
    const payload = { ...line, balance }
    if (idx >= 0) lines.value[idx] = payload
    else lines.value.push({ ...payload, id: `line-${Date.now()}` })
  }

  function lockBudget() {
    status.value = 'LOCKED'
    lines.value = lines.value.map((l) => ({ ...l, status: 'APPROVED' }))
  }

  function deleteLine(id) {
    lines.value = lines.value.filter((l) => l.id !== id)
  }

  return {
    lines,
    fiscalYear,
    status,
    loading,
    totals,
    typeBreakdown,
    appropriationMismatch,
    appropriationActTotal: APPROPRIATION_ACT_TOTAL,
    expenditureTypes: EXPENDITURE_TYPES,
    fetchLines,
    saveLine,
    lockBudget,
    deleteLine,
  }
})

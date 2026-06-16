import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { headings, getEffectiveAvailable } from '@/mocks/coa-headings'

function buildLedger(headingId) {
  const h = headings.find((x) => x.id === headingId)
  if (!h) return []
  return [
    { date: '2025-07-15', type: 'RELEASE', ref: 'REL-2081-001', dr: 0, cr: h.released * 0.4, balance: h.released * 0.4 },
    { date: '2025-08-20', type: 'VOUCHER', ref: 'PV-2081/82-0089', dr: h.spent * 0.3, cr: 0, balance: h.released * 0.4 - h.spent * 0.3 },
    { date: '2025-09-10', type: 'COMMITMENT', ref: 'CMT-2081/82-0001', dr: h.committed * 0.5, cr: 0, balance: h.released * 0.4 - h.spent * 0.3 - h.committed * 0.5 },
    { date: '2025-10-25', type: 'RAKAMANANTAR', ref: 'RKM-2081/82-001', dr: 0, cr: 200000, balance: getEffectiveAvailable(h) },
    { date: '2025-11-15', type: 'VOUCHER', ref: 'PV-2081/82-0210', dr: h.spent * 0.2, cr: 0, balance: getEffectiveAvailable(h) - h.spent * 0.2 },
  ]
}

export const useBudgetDashboardStore = defineStore('budgetDashboard', () => {
  const headingsData = ref(
    headings.map((h) => ({
      id: h.id,
      code: h.code,
      nameNp: h.nameNp,
      nameEn: h.nameEn,
      type: h.type,
      approved: h.approved,
      released: h.released,
      committed: h.committed,
      spent: h.spent,
      balance: getEffectiveAvailable(h),
      utilPct: h.released ? Math.round((h.spent / h.released) * 100) : 0,
    })),
  )

  const kpis = computed(() => {
    const approved = headingsData.value.reduce((s, h) => s + h.approved, 0)
    const released = headingsData.value.reduce((s, h) => s + h.released, 0)
    const spent = headingsData.value.reduce((s, h) => s + h.spent, 0)
    const remaining = headingsData.value.reduce((s, h) => s + h.balance, 0)
    return {
      approved,
      released,
      spent,
      remaining,
      releasedPct: Math.round((released / approved) * 100),
      spentPct: Math.round((spent / released) * 100),
      remainingPct: Math.round((remaining / approved) * 100),
    }
  })

  const ledgerCache = ref({})

  function getLedger(headingId) {
    if (!ledgerCache.value[headingId]) {
      ledgerCache.value[headingId] = buildLedger(headingId)
    }
    return ledgerCache.value[headingId]
  }

  const reports = ref([
    { id: 'rpt-1', name: 'Budget vs. Actuals', nameNp: 'बजेट तुलनात्मक विवरण', formNo: 'म.ले.प.फा.नं. ८', hasXls: true },
    { id: 'rpt-2', name: 'Quarterly Progress (LMBIS format)', nameNp: 'त्रैमासिक प्रगति विवरण', formNo: 'Q1–Q4', hasXls: true, hasQuarter: true },
    { id: 'rpt-3', name: 'Rakamanantar History', nameNp: 'रकमान्तर विवरण', formNo: '', hasXls: false, hasDateRange: true },
    { id: 'rpt-4', name: 'Shrotantar History', nameNp: 'स्रोतान्तर विवरण', formNo: '', hasXls: false },
    { id: 'rpt-5', name: 'Year-End Lapse Report', nameNp: 'वर्षान्त बाँकी विवरण', formNo: '', hasXls: false, frozenOnly: true },
    { id: 'rpt-6', name: 'Commitment Register', nameNp: 'प्रतिबद्धता लगत', formNo: 'म.ले.प.फा.नं. १८', hasXls: true },
  ])

  async function fetchDashboard() {
    await new Promise((r) => setTimeout(r, 200))
  }

  function generateReport(reportId) {
    return reports.value.find((r) => r.id === reportId)
  }

  return { headingsData, kpis, reports, fetchDashboard, getLedger, generateReport }
})

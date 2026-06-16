import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { headings } from '@/mocks/coa-headings'
import { daysUntil } from '@/utils/nepaliDate'

export const useMonthlyStatementStore = defineStore('monthlyStatement', () => {
  const statements = ref([
    {
      id: 'ms-1',
      period: 'Shrawan 2081',
      periodBs: '2081 Shrawan',
      formNo: 'म.ले.प.फा.नं. १३',
      source: 'GON',
      generatedBy: 'राम बहादुर थापा',
      generatedAt: '2025-08-05',
      verifiedBy: 'राम बहादुर थापा',
      submittedAt: '2025-08-08',
      submittedTo: 'कोष तथा लेखा नियन्त्रक कार्यालय',
      status: 'SUBMITTED',
    },
    {
      id: 'ms-2',
      period: 'Bhadra 2081',
      periodBs: '2081 Bhadra',
      formNo: 'म.ले.प.फा.नं. १३',
      source: 'GON',
      generatedBy: 'राम बहादुर थापा',
      generatedAt: '2025-09-04',
      verifiedBy: 'राम बहादुर थापा',
      submittedAt: '2025-09-06',
      submittedTo: 'कोष तथा लेखा नियन्त्रक कार्यालय',
      status: 'SUBMITTED',
    },
    {
      id: 'ms-3',
      period: 'Ashwin 2081',
      periodBs: '2081 Ashwin',
      formNo: 'म.ले.प.फा.नं. १३',
      source: 'GON',
      generatedBy: 'राम बहादुर थापा',
      generatedAt: '2025-10-03',
      verifiedBy: 'राम बहादुर थापा',
      submittedAt: '2025-10-05',
      submittedTo: 'कोष तथा लेखा नियन्त्रक कार्यालय',
      status: 'SUBMITTED',
    },
    {
      id: 'ms-4',
      period: 'Kartik 2081',
      periodBs: '2081 Kartik',
      formNo: 'म.ले.प.फा.नं. १३',
      source: 'GON',
      generatedBy: 'राम बहादुर थापा',
      generatedAt: '2025-11-02',
      verifiedBy: 'राम बहादुर थापा',
      submittedAt: null,
      submittedTo: '',
      status: 'VERIFIED',
    },
    {
      id: 'ms-5',
      period: 'Mangsir 2081',
      periodBs: '2081 Mangsir',
      formNo: 'म.ले.प.फा.नं. १३',
      source: 'GON',
      generatedBy: 'राम बहादुर थापा',
      generatedAt: '2025-12-01',
      verifiedBy: '',
      submittedAt: null,
      submittedTo: '',
      status: 'DRAFT',
    },
    {
      id: 'ms-6',
      period: 'Ashwin 2081',
      periodBs: '2081 Ashwin',
      formNo: 'फा.नं. २१३',
      source: 'FOREIGN',
      generatedBy: 'राम बहादुर थापा',
      generatedAt: '2025-10-04',
      verifiedBy: 'राम बहादुर थापा',
      submittedAt: '2025-10-06',
      submittedTo: 'कोष तथा लेखा नियन्त्रक कार्यालय',
      status: 'SUBMITTED',
    },
  ])

  const deadlineInfo = ref({
    nextDeadline: '2026-01-05',
    nextPeriod: 'Poush 2081',
    daysRemaining: 5,
  })

  const deadlineBanner = computed(() => {
    const days = daysUntil(deadlineInfo.value.nextDeadline)
    if (days < 0) return { color: 'negative', message: `OVERDUE: ${deadlineInfo.value.nextPeriod} statement not yet submitted` }
    if (days < 3) return { color: 'negative', message: `URGENT: Statement due ${deadlineInfo.value.nextPeriod} — ${days} days remaining` }
    if (days <= 7) return { color: 'warning', message: `Statement due soon: ${deadlineInfo.value.nextPeriod} — ${days} days remaining` }
    return { color: 'info', message: `Next statement due: ${deadlineInfo.value.nextPeriod} (${days} days)` }
  })

  const previewData = ref(null)

  function generateStatement({ month, fiscalYear, source }) {
    const rows = headings.map((h) => ({
      code: h.code,
      nameNp: h.nameNp,
      approved: h.approved,
      released: h.released,
      thisMonth: Math.round(h.spent * 0.08),
      cumulative: h.spent,
      balance: h.released - h.spent,
      type: h.type,
    }))
    const totals = {
      recurrent: rows.filter((r) => r.type === 'RECURRENT').reduce((s, r) => s + r.thisMonth, 0),
      capital: rows.filter((r) => r.type === 'CAPITAL').reduce((s, r) => s + r.thisMonth, 0),
      financial: rows.filter((r) => r.type === 'FINANCIAL').reduce((s, r) => s + r.thisMonth, 0),
      grand: rows.reduce((s, r) => s + r.thisMonth, 0),
    }
    previewData.value = {
      month,
      fiscalYear,
      source,
      formNo: source === 'FOREIGN' ? 'फा.नं. २१३' : 'म.ले.प.फा.नं. १३',
      rows,
      totals,
      status: 'DRAFT',
      id: `ms-${Date.now()}`,
    }
    return previewData.value
  }

  function verifyStatement(id) {
    const s = statements.value.find((x) => x.id === id) || previewData.value
    if (s) s.status = 'VERIFIED'
    if (previewData.value) previewData.value.status = 'VERIFIED'
  }

  function submitStatement(id, submittedTo, submittedAt) {
    const entry = {
      ...(previewData.value || {}),
      id: id || `ms-${Date.now()}`,
      submittedTo,
      submittedAt,
      status: 'SUBMITTED',
      generatedBy: 'राम बहादुर थापा',
      generatedAt: new Date().toISOString().slice(0, 10),
      verifiedBy: 'राम बहादुर थापा',
    }
    statements.value.unshift(entry)
    previewData.value = null
  }

  async function fetchStatements() {
    await new Promise((r) => setTimeout(r, 200))
  }

  return {
    statements,
    deadlineInfo,
    deadlineBanner,
    previewData,
    fetchStatements,
    generateStatement,
    verifyStatement,
    submitStatement,
  }
})

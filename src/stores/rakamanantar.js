import { defineStore } from 'pinia'
import { ref } from 'vue'
import { headings } from '@/mocks/coa-headings'

export const useRakamanantarStore = defineStore('rakamanantar', () => {
  const permissibleLimit = ref(500000)
  const requests = ref([
    {
      id: 'rkm-1',
      requestNo: 'RKM-2081/82-001',
      requestDate: '2025-10-25',
      sourceHeadingId: 'h-21131',
      destHeadingId: 'h-21151',
      sourceCode: '21131',
      sourceName: 'सेवा शुल्क',
      destCode: '21151',
      destName: 'मर्मत सम्भार',
      amount: 350000,
      requestedBy: 'राम बहादुर थापा',
      status: 'EXECUTED',
      justification:
        'Reallocation required due to urgent maintenance needs identified during monsoon inspection. Service charge budget has surplus while maintenance heading is critically low.',
      approvals: [
        { action: 'Submitted', by: 'राम बहादुर थापा', date: '2025-10-25' },
        { action: 'Approved', by: 'गोपाल शर्मा', date: '2025-10-28' },
        { action: 'Executed', by: 'System', date: '2025-10-29' },
      ],
      mofRef: '',
    },
    {
      id: 'rkm-2',
      requestNo: 'RKM-2081/82-002',
      requestDate: '2025-11-15',
      sourceHeadingId: 'h-21112',
      destHeadingId: 'h-21141',
      sourceCode: '21112',
      sourceName: 'भत्ता',
      destCode: '21141',
      destName: 'प्रशिक्षण',
      amount: 280000,
      requestedBy: 'राम बहादुर थापा',
      status: 'APPROVED',
      justification:
        'Training program for new staff scheduled for Poush requires additional budget allocation from allowance savings achieved through vacant positions.',
      approvals: [
        { action: 'Submitted', by: 'राम बहादुर थापा', date: '2025-11-15' },
        { action: 'Approved', by: 'गोपाल शर्मा', date: '2025-11-18' },
      ],
      mofRef: '',
    },
    {
      id: 'rkm-3',
      requestNo: 'RKM-2081/82-003',
      requestDate: '2025-12-01',
      sourceHeadingId: 'h-31111',
      destHeadingId: 'h-31121',
      sourceCode: '31111',
      sourceName: 'भवन निर्माण',
      destCode: '31121',
      destName: 'सडक निर्माण',
      amount: 2500000,
      requestedBy: 'राम बहादुर थापा',
      status: 'PENDING_MOF',
      justification:
        'Building construction phase delayed due to land acquisition issues. Funds reallocated to complete critical road access section before winter season.',
      approvals: [
        { action: 'Submitted', by: 'राम बहादुर थापा', date: '2025-12-01' },
        { action: 'Approved', by: 'गोपाल शर्मा', date: '2025-12-03' },
      ],
      mofRef: '',
    },
    {
      id: 'rkm-4',
      requestNo: 'RKM-2081/82-004',
      requestDate: '2025-09-10',
      sourceHeadingId: 'h-21121',
      destHeadingId: 'h-21114',
      sourceCode: '21121',
      sourceName: 'यातायात खर्च',
      destCode: '21114',
      destName: 'कार्यालय सामग्री',
      amount: 150000,
      requestedBy: 'सीता देवी पौडेल',
      status: 'REJECTED',
      justification:
        'Request to transfer travel savings to office supplies heading for quarterly procurement needs.',
      approvals: [
        { action: 'Submitted', by: 'सीता देवी पौडेल', date: '2025-09-10' },
        { action: 'Rejected', by: 'गोपाल शर्मा', date: '2025-09-12', reason: 'Insufficient justification for cross-activity transfer.' },
      ],
      mofRef: '',
    },
    {
      id: 'rkm-5',
      requestNo: 'RKM-2081/82-005',
      requestDate: '2025-11-28',
      sourceHeadingId: 'h-21151',
      destHeadingId: 'h-21161',
      sourceCode: '21151',
      sourceName: 'मर्मत सम्भार',
      destCode: '21161',
      destName: 'विद्युत शुल्क',
      amount: 120000,
      requestedBy: 'राम बहादुर थापा',
      status: 'SUBMITTED',
      justification:
        'Electrical maintenance work completed under maintenance heading requires reallocation to electricity charges heading for proper accounting classification.',
      approvals: [{ action: 'Submitted', by: 'राम बहादुर थापा', date: '2025-11-28' }],
      mofRef: '',
    },
    {
      id: 'rkm-6',
      requestNo: 'RKM-2081/82-006',
      requestDate: '2025-12-05',
      sourceHeadingId: 'h-31112',
      destHeadingId: 'h-31131',
      sourceCode: '31112',
      sourceName: 'यन्त्र तथा उपकरण',
      destCode: '31131',
      destName: 'सूचना प्रविधि',
      amount: 450000,
      requestedBy: 'राम बहादुर थापा',
      status: 'DRAFT',
      justification: '',
      approvals: [],
      mofRef: '',
    },
  ])

  async function fetchRequests() {
    await new Promise((r) => setTimeout(r, 200))
  }

  function submitRequest(data) {
    const src = headings.find((h) => h.id === data.sourceHeadingId)
    const dst = headings.find((h) => h.id === data.destHeadingId)
    requests.value.unshift({
      id: `rkm-${Date.now()}`,
      requestNo: `RKM-2081/82-${String(requests.value.length + 1).padStart(3, '0')}`,
      requestDate: new Date().toISOString().slice(0, 10),
      sourceCode: src?.code,
      sourceName: src?.nameNp,
      destCode: dst?.code,
      destName: dst?.nameNp,
      requestedBy: 'राम बहादुर थापा',
      status: 'SUBMITTED',
      approvals: [{ action: 'Submitted', by: 'राम बहादुर थापा', date: new Date().toISOString().slice(0, 10) }],
      mofRef: '',
      ...data,
    })
  }

  function approveRequest(id) {
    const r = requests.value.find((x) => x.id === id)
    if (r) {
      r.status = r.amount > permissibleLimit.value ? 'PENDING_MOF' : 'APPROVED'
      r.approvals.push({ action: 'Approved', by: 'गोपाल शर्मा', date: new Date().toISOString().slice(0, 10) })
    }
  }

  function rejectRequest(id, reason) {
    const r = requests.value.find((x) => x.id === id)
    if (r) {
      r.status = 'REJECTED'
      r.approvals.push({ action: 'Rejected', by: 'गोपाल शर्मा', date: new Date().toISOString().slice(0, 10), reason })
    }
  }

  function executeTransfer(id, mofRef) {
    const r = requests.value.find((x) => x.id === id)
    if (r) {
      r.status = 'EXECUTED'
      r.mofRef = mofRef
      r.approvals.push({ action: 'Executed', by: 'System', date: new Date().toISOString().slice(0, 10) })
    }
  }

  return {
    requests,
    permissibleLimit,
    fetchRequests,
    submitRequest,
    approveRequest,
    rejectRequest,
    executeTransfer,
  }
})

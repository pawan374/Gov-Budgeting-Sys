import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { headings } from '@/mocks/coa-headings'

const paymentHistory = {
  'cmt-1': [
    { date: '2025-09-15', amount: 2500000, voucherRef: 'PV-2081/82-0142' },
    { date: '2025-11-20', amount: 1500000, voucherRef: 'PV-2081/82-0287' },
  ],
  'cmt-2': [{ date: '2025-10-05', amount: 800000, voucherRef: 'PV-2081/82-0198' }],
  'cmt-3': [],
  'cmt-4': [{ date: '2025-12-01', amount: 3200000, voucherRef: 'PV-2081/82-0312' }],
}

export const useCommitmentStore = defineStore('commitment', () => {
  const commitments = ref([
    {
      id: 'cmt-1',
      commitNo: 'CMT-2081/82-0001',
      partyId: 'p1',
      party: 'Himalayan Construction Pvt. Ltd.',
      headingId: 'h-31111',
      headingCode: '31111',
      headingName: 'भवन निर्माण',
      contractDate: '2025-07-15',
      contractAmt: 12000000,
      paid: 4000000,
      outstanding: 8000000,
      retentionPct: 5,
      status: 'PARTIALLY_PAID',
      description: 'Construction of administrative building phase I at central office premises.',
      contractRef: 'CON-2081-001',
    },
    {
      id: 'cmt-2',
      commitNo: 'CMT-2081/82-0002',
      partyId: 'p2',
      party: 'National Suppliers Federation',
      headingId: 'h-21114',
      headingCode: '21114',
      headingName: 'कार्यालय सामग्री',
      contractDate: '2025-08-20',
      contractAmt: 1500000,
      paid: 800000,
      outstanding: 700000,
      retentionPct: 0,
      status: 'PARTIALLY_PAID',
      description: 'Annual supply of office stationery and consumables for FY 2081/82.',
      contractRef: 'PO-2081-045',
    },
    {
      id: 'cmt-3',
      commitNo: 'CMT-2081/82-0003',
      partyId: 'p4',
      party: 'Nepal Infrastructure Pvt. Ltd.',
      headingId: 'h-31121',
      headingCode: '31121',
      headingName: 'सडक निर्माण',
      contractDate: '2025-09-01',
      contractAmt: 8500000,
      paid: 0,
      outstanding: 8500000,
      retentionPct: 10,
      status: 'APPROVED',
      description: 'Gravel road construction from main gate to staff quarters area.',
      contractRef: 'CON-2081-012',
    },
    {
      id: 'cmt-4',
      commitNo: 'CMT-2081/82-0004',
      partyId: 'p5',
      party: 'Tech Solutions Nepal',
      headingId: 'h-31131',
      headingCode: '31131',
      headingName: 'सूचना प्रविधि',
      contractDate: '2025-06-10',
      contractAmt: 3200000,
      paid: 3200000,
      outstanding: 0,
      retentionPct: 5,
      status: 'FULLY_PAID',
      description: 'Supply and installation of network infrastructure and server equipment.',
      contractRef: 'PO-2081-022',
    },
    {
      id: 'cmt-5',
      commitNo: 'CMT-2081/82-0005',
      partyId: 'p3',
      party: 'Nepal Telecom',
      headingId: 'h-21161',
      headingCode: '21161',
      headingName: 'विद्युत शुल्क',
      contractDate: '2025-10-15',
      contractAmt: 450000,
      paid: 0,
      outstanding: 450000,
      retentionPct: 0,
      status: 'DRAFT',
      description: 'Annual internet and telecommunication services contract.',
      contractRef: 'SVC-2081-008',
    },
    {
      id: 'cmt-6',
      commitNo: 'CMT-2080/81-0098',
      partyId: 'p1',
      party: 'Himalayan Construction Pvt. Ltd.',
      headingId: 'h-31112',
      headingCode: '31112',
      headingName: 'यन्त्र तथा उपकरण',
      contractDate: '2024-11-01',
      contractAmt: 2800000,
      paid: 2100000,
      outstanding: 700000,
      retentionPct: 5,
      status: 'APPROVED',
      description: 'Heavy machinery procurement carry-forward from FY 2080/81.',
      contractRef: 'CON-2080-089',
    },
    {
      id: 'cmt-7',
      commitNo: 'CMT-2081/82-0006',
      partyId: 'p2',
      party: 'National Suppliers Federation',
      headingId: 'h-21151',
      headingCode: '21151',
      headingName: 'मर्मत सम्भार',
      contractDate: '2025-05-01',
      contractAmt: 980000,
      paid: 200000,
      outstanding: 780000,
      retentionPct: 0,
      status: 'PARTIALLY_PAID',
      description: 'Building maintenance and repair services for monsoon season.',
      contractRef: 'PO-2081-011',
    },
    {
      id: 'cmt-8',
      commitNo: 'CMT-2081/82-0007',
      partyId: 'p4',
      party: 'Nepal Infrastructure Pvt. Ltd.',
      headingId: 'h-31121',
      headingCode: '31121',
      headingName: 'सडक निर्माण',
      contractDate: '2024-12-15',
      contractAmt: 5200000,
      paid: 1800000,
      outstanding: 3400000,
      retentionPct: 8,
      status: 'PARTIALLY_PAID',
      description: 'Overdue road section — payment pending since last quarter.',
      contractRef: 'CON-2080-112',
    },
  ])

  const summary = computed(() => {
    const total = commitments.value.reduce((s, c) => s + c.contractAmt, 0)
    const outstanding = commitments.value.reduce((s, c) => s + c.outstanding, 0)
    const paid = commitments.value.reduce((s, c) => s + c.paid, 0)
    const carryForward = commitments.value.filter(
      (c) => ['APPROVED', 'PARTIALLY_PAID'].includes(c.status) && c.outstanding > 0,
    ).length
    return { total, outstanding, paid, carryForward }
  })

  function getPayments(commitmentId) {
    return paymentHistory[commitmentId] || []
  }

  async function fetchCommitments() {
    await new Promise((r) => setTimeout(r, 200))
  }

  function saveCommitment(data) {
    const heading = headings.find((h) => h.id === data.headingId)
    const payload = {
      ...data,
      id: data.id || `cmt-${Date.now()}`,
      commitNo: data.commitNo || `CMT-2081/82-${String(commitments.value.length + 1).padStart(4, '0')}`,
      headingCode: heading?.code || '',
      headingName: heading?.nameNp || '',
      outstanding: data.contractAmt - (data.paid || 0),
      status: data.status || 'DRAFT',
    }
    const idx = commitments.value.findIndex((c) => c.id === payload.id)
    if (idx >= 0) commitments.value[idx] = payload
    else commitments.value.unshift(payload)
  }

  function carryForward(ids) {
    commitments.value = commitments.value.map((c) =>
      ids.includes(c.id) ? { ...c, fiscalYear: '2082/83', status: 'APPROVED' } : c,
    )
  }

  return { commitments, summary, fetchCommitments, saveCommitment, getPayments, carryForward }
})

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { headings } from '@/mocks/coa-headings'

export const useShrotantarStore = defineStore('shrotantar', () => {
  const requests = ref([
    {
      id: 'srt-1',
      requestNo: 'SRT-2081/82-001',
      headingId: 'h-21114',
      headingCode: '21114',
      headingName: 'कार्यालय सामग्री',
      fromSource: 'GON_INTERNAL',
      toSource: 'FOREIGN_GRANT',
      amount: 450000,
      status: 'APPROVED',
      requestDate: '2025-10-20',
      reason: 'Expenditure recorded against foreign grant source due to donor-funded procurement channel.',
      mofRef: '',
    },
    {
      id: 'srt-2',
      requestNo: 'SRT-2081/82-002',
      headingId: 'h-31112',
      headingCode: '31112',
      headingName: 'यन्त्र तथा उपकरण',
      fromSource: 'FOREIGN_GRANT',
      toSource: 'GON_INTERNAL',
      amount: 280000,
      status: 'SUBMITTED',
      requestDate: '2025-11-25',
      reason: 'Partial payment made from GoN internal source pending grant disbursement.',
      mofRef: '',
    },
    {
      id: 'srt-3',
      requestNo: 'SRT-2081/82-003',
      headingId: 'h-21141',
      headingCode: '21141',
      headingName: 'प्रशिक्षण',
      fromSource: 'FOREIGN_GRANT',
      toSource: 'GON_INTERNAL',
      amount: 150000,
      status: 'EXECUTED',
      requestDate: '2025-09-05',
      reason: 'Training expenditure reclassified after grant agreement amendment.',
      mofRef: 'MoF/2081/445',
    },
    {
      id: 'srt-4',
      requestNo: 'SRT-2081/82-004',
      headingId: 'h-31121',
      headingCode: '31121',
      headingName: 'सडक निर्माण',
      fromSource: 'INTERNAL_LOAN',
      toSource: 'GON_INTERNAL',
      amount: 1200000,
      status: 'DRAFT',
      requestDate: '2025-12-08',
      reason: '',
      mofRef: '',
    },
    {
      id: 'srt-5',
      requestNo: 'SRT-2081/82-005',
      headingId: 'h-21114',
      headingCode: '21114',
      headingName: 'कार्यालय सामग्री',
      fromSource: 'GON_INTERNAL',
      toSource: 'FOREIGN_GRANT',
      amount: 180000,
      status: 'PENDING',
      requestDate: '2025-12-12',
      reason: 'Additional mismatch identified during quarterly reconciliation review.',
      mofRef: '',
    },
  ])

  const mismatches = computed(() =>
    headings
      .filter((h) => h.plannedSource !== h.actualSource)
      .map((h) => ({
        headingId: h.id,
        headingCode: h.code,
        headingName: h.nameNp,
        plannedSource: h.plannedSource,
        amountPlanned: h.approved,
        actualSource: h.actualSource,
        amountSpent: h.spent,
        difference: Math.abs(h.spent * 0.15),
      })),
  )

  async function fetchRequests() {
    await new Promise((r) => setTimeout(r, 200))
  }

  function submitRequest(data) {
    const heading = headings.find((h) => h.id === data.headingId)
    requests.value.unshift({
      id: `srt-${Date.now()}`,
      requestNo: `SRT-2081/82-${String(requests.value.length + 1).padStart(3, '0')}`,
      headingCode: heading?.code,
      headingName: heading?.nameNp,
      requestDate: new Date().toISOString().slice(0, 10),
      status: 'SUBMITTED',
      ...data,
    })
  }

  return { requests, mismatches, fetchRequests, submitRequest }
})

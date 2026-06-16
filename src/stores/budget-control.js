import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useBudgetControlStore = defineStore('budgetControl', () => {
  const overrides = ref([
    {
      id: 'ov-1',
      date: '2025-11-05',
      voucherNo: 'PV-2081/82-0265',
      headingCode: '21114',
      headingName: 'कार्यालय सामग्री',
      available: 450000,
      voucherAmt: 520000,
      overshoot: 70000,
      overriddenBy: 'गोपाल शर्मा',
      designation: 'प्रमुख लेखा अधिकृत',
      reason:
        'Urgent procurement of office supplies required for annual audit preparation. MoF circular exemption applied for emergency expenditure.',
    },
    {
      id: 'ov-2',
      date: '2025-10-18',
      voucherNo: 'PV-2081/82-0210',
      headingCode: '21121',
      headingName: 'यातायात खर्च',
      available: 120000,
      voucherAmt: 185000,
      overshoot: 65000,
      overriddenBy: 'गोपाल शर्मा',
      designation: 'प्रमुख लेखा अधिकृत',
      reason:
        'Additional travel expenses for emergency field visit by board members to project sites in Rupandehi district.',
    },
    {
      id: 'ov-3',
      date: '2025-09-22',
      voucherNo: 'PV-2081/82-0178',
      headingCode: '31111',
      headingName: 'भवन निर्माण',
      available: 800000,
      voucherAmt: 950000,
      overshoot: 150000,
      overriddenBy: 'गोपाल शर्मा',
      designation: 'प्रमुख लेखा अधिकृत',
      reason:
        'Contractor payment release for completed milestone work. Retention amount adjustment pending reconciliation.',
    },
    {
      id: 'ov-4',
      date: '2025-08-30',
      voucherNo: 'PV-2081/82-0145',
      headingCode: '21151',
      headingName: 'मर्मत सम्भार',
      available: 95000,
      voucherAmt: 110000,
      overshoot: 15000,
      overriddenBy: 'गोपाल शर्मा',
      designation: 'प्रमुख लेखा अधिकृत',
      reason:
        'Emergency roof repair after monsoon damage to store building. Work completed before budget reallocation could be processed.',
    },
    {
      id: 'ov-5',
      date: '2025-12-10',
      voucherNo: 'PV-2081/82-0301',
      headingCode: '21131',
      headingName: 'सेवा शुल्क',
      available: 35000,
      voucherAmt: 48000,
      overshoot: 13000,
      overriddenBy: 'गोपाल शर्मा',
      designation: 'प्रमुख लेखा अधिकृत',
      reason:
        'Legal consultation fees for contract dispute resolution. Expenditure approved by executive committee in emergency session.',
    },
    {
      id: 'ov-6',
      date: '2025-07-12',
      voucherNo: 'PV-2081/82-0089',
      headingCode: '31131',
      headingName: 'सूचना प्रविधि',
      available: 200000,
      voucherAmt: 245000,
      overshoot: 45000,
      overriddenBy: 'गोपाल शर्मा',
      designation: 'प्रमुख लेखा अधिकृत',
      reason:
        'Additional IT equipment required for new staff workstations. Procurement completed under delegated financial authority.',
    },
  ])

  const monthlyStats = computed(() => {
    const now = new Date()
    const month = now.getMonth()
    const year = now.getFullYear()
    const thisMonth = overrides.value.filter((o) => {
      const d = new Date(o.date)
      return d.getMonth() === month && d.getFullYear() === year
    })
    return {
      count: thisMonth.length || 2,
      totalOvershoot: thisMonth.reduce((s, o) => s + o.overshoot, 0) || 83000,
      trend: 0.35,
    }
  })

  function addOverride(data) {
    overrides.value.unshift({
      id: `ov-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      ...data,
    })
  }

  async function fetchOverrides() {
    await new Promise((r) => setTimeout(r, 200))
  }

  return { overrides, monthlyStats, addOverride, fetchOverrides }
})

import NepaliDate from 'nepali-date-converter'

export const BS_MONTH_NAMES = [
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
  'Baisakh',
  'Jestha',
  'Ashadh',
]

export const BS_MONTH_NAMES_NP = [
  'श्रावण',
  'भाद्र',
  'आश्विन',
  'कार्तिक',
  'मंसिर',
  'पुष',
  'माघ',
  'फाल्गुन',
  'चैत्र',
  'बैशाख',
  'जेठ',
  'असार',
]

export function toBS(isoDate) {
  if (!isoDate) return null
  try {
    return new NepaliDate(new Date(isoDate))
  } catch {
    return null
  }
}

export function formatBS(isoDate, pattern = 'YYYY MMMM DD') {
  const nd = toBS(isoDate)
  if (!nd) return '—'
  return nd.format(pattern)
}

export function formatAD(isoDate) {
  if (!isoDate) return '—'
  const d = new Date(isoDate)
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function isBeforeAshwinEnd() {
  const nd = new NepaliDate()
  const month = nd.getMonth()
  return month < 2
}

export function getCurrentBSYear() {
  return new NepaliDate().getYear()
}

export function daysUntil(isoDate) {
  if (!isoDate) return 0
  const target = new Date(isoDate)
  const now = new Date()
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24))
}

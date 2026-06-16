export function getBalancePercent(balance, approved) {
  if (!approved) return 100
  return (balance / approved) * 100
}

export function getBalanceRowClass(balance, approved) {
  const pct = getBalancePercent(balance, approved)
  if (pct < 10) return 'balance-row--critical'
  if (pct < 20) return 'balance-row--warning'
  return ''
}

export function getBalanceDotColor(balance, approved, released) {
  const base = released || approved
  if (!base) return 'positive'
  const pct = getBalancePercent(balance, base)
  if (pct < 5) return 'negative'
  if (pct < 20) return 'warning'
  return 'positive'
}

export function getRemainingAfterVoucher(available, voucherAmount) {
  return available - (voucherAmount || 0)
}

export function getVoucherChipColor(available, released, voucherAmount) {
  const remaining = getRemainingAfterVoucher(available, voucherAmount)
  if (remaining < 0) return 'negative'
  const pct = released ? (remaining / released) * 100 : 100
  if (pct < 5) return 'negative'
  if (pct < 20) return 'warning'
  return 'positive'
}

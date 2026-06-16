export function formatNPR(amount) {
  if (!amount && amount !== 0) return '—'
  const s = Math.abs(amount).toFixed(2)
  const [int, dec] = s.split('.')
  let result = ''
  const n = int.length
  if (n <= 3) {
    result = int
  } else {
    result = int.slice(-3)
    let rem = int.slice(0, n - 3)
    while (rem.length > 2) {
      result = rem.slice(-2) + ',' + result
      rem = rem.slice(0, rem.length - 2)
    }
    result = rem + ',' + result
  }
  return (amount < 0 ? '(रू ' : 'रू ') + result + '.' + dec + (amount < 0 ? ')' : '')
}

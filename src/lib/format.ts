export function formatINR(amount: number): string {
  return ('Rs ' + new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount))
}

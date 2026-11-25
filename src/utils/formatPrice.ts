const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

// Zwraca null dla wszystkiego, co nie jest nieujemną całkowitą liczbą centów
export const parseCents = (value: string | number): number | null => {
  // Sam Number() przyjąłby też "", " " czy "1e3"
  if (typeof value === 'string' && !/^\d+$/.test(value)) return null

  const cents = Number(value)
  return Number.isSafeInteger(cents) && cents >= 0 ? cents : null
}

export const formatPrice = (value: string | number): string => {
  const cents = parseCents(value)
  // Lepiej nie pokazać nic niż nieprawdziwą cenę
  return cents === null ? '' : usd.format(cents / 100)
}

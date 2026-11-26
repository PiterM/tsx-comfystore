// Zwraca null dla wszystkiego, co nie jest dodatnią liczbą całkowitą z adresu
export const parseProductId = (value: string | undefined): number | null => {
  if (!value || !/^\d+$/.test(value)) return null

  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

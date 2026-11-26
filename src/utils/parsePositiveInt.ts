// Dodatnia liczba całkowita zapisana samymi cyframi, np. numer w adresie; null dla reszty
export const parsePositiveInt = (value: string | null | undefined): number | null => {
  // Sam Number() przyjąłby też "", " 1" czy "1e3"
  if (!value || !/^\d+$/.test(value)) return null

  const number = Number(value)
  return Number.isSafeInteger(number) && number > 0 ? number : null
}

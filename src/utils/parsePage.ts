// Numer strony z adresu; wszystko poza dodatnią liczbą całkowitą to pierwsza strona
export const parsePage = (value: string | null): number => {
  const page = Number(value)
  return /^\d+$/.test(value ?? '') && Number.isSafeInteger(page) && page > 0 ? page : 1
}

export const formatProductCount = (total: number): string => {
  const count = Number.isInteger(total) && total > 0 ? total : 0
  // Liczba pojedyncza także dla zera, tak jak na makiecie
  return `${count} ${count > 1 ? 'products' : 'product'}`
}

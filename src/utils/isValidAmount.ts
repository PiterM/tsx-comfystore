// Ilość sztuk to dodatnia liczba całkowita; "max" ogranicza ją tam, gdzie przychodzi z formularza
export const isValidAmount = (amount: number, max = Infinity) =>
  Number.isInteger(amount) && amount >= 1 && amount <= max

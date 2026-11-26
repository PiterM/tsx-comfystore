const MIN_USERNAME_LENGTH = 3
const MIN_PASSWORD_LENGTH = 6
// Celowo proste: ostatecznie adres i tak sprawdza serwer
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const usernameError = (value: string) => {
  if (!value) return 'Username is required'
  if (value.length < MIN_USERNAME_LENGTH) {
    return `Username must have at least ${MIN_USERNAME_LENGTH} characters`
  }
}

export const emailError = (value: string) => {
  if (!value) return 'Email is required'
  if (!EMAIL.test(value)) return 'Enter a valid email'
}

export const passwordError = (value: string) => {
  if (!value) return 'Password is required'
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Password must have at least ${MIN_PASSWORD_LENGTH} characters`
  }
}

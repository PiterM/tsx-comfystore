import axios from 'axios'
import type { AxiosError } from 'axios'
import { API_BASE_URL, API_TIMEOUT_MS } from '../config'

type TokenGetter = () => string | null

// Token jest wstrzykiwany z zewnątrz, żeby klient nie zależał od store
let getToken: TokenGetter = () => null

export const setTokenGetter = (getter: TokenGetter) => {
  getToken = getter
}

// Celowo nie przechowuje błędu axios, bo jego konfiguracja zawiera hasło lub token
export class ApiError extends Error {
  readonly status: number | null // null: brak odpowiedzi (sieć lub timeout)
  readonly details: unknown

  constructor(message: string, status: number | null, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const toApiError = ({ response }: AxiosError): ApiError => {
  if (!response) return new ApiError('Cannot reach the server', null)

  // Treść błędu nie musi mieć kształtu API, np. strona HTML przy 502
  const body: unknown = response.data
  const error = isRecord(body) && isRecord(body.error) ? body.error : {}
  const message =
    typeof error.message === 'string' && error.message ? error.message : 'Something went wrong'

  return new ApiError(message, response.status, error.details)
}

// "/orders", "/orders/5" i "/orders?page=2", ale nie np. "/orders-export"
const ORDERS_URL = /^\/orders($|[/?])/

export const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: API_TIMEOUT_MS })

apiClient.interceptors.request.use((config) => {
  const token = ORDERS_URL.test(config.url ?? '') ? getToken() : null
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(undefined, (error: unknown) =>
  // Anulowanie musi zostać sobą, żeby React Query je rozpoznał
  Promise.reject(!axios.isCancel(error) && axios.isAxiosError(error) ? toApiError(error) : error)
)

import { AxiosError } from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { apiClient } from '../api/client'

type Reply = { status: number; data?: unknown } | 'network-error' | 'timeout'

// Odpowiedź zależna od żądania, np. inna dla każdej kategorii. Nierozstrzygnięta obietnica
// zostawia żądanie w drodze.
type ReplyFor = (config: InternalAxiosRequestConfig) => Reply | Promise<Reply>

// Zastępuje sieć: zapisuje żądania i odpowiada tym, co poda test
export const installFakeAdapter = () => {
  const originalAdapter = apiClient.defaults.adapter
  const requests: InternalAxiosRequestConfig[] = []
  let reply: Reply | ReplyFor = { status: 200, data: {} }

  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    // Własna zmienna, żeby jedna odpowiedź nie zmieniła się w trakcie obsługi żądania
    const current = typeof reply === 'function' ? await reply(config) : reply

    if (current === 'network-error') {
      throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)
    }
    if (current === 'timeout') {
      throw new AxiosError('timeout exceeded', AxiosError.ECONNABORTED, config)
    }

    const response: AxiosResponse = {
      status: current.status,
      statusText: '',
      data: current.data,
      headers: {},
      config,
    }
    // Własny adapter sam musi odrzucić odpowiedź z błędnym statusem
    if (current.status >= 400) {
      throw new AxiosError('Request failed', AxiosError.ERR_BAD_RESPONSE, config, null, response)
    }
    return response
  }

  const lastRequest = () => {
    const request = requests.at(-1)
    if (!request) throw new Error('No request was sent')
    return request
  }

  return {
    requests,
    lastRequest,
    lastUrl: () => apiClient.getUri(lastRequest()),
    replyWith: (next: Reply | ReplyFor) => {
      reply = next
    },
    restore: () => {
      apiClient.defaults.adapter = originalAdapter
    },
  }
}

import { AxiosError } from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { apiClient } from '../api/client'

type Reply = { status: number; data?: unknown } | 'network-error' | 'timeout'

// Zastępuje sieć: zapisuje żądania i odpowiada tym, co poda test
export const installFakeAdapter = () => {
  const originalAdapter = apiClient.defaults.adapter
  const requests: InternalAxiosRequestConfig[] = []
  let reply: Reply = { status: 200, data: {} }

  apiClient.defaults.adapter = async (config) => {
    requests.push(config)

    if (reply === 'network-error') {
      throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)
    }
    if (reply === 'timeout') {
      throw new AxiosError('timeout exceeded', AxiosError.ECONNABORTED, config)
    }

    const response: AxiosResponse = {
      status: reply.status,
      statusText: '',
      data: reply.data,
      headers: {},
      config,
    }
    // Własny adapter sam musi odrzucić odpowiedź z błędnym statusem
    if (reply.status >= 400) {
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
    replyWith: (next: Reply) => {
      reply = next
    },
    restore: () => {
      apiClient.defaults.adapter = originalAdapter
    },
  }
}

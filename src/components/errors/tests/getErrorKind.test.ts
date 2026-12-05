import { describe, expect, it } from 'vitest'
import { ApiError } from '../../../api/client'
import { getErrorKind } from '../getErrorKind'

// Kształt, w jakim router przekazuje do granicy błędu rzucone data()
const routeError = (status: number) => ({ status, statusText: '', data: null, internal: false })

const apiError = (status: number | null) => new ApiError('details from the server', status)

describe('getErrorKind', () => {
  it.each([
    ['a route 404', routeError(404), 'not-found'],
    ['an API 404', apiError(404), 'not-found'],
    ['a route 503', routeError(503), 'server'],
    ['an API 500', apiError(500), 'server'],
    ['an API 502', apiError(502), 'server'],
    ['no response from the API', apiError(null), 'network'],
    ['another API client error', apiError(400), 'unexpected'],
    ['another route status', routeError(405), 'unexpected'],
    ['a render error', new TypeError('x is undefined'), 'unexpected'],
    ['a thrown string', 'boom', 'unexpected'],
    ['nothing', undefined, 'unexpected'],
  ])('classifies %s', (_name, error, kind) => {
    expect(getErrorKind(error)).toBe(kind)
  })
})

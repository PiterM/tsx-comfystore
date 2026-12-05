import { onlineManager } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/client'
import { createTestQueryClient } from '../../test-utils/renderWithProviders'

const failWith = (status: number | null) =>
  vi.fn<() => Promise<string>>().mockRejectedValue(new ApiError('boom', status))

const read = (queryFn: () => Promise<string>) =>
  createTestQueryClient().query({ queryKey: ['test'], queryFn })

afterEach(() => onlineManager.setOnline(true))

describe('retry rules', () => {
  it.each([400, 401, 403, 404, 499])('does not retry a %i', async (status) => {
    const queryFn = failWith(status)

    await expect(read(queryFn)).rejects.toMatchObject({ status })

    expect(queryFn).toHaveBeenCalledTimes(1)
  })

  it.each([500, 503, null])('retries once after the status %j', async (status) => {
    const queryFn = failWith(status)

    await expect(read(queryFn)).rejects.toMatchObject({ status })

    expect(queryFn).toHaveBeenCalledTimes(2)
  })

  it('returns the data when the retry succeeds', async () => {
    const queryFn = failWith(500).mockRejectedValueOnce(new ApiError('boom', 500))
    queryFn.mockResolvedValue('data')

    await expect(read(queryFn)).resolves.toBe('data')
  })

  // Domyślnie zapytanie offline jest wstrzymywane i loader nigdy by się nie skończył
  it('reports an error instead of waiting when the browser is offline', async () => {
    onlineManager.setOnline(false)
    const queryFn = failWith(null)

    await expect(read(queryFn)).rejects.toMatchObject({ status: null })
  })
})

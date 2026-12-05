import { createMemoryRouter } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { setupStore } from '../../store/store'
import { createTestQueryClient } from '../../test-utils/renderWithProviders'
import { appContext, createGetContext } from '../context'

describe('router context', () => {
  it('gives loaders the store and the query client', async () => {
    const dependencies = { store: setupStore(), queryClient: createTestQueryClient() }
    const loader = vi.fn(({ context }: LoaderFunctionArgs) => context.get(appContext))

    const router = createMemoryRouter([{ id: 'probe', path: '/', loader, Component: () => null }], {
      getContext: createGetContext(dependencies),
    })

    await vi.waitFor(() => expect(router.state.loaderData.probe).toBeDefined())
    expect(router.state.loaderData.probe).toBe(dependencies)
  })
})

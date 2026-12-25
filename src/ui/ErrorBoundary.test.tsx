import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary.tsx'

function Boom(): never {
  throw new Error('Synthetic render failure')
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('catches render errors, announces an alert, and calls onResetToSample', async () => {
    const user = userEvent.setup()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onReset = vi.fn<() => void>()

    render(
      <ErrorBoundary onResetToSample={onReset}>
        <Boom />
      </ErrorBoundary>,
    )

    expect(
      screen.getByRole('heading', {
        name: 'Something went wrong displaying this file',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Synthetic render failure',
    )
    expect(errorSpy).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Load sample file' }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })
})

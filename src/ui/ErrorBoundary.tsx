import { Component, type ErrorInfo, type ReactNode } from 'react'

type ErrorBoundaryProps = {
  children: ReactNode
  onResetToSample?: () => void
}

type ErrorBoundaryState = {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message =
      error instanceof Error && error.message
        ? error.message
        : 'An unexpected problem occurred while displaying this file.'
    return { hasError: true, message }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Company story render error:', error, info)
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, message: '' })
    this.props.onResetToSample?.()
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <div className="flex min-h-screen flex-col bg-surface text-ink">
        <header className="bg-navy text-white">
          <div className="mx-auto max-w-[1040px] px-5 py-6 sm:px-8">
            <p className="text-[15px] font-medium text-navy-muted">
              Company story
            </p>
            <h1 className="mt-2 font-serif text-[28px] leading-tight font-semibold sm:text-[34px]">
              Something went wrong displaying this file
            </h1>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1040px] flex-1 px-5 py-10 sm:px-8">
          <div
            role="alert"
            className="max-w-2xl border-l-[3px] border-warning bg-warning-bg px-5 py-4"
          >
            <p className="text-[16px] font-semibold text-warning">
              This page could not be shown.
            </p>
            <p className="mt-2 text-[15px] text-warning-ink [overflow-wrap:anywhere]">
              {this.state.message}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-[6px] bg-navy px-4 text-[15px] font-medium text-white transition-colors hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Load sample file
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-[6px] border border-line bg-surface px-4 text-[15px] font-medium text-ink transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Reload page
            </button>
          </div>
        </main>
      </div>
    )
  }
}

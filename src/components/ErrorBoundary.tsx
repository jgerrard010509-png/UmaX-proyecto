import React from 'react';

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-[100dvh] bg-white dark:bg-black text-[#0F1419] dark:text-[#E7E9EA] flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#16181C] p-6 space-y-4">
            <h1 className="text-lg font-extrabold">Something went wrong loading UmaX</h1>
            <p className="text-xs text-[#536471] dark:text-[#8B98A5] break-words font-mono bg-white dark:bg-black p-3 rounded-xl border border-[#EFF3F4] dark:border-[#2F3336]">
              {this.state.error.message || String(this.state.error)}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-full bg-[#1D9BF0] text-white text-xs font-bold"
              >
                Reload App
              </button>
              <button
                type="button"
                onClick={() => this.setState({ error: null })}
                className="px-4 py-2 rounded-full border border-[#CFD9DE] dark:border-[#2F3336] text-xs font-bold"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

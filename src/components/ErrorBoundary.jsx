import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[ErrorBoundary] Caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-screen bg-[#FAF8F5]">
          <div className="max-w-md w-full bg-white border border-[#E6E1DC] rounded-2xl shadow-lg p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center text-2xl font-bold mx-auto mb-5">!</div>
            <h1 className="text-xl font-extrabold text-[#1A1714] mb-2">Something went wrong</h1>
            <p className="text-sm font-medium text-[#8C8279] mb-6 leading-relaxed">
              An unexpected error occurred. Your data is safe — try reloading the page.
            </p>
            {this.state.error && (
              <details className="text-left mb-6 bg-[#F5F1E8] border border-[#E6E1DC] rounded-xl p-3">
                <summary className="text-xs font-bold text-[#8C8279] cursor-pointer uppercase tracking-wider">Error Details</summary>
                <pre className="mt-2 text-[11px] text-[#5C524A] font-mono whitespace-pre-wrap break-words">
                  {this.state.error.message || String(this.state.error)}
                </pre>
              </details>
            )}
            <button
              onClick={() => window.location.reload()}
              className="bg-[#B45F43] text-white border-none px-6 py-3 rounded-xl text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

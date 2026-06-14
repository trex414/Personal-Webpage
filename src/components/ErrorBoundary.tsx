import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    error: null
  };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Portfolio render error:', error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-gray-50 px-6 py-12">
          <div className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-sm">
            <h1 className="mb-3 text-2xl font-bold text-gray-900">Something stopped the site from rendering</h1>
            <p className="mb-4 text-gray-700">
              React hit an error while loading the page. This message is here so the screen does not go blank.
            </p>
            <pre className="overflow-auto rounded bg-gray-900 p-4 text-sm text-white">
              {this.state.error.message}
            </pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

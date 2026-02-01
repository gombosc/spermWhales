'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[400px] flex items-center justify-center bg-[#0A0F1E]">
          <div className="terminal-panel p-8 rounded-lg max-w-md text-center">
            <div className="text-red-500 text-4xl mb-4">!</div>
            <h3 className="text-[#00FFFF] text-xl font-bold mb-2">
              System Malfunction
            </h3>
            <p className="text-gray-300 text-sm mb-4">
              An error occurred while rendering this component.
            </p>
            <p className="text-gray-600 text-xs font-mono mb-4">
              {this.state.error?.message || 'Unknown error'}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-6 py-2 bg-[#00FFFF] text-[#0A0F1E] rounded font-bold hover:bg-[#00CCCC] transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// WebGL-specific error fallback
export function WebGLFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0F1E]">
      <div className="terminal-panel p-8 rounded-lg max-w-lg text-center">
        <div className="text-yellow-500 text-5xl mb-4">
          <svg
            className="w-16 h-16 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h3 className="text-[#00FFFF] text-xl font-bold mb-2">
          WebGL Not Supported
        </h3>
        <p className="text-gray-300 text-sm mb-4">
          Your browser or device does not support WebGL, which is required for
          the 3D visualization.
        </p>
        <div className="text-gray-500 text-xs">
          <p className="mb-2">Try one of the following:</p>
          <ul className="list-disc list-inside text-left">
            <li>Update your browser to the latest version</li>
            <li>Enable hardware acceleration in browser settings</li>
            <li>Try a different browser (Chrome, Firefox, Safari)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default ErrorBoundary;

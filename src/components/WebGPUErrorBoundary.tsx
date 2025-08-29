import React, { Component, ReactNode } from 'react';
import { UnsupportedBrowser } from './UnsupportedBrowser';
import { OverlayComponent } from './OverlayComponent';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class WebGPUErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    console.error('WebGPU Error Boundary caught error:', error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('WebGPU Error Details:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });
  }

  render() {
    if (this.state.hasError) {
      // Show unsupported browser component for any WebGPU-related errors
      return (
        <>
          <UnsupportedBrowser />
          <OverlayComponent />
        </>
      );
    }

    return this.props.children;
  }
}
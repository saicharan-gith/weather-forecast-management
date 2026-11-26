import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@fluentui/react-components';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Weather Forecast Management encountered a rendering error.', error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="fatal-error">
          <div className="fatal-error-card">
            <h1>Something went wrong</h1>
            <p>The application could not render this view. Reload the app to try again.</p>
            <Button appearance="primary" onClick={() => window.location.reload()}>
              Reload application
            </Button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

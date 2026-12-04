import { Component, type ErrorInfo, type ReactNode } from "react";

type ErrorBoundaryState = { failed: boolean };

export default class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("CrimeMatrix screen failed to render", error, info.componentStack);
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="error-fallback" role="alert">
          <span className="eyebrow">INVESTIGATION PAUSED</span>
          <h1>CrimeMatrix could not load this screen</h1>
          <p>Your saved investigation remains on this device.</p>
          <button
            className="button primary"
            onClick={() => window.location.assign("/")}
          >
            Return to the landing page
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

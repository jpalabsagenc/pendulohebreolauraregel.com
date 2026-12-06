import { Component, type ReactNode } from 'react';

/** Aísla fallos (p. ej. un dispositivo sin WebGL) para que el resto de la app siga funcionando. */
export class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

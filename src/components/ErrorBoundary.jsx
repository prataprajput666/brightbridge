import React from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { STORAGE_KEY } from '../utils/storage';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, info) {
    if (typeof console !== 'undefined') {
      console.error('BrightBridge ErrorBoundary caught:', error, info);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-main" style={{ paddingTop: '3rem' }}>
          <div className="card card-soft-yellow" style={{ maxWidth: 620, margin: '0 auto', textAlign: 'center' }} role="alert">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <AlertCircle size={56} color="#8a5a00" aria-hidden="true" />
            </div>
            <h1>Oops, something went wrong</h1>
            <p>
              BrightBridge paused to keep everything safe. You can reload the page and continue learning.
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Details: {this.state.errorMessage}
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <button type="button" className="btn btn-primary btn-lg" onClick={this.handleReload}>
                <RefreshCw size={20} aria-hidden="true" />
                Reload BrightBridge
              </button>
              <button type="button" className="btn btn-secondary" onClick={this.handleResetData}>
                Restore Demo Data & Reload
              </button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

import React, { useState } from 'react';
import UploadZone from './components/UploadZone';
import SavingsReport from './components/SavingsReport';
import LoadingSpinner from './components/LoadingSpinner';

export default function App() {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleUpload = async (file) => {
    setStatus('loading');
    setResult(null);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('statement', file);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Analysis failed. Please try again.');
        setStatus('error');
        return;
      }

      setResult(data);
      setStatus('done');
    } catch (err) {
      setErrorMsg('Could not connect to the server. Please make sure the backend is running.');
      setStatus('error');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setResult(null);
    setErrorMsg('');
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>💳</span>
            <span style={styles.logoText}>MerchantSaver</span>
          </div>
          <p style={styles.tagline}>Upload your processing statement — see how much you could save.</p>
        </div>
      </header>

      <main style={styles.main}>
        {status === 'idle' && (
          <UploadZone onUpload={handleUpload} />
        )}

        {status === 'loading' && (
          <LoadingSpinner />
        )}

        {status === 'error' && (
          <div style={styles.errorCard}>
            <div style={styles.errorIcon}>⚠️</div>
            <h2 style={styles.errorTitle}>Analysis Failed</h2>
            <p style={styles.errorMsg}>{errorMsg}</p>
            <button style={styles.retryBtn} onClick={handleReset}>
              Try Again
            </button>
          </div>
        )}

        {status === 'done' && result && (
          <SavingsReport result={result} onReset={handleReset} />
        )}
      </main>

      <footer style={styles.footer}>
        <p>Powered by Claude AI · Estimates based on submitted statement data</p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  header: {
    padding: '32px 24px 24px',
    textAlign: 'center',
  },
  headerInner: {
    maxWidth: 700,
    margin: '0 auto',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 8,
  },
  logoIcon: {
    fontSize: 32,
  },
  logoText: {
    fontSize: 28,
    fontWeight: 800,
    color: '#fff',
    letterSpacing: '-0.5px',
  },
  tagline: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 16,
    fontWeight: 400,
  },
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: '0 16px 48px',
  },
  errorCard: {
    background: '#fff',
    borderRadius: 16,
    padding: '48px 40px',
    textAlign: 'center',
    maxWidth: 460,
    width: '100%',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: '#1a202c',
    marginBottom: 8,
  },
  errorMsg: {
    color: '#718096',
    fontSize: 15,
    lineHeight: 1.6,
    marginBottom: 24,
  },
  retryBtn: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '12px 32px',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  },
  footer: {
    textAlign: 'center',
    padding: '16px 24px',
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
};

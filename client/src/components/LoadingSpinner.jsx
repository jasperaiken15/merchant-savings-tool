import React, { useState, useEffect } from 'react';

const STEPS = [
  'Reading your merchant statement...',
  'Identifying fee structures...',
  'Calculating effective rates...',
  'Comparing against our rates...',
  'Preparing your savings report...',
];

export default function LoadingSpinner() {
  const [stepIndex, setStepIndex] = useState(0);
  const [dots, setDots] = useState('');

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
    }, 2500);
    const dotTimer = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 500);
    return () => {
      clearInterval(stepTimer);
      clearInterval(dotTimer);
    };
  }, []);

  return (
    <div style={styles.card}>
      <div style={styles.spinnerWrap}>
        <div style={styles.spinner} />
      </div>

      <h2 style={styles.title}>Analyzing Your Statement</h2>
      <p style={styles.step}>{STEPS[stepIndex]}{dots}</p>

      <div style={styles.progressTrack}>
        <div
          style={{
            ...styles.progressBar,
            width: `${((stepIndex + 1) / STEPS.length) * 100}%`,
          }}
        />
      </div>

      <div style={styles.stepsGrid}>
        {STEPS.map((step, i) => (
          <div key={i} style={styles.stepRow}>
            <span style={{ ...styles.stepDot, ...(i <= stepIndex ? styles.stepDotDone : {}) }}>
              {i < stepIndex ? '✓' : i === stepIndex ? '◉' : '○'}
            </span>
            <span style={{ ...styles.stepLabel, ...(i <= stepIndex ? styles.stepLabelActive : {}) }}>
              {step.replace('...', '')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const spin = `
@keyframes spin {
  to { transform: rotate(360deg); }
}
`;

// Inject keyframe into head once
if (typeof document !== 'undefined' && !document.getElementById('spin-kf')) {
  const style = document.createElement('style');
  style.id = 'spin-kf';
  style.textContent = spin;
  document.head.appendChild(style);
}

const styles = {
  card: {
    background: '#fff',
    borderRadius: 20,
    padding: '48px 40px',
    maxWidth: 480,
    width: '100%',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
    textAlign: 'center',
  },
  spinnerWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: 24,
  },
  spinner: {
    width: 56,
    height: 56,
    border: '5px solid #e2e8f0',
    borderTopColor: '#667eea',
    borderRadius: '50%',
    animation: 'spin 0.9s linear infinite',
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: '#1a202c',
    marginBottom: 8,
  },
  step: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: 500,
    marginBottom: 20,
    minHeight: 20,
  },
  progressTrack: {
    height: 6,
    background: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 24,
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, #667eea, #764ba2)',
    borderRadius: 3,
    transition: 'width 0.6s ease',
  },
  stepsGrid: {
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  stepRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  stepDot: {
    fontSize: 14,
    color: '#cbd5e0',
    width: 20,
    textAlign: 'center',
    flexShrink: 0,
  },
  stepDotDone: {
    color: '#48bb78',
  },
  stepLabel: {
    fontSize: 13,
    color: '#a0aec0',
  },
  stepLabelActive: {
    color: '#4a5568',
    fontWeight: 500,
  },
};

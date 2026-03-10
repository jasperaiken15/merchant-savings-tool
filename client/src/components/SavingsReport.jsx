import React, { useState } from 'react';

const fmt = (n) =>
  n == null ? 'N/A' : '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtPct = (n) =>
  n == null ? 'N/A' : (Number(n) * 100).toFixed(2) + '%';

const fmtNum = (n) =>
  n == null ? 'N/A' : Number(n).toLocaleString('en-US');

export default function SavingsReport({ result, onReset }) {
  const { extracted, savings } = result;
  const [showBreakdown, setShowBreakdown] = useState(false);

  const hasSavings = savings && savings.monthlySavings > 0;
  const isNegativeSavings = savings && savings.monthlySavings <= 0;

  return (
    <div style={styles.wrapper}>
      {/* ── Savings Hero Card ── */}
      {savings && (
        <div style={{ ...styles.heroCard, ...(hasSavings ? styles.heroCardGreen : styles.heroCardAmber) }}>
          {hasSavings ? (
            <>
              <p style={styles.heroLabel}>Estimated Annual Savings</p>
              <p style={styles.heroAmount}>{fmt(savings.annualSavings)}</p>
              <p style={styles.heroSub}>
                That's <strong>{fmt(savings.monthlySavings)}/month</strong> — a{' '}
                <strong>{savings.savingsPercent}% reduction</strong> in processing fees
              </p>
            </>
          ) : (
            <>
              <p style={styles.heroLabel}>Your Rates Look Competitive</p>
              <p style={{ ...styles.heroAmount, fontSize: 32 }}>Already Optimized</p>
              <p style={styles.heroSub}>
                Your current effective rate ({fmtPct(extracted.effectiveRate)}) is already near our pricing.
                Contact us to explore volume discounts.
              </p>
            </>
          )}
        </div>
      )}

      {/* ── Side-by-Side Comparison ── */}
      {savings && (
        <div style={styles.comparisonGrid}>
          <div style={styles.compCard}>
            <p style={styles.compLabel}>Current Processor</p>
            <p style={styles.compProcessor}>{extracted.processor || 'Your Processor'}</p>
            <div style={styles.compRow}>
              <span>Monthly Fees</span>
              <span style={styles.compValueBad}>{fmt(savings.currentFees)}</span>
            </div>
            <div style={styles.compRow}>
              <span>Effective Rate</span>
              <span style={styles.compValueBad}>{fmtPct(extracted.effectiveRate)}</span>
            </div>
          </div>

          <div style={styles.vsCircle}>VS</div>

          <div style={{ ...styles.compCard, ...styles.compCardGood }}>
            <p style={styles.compLabel}>With Us</p>
            <p style={{ ...styles.compProcessor, color: '#276749' }}>Your New Processor</p>
            <div style={styles.compRow}>
              <span>Est. Monthly Fees</span>
              <span style={styles.compValueGood}>{fmt(savings.ourFees)}</span>
            </div>
            <div style={styles.compRow}>
              <span>Effective Rate</span>
              <span style={styles.compValueGood}>{fmtPct(savings.ourEffectiveRate)}</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Statement Summary ── */}
      <div style={styles.sectionCard}>
        <h2 style={styles.sectionTitle}>Statement Summary</h2>
        <div style={styles.statsGrid}>
          <Stat label="Statement Month" value={extracted.statementMonth || 'N/A'} />
          <Stat label="Total Volume Processed" value={fmt(extracted.totalVolume)} highlight />
          <Stat label="Total Transactions" value={fmtNum(extracted.totalTransactions)} />
          <Stat label="Average Ticket" value={fmt(extracted.averageTicket)} />
          <Stat label="Total Fees Paid" value={fmt(extracted.totalFeesPaid)} highlight />
          <Stat label="Effective Rate" value={fmtPct(extracted.effectiveRate)} highlight />
        </div>
      </div>

      {/* ── Fee Breakdown Toggle ── */}
      {extracted.feeBreakdown && (
        <div style={styles.sectionCard}>
          <button
            style={styles.toggleBtn}
            onClick={() => setShowBreakdown((v) => !v)}
          >
            <span>{showBreakdown ? '▼' : '▶'} Current Fee Breakdown</span>
          </button>

          {showBreakdown && (
            <div style={styles.breakdownTable}>
              {Object.entries(extracted.feeBreakdown).map(([key, val]) => {
                if (val == null) return null;
                return (
                  <div key={key} style={styles.breakdownRow}>
                    <span style={styles.breakdownKey}>{formatKey(key)}</span>
                    <span style={styles.breakdownVal}>{fmt(val)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Our Rates ── */}
      {savings && (
        <div style={styles.sectionCard}>
          <h2 style={styles.sectionTitle}>Our Pricing</h2>
          <div style={styles.ratesGrid}>
            {Object.entries(savings.ourRateDetails).map(([k, v]) => (
              <div key={k} style={styles.rateRow}>
                <span style={styles.rateKey}>{formatKey(k)}</span>
                <span style={styles.rateVal}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Confidence / Notes ── */}
      {(extracted.confidence || extracted.notes) && (
        <div style={{ ...styles.sectionCard, ...styles.notesCard }}>
          {extracted.confidence && (
            <span style={{ ...styles.confidenceBadge, ...confidenceColor(extracted.confidence) }}>
              {extracted.confidence.toUpperCase()} CONFIDENCE
            </span>
          )}
          {extracted.notes && <p style={styles.notesText}>{extracted.notes}</p>}
        </div>
      )}

      {/* ── CTA ── */}
      <div style={styles.ctaCard}>
        <h2 style={styles.ctaTitle}>
          {hasSavings ? `Ready to save ${fmt(savings.annualSavings)} per year?` : 'Interested in our services?'}
        </h2>
        <p style={styles.ctaSub}>
          Contact us for a free, no-obligation consultation and a custom quote.
        </p>
        <div style={styles.ctaButtons}>
          <button style={styles.ctaPrimary}>Get a Custom Quote</button>
          <button style={styles.ctaSecondary} onClick={onReset}>
            Analyze Another Statement
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <div style={{ ...styles.stat, ...(highlight ? styles.statHighlight : {}) }}>
      <p style={styles.statLabel}>{label}</p>
      <p style={styles.statValue}>{value}</p>
    </div>
  );
}

function formatKey(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function confidenceColor(level) {
  const map = {
    high: { background: '#c6f6d5', color: '#22543d' },
    medium: { background: '#fefcbf', color: '#744210' },
    low: { background: '#fed7d7', color: '#742a2a' },
  };
  return map[level] || {};
}

const styles = {
  wrapper: {
    width: '100%',
    maxWidth: 720,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    paddingTop: 8,
  },
  heroCard: {
    borderRadius: 20,
    padding: '36px 40px',
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
  },
  heroCardGreen: {
    background: 'linear-gradient(135deg, #38a169 0%, #276749 100%)',
  },
  heroCardAmber: {
    background: 'linear-gradient(135deg, #d69e2e 0%, #b7791f 100%)',
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: 500,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  heroAmount: {
    color: '#fff',
    fontSize: 52,
    fontWeight: 800,
    lineHeight: 1.1,
    marginBottom: 12,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 16,
    lineHeight: 1.5,
  },
  comparisonGrid: {
    display: 'flex',
    gap: 0,
    alignItems: 'stretch',
    background: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
    position: 'relative',
  },
  compCard: {
    flex: 1,
    padding: '24px 24px',
    background: '#fff',
  },
  compCardGood: {
    background: '#f0fff4',
  },
  compLabel: {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#a0aec0',
    marginBottom: 4,
  },
  compProcessor: {
    fontSize: 16,
    fontWeight: 700,
    color: '#2d3748',
    marginBottom: 16,
  },
  compRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 14,
    color: '#4a5568',
    marginBottom: 8,
  },
  compValueBad: {
    fontWeight: 700,
    color: '#e53e3e',
  },
  compValueGood: {
    fontWeight: 700,
    color: '#38a169',
  },
  vsCircle: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    width: 40,
    height: 40,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 11,
    fontWeight: 800,
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    zIndex: 1,
  },
  sectionCard: {
    background: '#fff',
    borderRadius: 16,
    padding: '24px 28px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#2d3748',
    marginBottom: 16,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: 12,
  },
  stat: {
    background: '#f7fafc',
    borderRadius: 10,
    padding: '12px 14px',
  },
  statHighlight: {
    background: '#ebf8ff',
    border: '1px solid #bee3f8',
  },
  statLabel: {
    fontSize: 11,
    color: '#718096',
    fontWeight: 500,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 700,
    color: '#2d3748',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    fontSize: 16,
    fontWeight: 700,
    color: '#2d3748',
    cursor: 'pointer',
    padding: 0,
    width: '100%',
    textAlign: 'left',
  },
  breakdownTable: {
    marginTop: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  breakdownRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    color: '#4a5568',
    paddingBottom: 8,
    borderBottom: '1px solid #edf2f7',
  },
  breakdownKey: {
    color: '#718096',
  },
  breakdownVal: {
    fontWeight: 600,
  },
  ratesGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  rateRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    paddingBottom: 8,
    borderBottom: '1px solid #edf2f7',
  },
  rateKey: {
    color: '#718096',
  },
  rateVal: {
    fontWeight: 600,
    color: '#38a169',
  },
  notesCard: {
    background: '#fffff0',
    border: '1px solid #fef9c3',
  },
  confidenceBadge: {
    display: 'inline-block',
    borderRadius: 20,
    padding: '3px 10px',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  notesText: {
    fontSize: 13,
    color: '#744210',
    lineHeight: 1.6,
  },
  ctaCard: {
    background: 'linear-gradient(135deg, #2d3748 0%, #1a202c 100%)',
    borderRadius: 20,
    padding: '36px 40px',
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  },
  ctaTitle: {
    fontSize: 22,
    fontWeight: 800,
    color: '#fff',
    marginBottom: 8,
  },
  ctaSub: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 24,
  },
  ctaButtons: {
    display: 'flex',
    gap: 12,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  ctaPrimary: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '13px 28px',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  ctaSecondary: {
    background: 'rgba(255,255,255,0.1)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: 10,
    padding: '13px 28px',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
  },
};

import React, { useState, useRef, useCallback } from 'react';

export default function UploadZone({ onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const inputRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  const handleFile = (file) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      alert('Please upload a PDF or image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      alert('File is too large. Maximum size is 20 MB.');
      return;
    }
    setSelectedFile(file);
  };

  const handleInputChange = (e) => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  };

  const handleSubmit = () => {
    if (selectedFile) onUpload(selectedFile);
  };

  const handleClear = () => {
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        {/* Hero text */}
        <div style={styles.heroSection}>
          <div style={styles.savingsBadge}>Average merchant saves $3,200/year</div>
          <h1 style={styles.headline}>Find out how much you're overpaying</h1>
          <p style={styles.subtext}>
            Upload your current processing statement and we'll analyze your fees in seconds — completely free.
          </p>
        </div>

        {/* Upload area */}
        <div
          style={{
            ...styles.dropzone,
            ...(dragging ? styles.dropzoneDragging : {}),
            ...(selectedFile ? styles.dropzoneHasFile : {}),
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !selectedFile && inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            style={{ display: 'none' }}
            onChange={handleInputChange}
          />

          {!selectedFile ? (
            <div style={styles.dropContent}>
              <div style={styles.uploadIcon}>📄</div>
              <p style={styles.dropTitle}>
                {dragging ? 'Drop your statement here' : 'Drag & drop your statement'}
              </p>
              <p style={styles.dropSubtext}>or click to browse</p>
              <p style={styles.supportedFormats}>PDF, JPG, PNG, WebP · Max 20 MB</p>
            </div>
          ) : (
            <div style={styles.fileSelected}>
              <div style={styles.fileIcon}>✅</div>
              <div style={styles.fileInfo}>
                <p style={styles.fileName}>{selectedFile.name}</p>
                <p style={styles.fileSize}>{(selectedFile.size / 1024).toFixed(0)} KB</p>
              </div>
              <button style={styles.clearBtn} onClick={(e) => { e.stopPropagation(); handleClear(); }}>
                ✕
              </button>
            </div>
          )}
        </div>

        {selectedFile && (
          <button style={styles.analyzeBtn} onClick={handleSubmit}>
            Analyze My Statement →
          </button>
        )}

        {/* Trust badges */}
        <div style={styles.trustRow}>
          <span style={styles.trustBadge}>🔒 Secure upload</span>
          <span style={styles.trustBadge}>🤖 AI-powered analysis</span>
          <span style={styles.trustBadge}>⚡ Results in seconds</span>
        </div>

        {/* Accepted processors */}
        <div style={styles.processorRow}>
          <p style={styles.processorLabel}>Works with statements from:</p>
          <p style={styles.processorList}>
            First Data · Heartland · Square · Stripe · Worldpay · TSYS · Chase Paymentech · Clover · and more
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    width: '100%',
    maxWidth: 640,
    paddingTop: 8,
  },
  card: {
    background: '#fff',
    borderRadius: 20,
    padding: '40px 40px 32px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
  },
  heroSection: {
    textAlign: 'center',
    marginBottom: 28,
  },
  savingsBadge: {
    display: 'inline-block',
    background: 'linear-gradient(135deg, #d4edda, #c3e6cb)',
    color: '#155724',
    borderRadius: 20,
    padding: '4px 14px',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 12,
  },
  headline: {
    fontSize: 26,
    fontWeight: 800,
    color: '#1a202c',
    lineHeight: 1.25,
    marginBottom: 10,
  },
  subtext: {
    fontSize: 15,
    color: '#718096',
    lineHeight: 1.6,
  },
  dropzone: {
    border: '2px dashed #cbd5e0',
    borderRadius: 14,
    padding: '32px 24px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    background: '#f7fafc',
    marginBottom: 16,
  },
  dropzoneDragging: {
    border: '2px dashed #667eea',
    background: '#ebf4ff',
  },
  dropzoneHasFile: {
    border: '2px solid #48bb78',
    background: '#f0fff4',
    cursor: 'default',
  },
  dropContent: {
    textAlign: 'center',
  },
  uploadIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  dropTitle: {
    fontSize: 16,
    fontWeight: 600,
    color: '#2d3748',
    marginBottom: 4,
  },
  dropSubtext: {
    fontSize: 14,
    color: '#667eea',
    marginBottom: 8,
  },
  supportedFormats: {
    fontSize: 12,
    color: '#a0aec0',
  },
  fileSelected: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  fileIcon: {
    fontSize: 28,
    flexShrink: 0,
  },
  fileInfo: {
    flex: 1,
    minWidth: 0,
  },
  fileName: {
    fontSize: 14,
    fontWeight: 600,
    color: '#2d3748',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  fileSize: {
    fontSize: 12,
    color: '#718096',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    color: '#a0aec0',
    cursor: 'pointer',
    fontSize: 16,
    padding: 4,
    flexShrink: 0,
  },
  analyzeBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    padding: '15px 24px',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    marginBottom: 20,
    transition: 'opacity 0.2s',
  },
  trustRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: 16,
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  trustBadge: {
    fontSize: 12,
    color: '#718096',
    fontWeight: 500,
  },
  processorRow: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: 16,
    textAlign: 'center',
  },
  processorLabel: {
    fontSize: 12,
    color: '#a0aec0',
    marginBottom: 4,
  },
  processorList: {
    fontSize: 12,
    color: '#718096',
    lineHeight: 1.6,
  },
};

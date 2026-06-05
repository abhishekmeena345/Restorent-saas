import { useEffect, useRef, useState } from 'react';
import { QrReader } from 'react-qr-scanner';

const QRScanner = ({ onScan, onClose }) => {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [animateIn, setAnimateIn] = useState(false);
  const [torch, setTorch] = useState(false);
  
  useEffect(() => {
    // Trigger entrance animation
    requestAnimationFrame(() => setAnimateIn(true));
    
    // Simulate camera init loading
    const timer = setTimeout(() => setLoading(false), 1500);
    
    // Handle escape key
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const handleScan = (data) => {
    if (data && data.text) {
      // Success haptic feedback effect
      setAnimateIn(false);
      setTimeout(() => onScan(data.text), 300);
    }
  };

  const handleError = (err) => {
    console.error('QR Scan Error:', err);
    setLoading(false);
    setError('Camera access denied. Please allow permissions and try again.');
  };

  return (
    <div 
      style={{
        ...styles.overlay,
        opacity: animateIn ? 1 : 0,
        transition: 'opacity 0.4s ease',
      }}
      onClick={onClose}
    >
      <style>{`
        @keyframes scanLine {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        @keyframes cornerPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 0.5; }
          100% { transform: scale(1.3); opacity: 0; }
        }
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .scanner-modal {
          animation: fadeInScale 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        
        .scan-laser {
          position: absolute;
          left: 10%;
          width: 80%;
          height: 2px;
          background: linear-gradient(90deg, transparent, #10b981, transparent);
          box-shadow: 0 0 8px #10b981, 0 0 20px rgba(16, 185, 129, 0.4);
          animation: scanLine 2.5s ease-in-out infinite;
          z-index: 10;
          border-radius: 2px;
        }
        
        .corner-bracket {
          animation: cornerPulse 2s ease-in-out infinite;
        }
        
        .loading-ring {
          animation: spin 1s linear infinite;
        }
        
        /* Mobile Full Screen */
        @media (max-width: 640px) {
          .scanner-modal {
            max-width: 100% !important;
            width: 100% !important;
            height: 100vh !important;
            border-radius: 0 !important;
            margin: 0 !important;
            display: flex !important;
            flex-direction: column !important;
          }
          .scanner-body {
            flex: 1 !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
          }
          .video-container {
            max-height: 60vh !important;
          }
          .scanner-header {
            padding: 16px 20px !important;
          }
          .scanner-title {
            font-size: 18px !important;
          }
        }
        
        /* Tablet */
        @media (min-width: 641px) and (max-width: 1024px) {
          .scanner-modal {
            max-width: 500px !important;
          }
        }
        
        /* Desktop */
        @media (min-width: 1025px) {
          .scanner-modal {
            max-width: 480px !important;
          }
          .video-container {
            max-height: 400px !important;
          }
        }
        
        /* Dark Mode */
        @media (prefers-color-scheme: dark) {
          .scanner-modal {
            background: #0f172a !important;
            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1) !important;
          }
          .scanner-header {
            border-color: #1e293b !important;
          }
          .scanner-title {
            color: #f8fafc !important;
          }
          .close-btn:hover {
            background: #1e293b !important;
            color: #f8fafc !important;
          }
          .scan-hint {
            color: #94a3b8 !important;
          }
          .error-box {
            background: #450a0a !important;
            border-color: #7f1d1d !important;
          }
          .error-text {
            color: #fca5a5 !important;
          }
          .manual-btn {
            background: #1e293b !important;
            border-color: #334155 !important;
            color: #e2e8f0 !important;
          }
          .manual-btn:hover {
            background: #334155 !important;
          }
        }
      `}</style>

      {/* Backdrop with blur */}
      <div style={styles.backdrop} />

      {/* Modal */}
      <div 
        className="scanner-modal"
        style={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="scanner-header" style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.headerIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/>
              </svg>
            </div>
            <h3 className="scanner-title" style={styles.title}>Scan Table QR</h3>
          </div>
          
          <div style={styles.headerRight}>
            {/* Torch toggle (placeholder functionality) */}
            <button 
              style={{
                ...styles.iconBtn,
                color: torch ? '#f59e0b' : '#64748b',
              }}
              onClick={() => setTorch(!torch)}
              title="Toggle Flash"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
            </button>
            
            <button 
              className="close-btn"
              style={styles.closeBtn} 
              onClick={onClose}
              title="Close"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="scanner-body" style={styles.body}>
          
          {/* Loading State */}
          {loading && !error && (
            <div style={styles.loadingContainer}>
              <div style={styles.loadingRing}>
                <svg className="loading-ring" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20"/>
                </svg>
              </div>
              <p style={styles.loadingText}>Initializing camera...</p>
              <p style={styles.loadingSub}>Please allow camera access when prompted</p>
            </div>
          )}

          {/* Camera + Scanner Frame */}
          <div className="video-container" style={{
            ...styles.videoContainer,
            display: loading && !error ? 'none' : 'block',
          }}>
            <div style={styles.cameraWrapper}>
              <QrReader
                delay={300}
                onError={handleError}
                onScan={handleScan}
                style={{ width: '100%' }}
                constraints={{
                  video: { 
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                  }
                }}
              />
              
              {/* Scanner Overlay Frame */}
              <div style={styles.scannerOverlay}>
                {/* Dark edges */}
                <div style={styles.darkOverlay} />
                
                {/* Clear center area */}
                <div style={styles.clearArea}>
                  {/* Corner Brackets */}
                  <div className="corner-bracket" style={{...styles.corner, ...styles.cornerTL}}>
                    <div style={{...styles.cornerH, ...styles.cornerHLeft}} />
                    <div style={{...styles.cornerV, ...styles.cornerVTop}} />
                  </div>
                  <div className="corner-bracket" style={{...styles.corner, ...styles.cornerTR}}>
                    <div style={{...styles.cornerH, ...styles.cornerHRight}} />
                    <div style={{...styles.cornerV, ...styles.cornerVTop}} />
                  </div>
                  <div className="corner-bracket" style={{...styles.corner, ...styles.cornerBL}}>
                    <div style={{...styles.cornerH, ...styles.cornerHLeft}} />
                    <div style={{...styles.cornerV, ...styles.cornerVBottom}} />
                  </div>
                  <div className="corner-bracket" style={{...styles.corner, ...styles.cornerBR}}>
                    <div style={{...styles.cornerH, ...styles.cornerHRight}} />
                    <div style={{...styles.cornerV, ...styles.cornerVBottom}} />
                  </div>
                  
                  {/* Laser Scan Line */}
                  <div className="scan-laser" />
                  
                  {/* Center reticle */}
                  <div style={styles.reticle}>
                    <div style={styles.reticleDot} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="error-box" style={styles.errorBox}>
              <div style={styles.errorIcon}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <div>
                <p className="error-text" style={styles.errorText}>{error}</p>
                <button 
                  style={styles.retryBtn}
                  onClick={() => {
                    setError('');
                    setLoading(true);
                    setTimeout(() => setLoading(false), 1000);
                  }}
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* Hint */}
          {!error && (
            <div className="scan-hint" style={styles.hint}>
              <div style={styles.hintIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/>
                  <polyline points="10 17 15 12 10 7"/>
                  <line x1="15" y1="12" x2="3" y2="12"/>
                </svg>
              </div>
              <p style={styles.hintText}>
                Point camera at the QR code on your table
              </p>
            </div>
          )}

          {/* Manual Entry Fallback */}
          <button 
            className="manual-btn"
            style={styles.manualBtn}
            onClick={() => {
              onClose();
              // You can trigger manual input modal here
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
            </svg>
            <span>Enter Code Manually</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ===== Styles =====
const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  backdrop: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.85)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
  },
  modal: {
    position: 'relative',
    width: '100%',
    maxWidth: '420px',
    background: '#ffffff',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255,255,255,0.1)',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: '90vh',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #f1f5f9',
    flexShrink: 0,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  headerIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 700,
    color: '#1e293b',
    letterSpacing: '-0.3px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  iconBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
    color: '#64748b',
  },
  closeBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: 'none',
    background: '#f1f5f9',
    color: '#64748b',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  body: {
    padding: '24px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    gap: '16px',
  },
  loadingRing: {
    color: '#667eea',
  },
  loadingText: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 600,
    color: '#1e293b',
  },
  loadingSub: {
    margin: 0,
    fontSize: '13px',
    color: '#94a3b8',
    textAlign: 'center',
  },
  videoContainer: {
    position: 'relative',
    width: '100%',
    borderRadius: '16px',
    overflow: 'hidden',
    background: '#0f172a',
    aspectRatio: '1 / 1',
    maxHeight: '350px',
  },
  cameraWrapper: {
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  scannerOverlay: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    zIndex: 2,
  },
  darkOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(0,0,0,0.4)',
    clipPath: 'polygon(0% 0%, 0% 100%, 10% 100%, 10% 10%, 90% 10%, 90% 90%, 10% 90%, 10% 100%, 100% 100%, 100% 0%)',
  },
  clearArea: {
    position: 'absolute',
    top: '10%',
    left: '10%',
    width: '80%',
    height: '80%',
    border: '2px solid rgba(255,255,255,0.3)',
    borderRadius: '16px',
    boxShadow: '0 0 0 9999px rgba(0,0,0,0.4)',
  },
  corner: {
    position: 'absolute',
    width: '24px',
    height: '24px',
  },
  cornerTL: { top: '-2px', left: '-2px' },
  cornerTR: { top: '-2px', right: '-2px' },
  cornerBL: { bottom: '-2px', left: '-2px' },
  cornerBR: { bottom: '-2px', right: '-2px' },
  cornerH: {
    position: 'absolute',
    height: '3px',
    width: '20px',
    background: '#10b981',
    borderRadius: '2px',
    boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)',
  },
  cornerHLeft: { left: 0, top: 0 },
  cornerHRight: { right: 0, top: 0 },
  cornerV: {
    position: 'absolute',
    width: '3px',
    height: '20px',
    background: '#10b981',
    borderRadius: '2px',
    boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)',
  },
  cornerVTop: { top: 0, left: 0 },
  cornerVBottom: { bottom: 0, left: 0 },
  reticle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reticleDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#10b981',
    boxShadow: '0 0 10px #10b981',
  },
  errorBox: {
    display: 'flex',
    gap: '12px',
    padding: '16px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '12px',
    alignItems: 'flex-start',
  },
  errorIcon: {
    color: '#ef4444',
    flexShrink: 0,
    marginTop: '2px',
  },
  errorText: {
    margin: '0 0 10px 0',
    fontSize: '14px',
    color: '#dc2626',
    lineHeight: 1.5,
  },
  retryBtn: {
    padding: '8px 16px',
    background: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  hint: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '12px',
    background: '#f0fdf4',
    borderRadius: '10px',
    color: '#166534',
    fontSize: '13px',
    fontWeight: 500,
  },
  hintIcon: {
    color: '#22c55e',
    flexShrink: 0,
  },
  hintText: {
    margin: 0,
  },
  manualBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '12px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    color: '#64748b',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: '4px',
  },
};

export default QRScanner;
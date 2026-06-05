import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const QRScan = () => {
  const [qrCode, setQrCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!qrCode.trim()) {
      setError('Please enter a QR code');
      return;
    }

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      navigate(`/menu/${qrCode}`);
    }, 800);
  };

  const quickTest = (code) => {
    navigate(`/menu/${code}`);
  };

  return (
    <div style={styles.wrapper}>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        .qr-card {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .qr-icon-anim {
          animation: float 3s ease-in-out infinite;
        }
        .error-shake {
          animation: shake 0.5s ease-in-out;
        }
        .btn-pulse:hover {
          animation: pulse 1.5s ease-in-out infinite;
        }
        .loading-spin {
          animation: spin 0.8s linear infinite;
        }
        
        /* Responsive */
        @media (max-width: 480px) {
          .qr-card {
            padding: 32px 24px !important;
            margin: 16px !important;
          }
          .qr-title {
            font-size: 24px !important;
          }
          .qr-subtitle {
            font-size: 14px !important;
          }
          .qr-input {
            font-size: 16px !important;
            padding: 14px 16px !important;
          }
          .qr-btn {
            padding: 14px !important;
            font-size: 15px !important;
          }
        }
        
        @media (min-width: 768px) {
          .qr-card {
            padding: 48px 40px !important;
          }
          .qr-title {
            font-size: 32px !important;
          }
        }
        
        @media (min-width: 1200px) {
          .qr-card {
            max-width: 480px !important;
          }
        }
        
        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          .qr-wrapper {
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%) !important;
          }
          .qr-card {
            background: rgba(30, 41, 59, 0.95) !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.1) !important;
          }
          .qr-title {
            color: #f8fafc !important;
          }
          .qr-subtitle {
            color: #94a3b8 !important;
          }
          .qr-input {
            background: rgba(51, 65, 85, 0.8) !important;
            border-color: #475569 !important;
            color: #f1f5f9 !important;
          }
          .qr-input::placeholder {
            color: #64748b !important;
          }
          .qr-hint {
            color: #64748b !important;
          }
          .test-section {
            background: rgba(30, 41, 59, 0.6) !important;
            border-color: #334155 !important;
          }
          .test-label {
            color: #94a3b8 !important;
          }
          .test-btn {
            background: #1e293b !important;
            border-color: #475569 !important;
            color: #cbd5e1 !important;
          }
          .test-btn:hover {
            background: #334155 !important;
            border-color: #64748b !important;
          }
        }
      `}</style>

      {/* Background decoration */}
      <div style={styles.bgCircle1}></div>
      <div style={styles.bgCircle2}></div>

      <div 
        className="qr-card" 
        style={{
          ...styles.card,
          opacity: animateIn ? 1 : 0,
          transform: animateIn ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)'
        }}
      >
        {/* QR Icon */}
        <div className="qr-icon-anim" style={styles.iconWrapper}>
          <div style={styles.iconRing}></div>
          <svg style={styles.iconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <path d="M7 7h1v1H7zM17 7h1v1h-1zM7 17h1v1H7zM17 17h1v1h-1z" fill="currentColor" stroke="none"/>
          </svg>
        </div>

        {/* Title */}
        <h1 className="qr-title" style={styles.title}>Scan & Order</h1>
        
        {/* Subtitle */}
        <p className="qr-subtitle" style={styles.subtitle}>
          Enter your table QR code to browse the menu
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputWrapper}>
            <svg style={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18M9 21V9" />
            </svg>
            <input
              className="qr-input"
              style={{
                ...styles.input,
                borderColor: error ? '#ef4444' : error ? '#ef4444' : '#e2e8f0'
              }}
              type="text"
              placeholder="Enter QR Code (e.g., 4092ca-T1-1083)"
              value={qrCode}
              onChange={(e) => {
                setQrCode(e.target.value);
                if (error) setError('');
              }}
              disabled={loading}
            />
            {qrCode && (
              <button
                type="button"
                onClick={() => setQrCode('')}
                style={styles.clearBtn}
              >
                ✕
              </button>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-shake" style={styles.errorBox}>
              <svg style={styles.errorIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span style={styles.errorText}>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            className="qr-btn btn-pulse"
            style={{
              ...styles.button,
              opacity: loading ? 0.8 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className="loading-spin" style={styles.spinner} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeDasharray="60" strokeDashoffset="20" />
                </svg>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>Browse Menu</span>
                <svg style={styles.btnArrow} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Hint */}
        <div className="qr-hint" style={styles.hint}>
          <svg style={styles.hintIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span>Find the QR code sticker on your table</span>
        </div>

        {/* Divider */}
        <div style={styles.divider}>
          <span style={styles.dividerLine}></span>
          <span style={styles.dividerText}>or</span>
          <span style={styles.dividerLine}></span>
        </div>

        {/* Quick Test Section */}
        <div className="test-section" style={styles.testSection}>
          <p className="test-label" style={styles.testLabel}>Quick Test (Development)</p>
          <div style={styles.testButtons}>
            <button
              className="test-btn"
              style={styles.testBtn}
              onClick={() => quickTest('test-table-1')}
              onMouseEnter={(e) => {
                e.target.style.background = '#e2e8f0';
                e.target.style.borderColor = '#cbd5e1';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#f8fafc';
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <span style={styles.testBtnIcon}>🍽️</span>
              <span>Table 1</span>
            </button>
            <button
              className="test-btn"
              style={styles.testBtn}
              onClick={() => quickTest('test-table-2')}
              onMouseEnter={(e) => {
                e.target.style.background = '#e2e8f0';
                e.target.style.borderColor = '#cbd5e1';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#f8fafc';
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <span style={styles.testBtnIcon}>🍕</span>
              <span>Table 2</span>
            </button>
            <button
              className="test-btn"
              style={styles.testBtn}
              onClick={() => quickTest('test-table-3')}
              onMouseEnter={(e) => {
                e.target.style.background = '#e2e8f0';
                e.target.style.borderColor = '#cbd5e1';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#f8fafc';
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <span style={styles.testBtnIcon}>🍔</span>
              <span>Table 3</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== Styles Object =====
const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
    backgroundSize: '200% 200%',
    animation: 'gradientShift 15s ease infinite',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  bgCircle1: {
    position: 'absolute',
    width: '400px',
    height: '400px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.1)',
    top: '-150px',
    left: '-150px',
    animation: 'float 20s ease-in-out infinite',
  },
  bgCircle2: {
    position: 'absolute',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.08)',
    bottom: '-100px',
    right: '-100px',
    animation: 'float 20s ease-in-out infinite reverse',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    borderRadius: '24px',
    padding: '40px 32px',
    width: '100%',
    maxWidth: '420px',
    textAlign: 'center',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255,255,255,0.2)',
    position: 'relative',
    zIndex: 1,
  },
  iconWrapper: {
    position: 'relative',
    width: '90px',
    height: '90px',
    margin: '0 auto 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconRing: {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    border: '3px solid #667eea',
    opacity: 0.3,
    animation: 'pulse 2s ease-in-out infinite',
  },
  iconSvg: {
    width: '44px',
    height: '44px',
    color: '#667eea',
    position: 'relative',
    zIndex: 1,
  },
  title: {
    fontSize: '28px',
    fontWeight: 800,
    color: '#1e293b',
    margin: '0 0 8px 0',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    fontSize: '15px',
    color: '#64748b',
    margin: '0 0 28px 0',
    lineHeight: 1.5,
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  inputWrapper: {
    position: 'relative',
    width: '100%',
  },
  inputIcon: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '20px',
    height: '20px',
    color: '#94a3b8',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    padding: '14px 16px 14px 44px',
    fontSize: '15px',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    background: '#f8fafc',
    color: '#1e293b',
    outline: 'none',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box',
  },
  clearBtn: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    fontSize: '16px',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 14px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    textAlign: 'left',
  },
  errorIcon: {
    width: '18px',
    height: '18px',
    color: '#ef4444',
    flexShrink: 0,
  },
  errorText: {
    color: '#ef4444',
    fontSize: '13px',
    fontWeight: 500,
  },
  button: {
    width: '100%',
    padding: '14px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
    marginTop: '4px',
  },
  spinner: {
    width: '20px',
    height: '20px',
  },
  btnArrow: {
    width: '18px',
    height: '18px',
    transition: 'transform 0.3s ease',
  },
  hint: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    marginTop: '20px',
    padding: '12px',
    background: '#f0f9ff',
    borderRadius: '10px',
    color: '#0369a1',
    fontSize: '13px',
    fontWeight: 500,
  },
  hintIcon: {
    width: '18px',
    height: '18px',
    flexShrink: 0,
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '24px 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: 'linear-gradient(to right, transparent, #e2e8f0, transparent)',
  },
  dividerText: {
    color: '#94a3b8',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  testSection: {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    padding: '16px',
  },
  testLabel: {
    color: '#64748b',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    margin: '0 0 12px 0',
  },
  testButtons: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  testBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    border: '1px solid #e2e8f0',
    background: '#f8fafc',
    color: '#475569',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  testBtnIcon: {
    fontSize: '16px',
  },
};

export default QRScan;
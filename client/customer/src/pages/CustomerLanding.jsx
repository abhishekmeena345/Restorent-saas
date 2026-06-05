import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import QRScanner from '../components/QRScanner';

const CustomerLanding = () => {
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API = axios.create({
    baseURL: 'https://restorent-saas.onrender.com/api',
    headers: {
      'Content-Type': 'application/json'
    }
  });

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!qrCode.trim()) return;
    await processQRCode(qrCode.trim());
  };

  const handleScan = async (scannedData) => {
    setShowScanner(false);
    await processQRCode(scannedData);
  };

  const processQRCode = async (code) => {
    try {
      setLoading(true);
      setError('');
      
      const res = await API.get(`/public/menu/${code}`);
      
      if (res.data.success) {
        navigate(`/menu/${res.data.table._id}`, {
          state: { 
            tableId: res.data.table._id,
            tableNumber: res.data.table.tableNumber,
            qrCode: code
          }
        });
      }
    } catch (err) {
      setError('Invalid QR code or table not found. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickTest = () => {
    setQrCode('4092ca-T1-108');
  };

  return (
    <div className="cl-container">
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        .cl-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          position: relative;
          overflow: hidden;
        }
        
        /* Background decoration */
        .cl-container::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle at 30% 20%, rgba(249, 115, 22, 0.08) 0%, transparent 50%),
                      radial-gradient(circle at 70% 80%, rgba(251, 191, 36, 0.05) 0%, transparent 50%);
          pointer-events: none;
        }
        
        .cl-content {
          background: rgba(30, 41, 59, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 28px;
          padding: 48px;
          width: 100%;
          max-width: 440px;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5);
          position: relative;
          z-index: 1;
          animation: contentSlide 0.6s ease;
        }
        
        @keyframes contentSlide {
          from { opacity: 0; transform: translateY(30px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        
        /* Logo */
        .cl-logo {
          text-align: center;
          margin-bottom: 32px;
        }
        .cl-logo-icon {
          font-size: 72px;
          margin-bottom: 16px;
          display: block;
          animation: phoneFloat 3s ease-in-out infinite;
        }
        @keyframes phoneFloat {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(5deg); }
        }
        .cl-logo h1 {
          font-size: 28px;
          font-weight: 800;
          color: white;
          margin: 0 0 8px 0;
          letter-spacing: -0.5px;
        }
        .cl-logo .brand {
          background: linear-gradient(135deg, #f97316 0%, #fbbf24 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .cl-subtitle {
          font-size: 15px;
          color: #94a3b8;
          font-weight: 500;
          line-height: 1.5;
        }
        
        /* Form */
        .cl-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }
        .cl-input-group {
          position: relative;
        }
        .cl-input {
          width: 100%;
          padding: 16px 16px 16px 52px;
          background: rgba(15, 23, 42, 0.6);
          border: 2px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          color: white;
          font-size: 15px;
          font-weight: 500;
          transition: all 0.3s;
          min-height: 56px;
        }
        .cl-input::placeholder {
          color: #64748b;
          font-weight: 400;
        }
        .cl-input:focus {
          outline: none;
          border-color: #f97316;
          background: rgba(15, 23, 42, 0.8);
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .cl-input:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .cl-input-icon {
          position: absolute;
          left: 18px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 20px;
          color: #64748b;
          pointer-events: none;
          transition: color 0.3s;
        }
        .cl-input-group:focus-within .cl-input-icon {
          color: #f97316;
        }
        
        /* Buttons */
        .cl-btn {
          width: 100%;
          padding: 16px;
          border: none;
          border-radius: 16px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 56px;
          letter-spacing: 0.3px;
        }
        .cl-btn:hover:not(:disabled) {
          transform: translateY(-2px);
        }
        .cl-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .cl-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }
        
        .cl-btn-primary {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(249, 115, 22, 0.3);
        }
        .cl-btn-primary:hover:not(:disabled) {
          box-shadow: 0 8px 25px rgba(249, 115, 22, 0.4);
        }
        
        .cl-btn-secondary {
          background: rgba(255, 255, 255, 0.05);
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.1);
        }
        .cl-btn-secondary:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
        }
        
        /* Divider */
        .cl-divider {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 24px 0;
          color: #475569;
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .cl-divider::before,
        .cl-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
        }
        
        /* Error */
        .cl-error {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.1) 100%);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          padding: 14px 16px;
          border-radius: 12px;
          margin-bottom: 16px;
          font-size: 14px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
          animation: shake 0.5s ease;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-5px); }
          40%, 80% { transform: translateX(5px); }
        }
        .cl-error-icon {
          font-size: 18px;
          flex-shrink: 0;
        }
        
        /* Tip */
        .cl-tip {
          text-align: center;
          margin-top: 24px;
          padding-top: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }
        .cl-tip p {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        
        /* Dev Test */
        .cl-dev {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          text-align: center;
        }
        .cl-dev p {
          font-size: 11px;
          color: #475569;
          margin-bottom: 10px;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 600;
        }
        .cl-dev-btn {
          padding: 10px 20px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px dashed rgba(255, 255, 255, 0.1);
          color: #64748b;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s;
        }
        .cl-dev-btn:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #94a3b8;
          border-color: rgba(255, 255, 255, 0.15);
        }
        
        /* Loading Spinner */
        .cl-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        /* Responsive */
        @media (max-width: 480px) {
          .cl-container {
            padding: 16px;
            align-items: flex-end;
          }
          .cl-content {
            padding: 32px 24px;
            border-radius: 24px 24px 0 0;
            max-width: 100%;
            animation: slideUpMobile 0.4s ease;
          }
          @keyframes slideUpMobile {
            from { transform: translateY(100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          .cl-logo-icon {
            font-size: 56px;
          }
          .cl-logo h1 {
            font-size: 24px;
          }
        }
        
        @media (max-height: 700px) {
          .cl-container {
            align-items: flex-start;
            padding-top: 40px;
          }
        }
      `}</style>

      <div className="cl-content">
        {/* Logo */}
        <div className="cl-logo">
          <span className="cl-logo-icon">📱</span>
          <h1><span className="brand">DineSync</span> Scan & Order</h1>
          <p className="cl-subtitle">Enter your table QR code to browse the menu and place orders</p>
        </div>

        {/* Error */}
        {error && (
          <div className="cl-error">
            <span className="cl-error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleManualSubmit} className="cl-form">
          <div className="cl-input-group">
            <span className="cl-input-icon">🔑</span>
            <input
              type="text"
              className="cl-input"
              value={qrCode}
              onChange={(e) => setQrCode(e.target.value)}
              placeholder="Enter QR Code (e.g., 4092ca-T1-108)"
              disabled={loading}
              autoFocus
            />
          </div>
          <button 
            type="submit" 
            className="cl-btn cl-btn-primary"
            disabled={loading || !qrCode.trim()}
          >
            {loading ? (
              <>
                <div className="cl-spinner"></div>
                Loading...
              </>
            ) : (
              <>
                <span>🍽️</span>
                Browse Menu
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="cl-divider">
          <span>or</span>
        </div>

        {/* Scan Button */}
        <button 
          className="cl-btn cl-btn-secondary"
          onClick={() => setShowScanner(true)}
          disabled={loading}
        >
          <span>📷</span>
          Scan QR Code
        </button>

        {/* Tip */}
        <div className="cl-tip">
          <p>
            <span>💡</span>
            Find the QR code sticker on your table
          </p>
        </div>

        {/* Dev Test */}
        <div className="cl-dev">
          <p>Development</p>
          <button onClick={handleQuickTest} className="cl-dev-btn">
            🧪 Test Table 1
          </button>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScanner 
          onScan={handleScan} 
          onClose={() => setShowScanner(false)} 
        />
      )}
    </div>
  );
};

export default CustomerLanding;
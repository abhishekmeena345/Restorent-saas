import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRScanner from '../components/QRScanner';
//import API from '../api';
import '../styles/CustomerLanding.css';

const CustomerLanding = () => {
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
   // ⬅️ NEW: Direct axios instance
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
      
      // QR code se table find karo
      const res = await API.get(`/public/menu/${code}`);
      
      if (res.data.success) {
        // Table ID mil gaya, menu page par navigate karo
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
    // Development ke liye test table
    setQrCode('4092ca-T1-108');
  };

  return (
    <div className="customer-landing">
      <div className="landing-content">
        {/* Logo / Icon */}
        <div className="landing-icon">📱</div>
        
        <h1>Scan & Order</h1>
        <p className="subtitle">Enter your table QR code to browse the menu</p>

        {/* Manual Input */}
        <form onSubmit={handleManualSubmit} className="qr-form">
          <input
            type="text"
            value={qrCode}
            onChange={(e) => setQrCode(e.target.value)}
            placeholder="Enter QR Code (e.g., 4092ca-T1-108)"
            disabled={loading}
          />
          <button 
            type="submit" 
            className="browse-btn"
            disabled={loading || !qrCode.trim()}
          >
            {loading ? '⏳ Loading...' : 'Browse Menu'}
          </button>
        </form>

        {/* OR Divider */}
        <div className="or-divider">
          <span>OR</span>
        </div>

        {/* Scan QR Button */}
        <button 
          className="scan-btn"
          onClick={() => setShowScanner(true)}
          disabled={loading}
        >
          📷 Scan QR Code
        </button>

        {/* Error Message */}
        {error && <div className="error-msg">{error}</div>}

        {/* Tip */}
        <p className="tip">💡 Tip: Find the QR code sticker on your table</p>

        {/* Quick Test (Development Only) */}
        <div className="dev-test">
          <p>Quick Test (Development)</p>
          <button onClick={handleQuickTest} className="test-btn">
            Test Table 1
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
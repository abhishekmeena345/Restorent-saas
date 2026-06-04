import { useEffect, useRef, useState } from 'react';
import { QrReader } from 'react-qr-scanner';
import '../styles/QRScanner.css';

const QRScanner = ({ onScan, onClose }) => {
  const [error, setError] = useState('');

  const handleScan = (data) => {
    if (data && data.text) {
      onScan(data.text);
    }
  };

  const handleError = (err) => {
    console.error('QR Scan Error:', err);
    setError('Camera access denied or error occurred. Please allow camera permissions.');
  };

  return (
    <div className="qr-scanner-overlay">
      <div className="qr-scanner-modal">
        <div className="scanner-header">
          <h3>📷 Scan Table QR Code</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        
        <div className="scanner-box">
          <QrReader
            delay={300}
            onError={handleError}
            onScan={handleScan}
            style={{ width: '100%' }}
            constraints={{
              video: { facingMode: 'environment' }
            }}
          />
          <div className="scanner-frame">
            <div className="corner top-left"></div>
            <div className="corner top-right"></div>
            <div className="corner bottom-left"></div>
            <div className="corner bottom-right"></div>
          </div>
        </div>
        
        {error && <p className="scan-error">{error}</p>}
        
        <p className="scan-hint">
          Point your camera at the QR code on your table
        </p>
      </div>
    </div>
  );
};

export default QRScanner;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const QRScan = () => {
  const [qrCode, setQrCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!qrCode.trim()) {
      setError('Please enter QR code');
      return;
    }

    // QR code format: restaurantId-tableNumber-timestamp
    // Example: 4092ca-T1-1083
    
    // For now, we'll extract table ID from QR code
    // In real app, you'd scan QR code with camera
    // But for testing, we'll manually enter
    
    // Navigate to menu with QR code as table identifier
    navigate(`/menu/${qrCode}`);
  };

  // Quick test buttons (for development)
  const quickTest = (code) => {
    navigate(`/menu/${code}`);
  };

  return (
    <div className="c-qr-page">
      <div className="c-success-icon">📱</div>
      <h1 className="c-qr-title">Scan & Order</h1>
      <p className="c-qr-subtitle">
        Enter your table QR code to browse the menu
      </p>

      <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '300px' }}>
        <input
          className="c-qr-input"
          type="text"
          placeholder="Enter QR Code (e.g., 4092ca-T1-1083)"
          value={qrCode}
          onChange={(e) => setQrCode(e.target.value)}
        />
        
        {error && (
          <p style={{ color: '#ef4444', fontSize: '14px', marginBottom: '12px', textAlign: 'center' }}>
            {error}
          </p>
        )}
        
        <button type="submit" className="c-qr-btn">
          Browse Menu
        </button>
      </form>

      <p className="c-qr-hint">
        💡 Tip: Find the QR code sticker on your table
      </p>

      {/* Development Quick Test */}
      <div style={{ marginTop: '40px', textAlign: 'center' }}>
        <p style={{ color: '#64748b', fontSize: '12px', marginBottom: '12px' }}>
          Quick Test (Development)
        </p>
        <button
          onClick={() => quickTest('test-table-1')}
          style={{
            padding: '8px 16px',
            border: '1px solid #334155',
            background: '#1e293b',
            color: '#94a3b8',
            borderRadius: '8px',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          Test Table 1
        </button>
      </div>
    </div>
  );
};

export default QRScan;
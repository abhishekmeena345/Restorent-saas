import { useState, useRef } from 'react';
import QRCode from 'qrcode';

const QRCodeGenerator = ({ table, onClose }) => {
  const [qrImage, setQrImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);

  const generateQR = async () => {
    try {
      setLoading(true);
      const qrData = `${window.location.origin}/menu/${table.qrCode}`;
      
      const canvas = canvasRef.current;
      await QRCode.toCanvas(canvas, qrData, {
        width: 320,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });
      
      const imageUrl = canvas.toDataURL('image/png');
      setQrImage(imageUrl);
    } catch (error) {
      console.error('QR Generation Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    if (!qrImage) return;
    const link = document.createElement('a');
    link.download = `DineSync-Table-${table.tableNumber}-QR.png`;
    link.href = qrImage;
    link.click();
  };

  const copyLink = () => {
    const qrData = `${window.location.origin}/menu/${table.qrCode}`;
    navigator.clipboard.writeText(qrData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const printQR = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Table ${table.tableNumber} QR Code</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              display: flex; 
              flex-direction: column;
              align-items: center; 
              justify-content: center; 
              min-height: 100vh;
              font-family: 'Inter', sans-serif;
              background: #f8fafc;
              padding: 40px;
            }
            .print-card {
              background: white;
              padding: 60px;
              border-radius: 24px;
              box-shadow: 0 20px 60px rgba(0,0,0,0.1);
              text-align: center;
              max-width: 400px;
              width: 100%;
            }
            .brand {
              font-size: 32px;
              margin-bottom: 8px;
            }
            .brand-name {
              font-size: 28px;
              font-weight: 800;
              color: #f97316;
              margin-bottom: 4px;
              letter-spacing: -0.5px;
            }
            .brand-tagline {
              font-size: 14px;
              color: #94a3b8;
              margin-bottom: 30px;
              font-weight: 500;
            }
            .divider {
              height: 3px;
              background: linear-gradient(90deg, #f97316, #ea580c);
              border-radius: 3px;
              margin-bottom: 30px;
            }
            .table-label {
              font-size: 14px;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 2px;
              font-weight: 600;
              margin-bottom: 8px;
            }
            .table-number {
              font-size: 56px;
              font-weight: 800;
              color: #0f172a;
              margin-bottom: 8px;
              line-height: 1;
            }
            .table-capacity {
              font-size: 14px;
              color: #94a3b8;
              margin-bottom: 30px;
            }
            .qr-container {
              background: white;
              padding: 20px;
              border-radius: 16px;
              border: 3px solid #f1f5f9;
              display: inline-block;
              margin-bottom: 20px;
            }
            .qr-container img {
              width: 220px;
              height: 220px;
              display: block;
            }
            .scan-text {
              font-size: 16px;
              color: #475569;
              font-weight: 600;
              margin-bottom: 8px;
            }
            .scan-subtext {
              font-size: 13px;
              color: #94a3b8;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px dashed #e2e8f0;
            }
            .footer p {
              font-size: 11px;
              color: #cbd5e1;
            }
            @media print {
              body { background: white; padding: 0; }
              .print-card { box-shadow: none; padding: 40px; }
            }
          </style>
        </head>
        <body>
          <div class="print-card">
            <div class="brand">🍽️</div>
            <div class="brand-name">DineSync</div>
            <div class="brand-tagline">Scan • Order • Enjoy</div>
            <div class="divider"></div>
            <div class="table-label">Table Number</div>
            <div class="table-number">${table.tableNumber}</div>
            <div class="table-capacity">${table.capacity} Seats</div>
            <div class="qr-container">
              <img src="${qrImage}" />
            </div>
            <div class="scan-text">📱 Scan to browse menu & order</div>
            <div class="scan-subtext">No app download required</div>
            <div class="footer">
              <p>Powered by DineSync • ${window.location.origin}</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="qr-overlay" onClick={onClose}>
      <style>{`
        .qr-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
          backdrop-filter: blur(8px);
          animation: fadeIn 0.2s ease;
        }
        
        .qr-modal {
          background: white;
          border-radius: 24px;
          width: 100%;
          max-width: 480px;
          overflow: hidden;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.3);
          animation: slideUp 0.3s ease;
          display: flex;
          flex-direction: column;
          max-height: 90vh;
        }
        
        .qr-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 28px;
          border-bottom: 2px solid #f1f5f9;
          background: linear-gradient(135deg, #fff7ed 0%, white 100%);
        }
        
        .qr-modal-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .qr-close-btn {
          background: #f1f5f9;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          color: #64748b;
        }
        
        .qr-close-btn:hover {
          background: #e2e8f0;
          color: #0f172a;
          transform: rotate(90deg);
        }
        
        .qr-modal-body {
          padding: 32px;
          text-align: center;
          overflow-y: auto;
          flex: 1;
        }
        
        .qr-placeholder {
          padding: 20px;
        }
        
        .qr-placeholder-icon {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          font-size: 48px;
        }
        
        .qr-placeholder h4 {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 8px 0;
        }
        
        .qr-placeholder p {
          color: #64748b;
          margin: 0 0 24px 0;
          font-size: 14px;
        }
        
        .qr-generate-btn {
          padding: 14px 36px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-height: 52px;
          box-shadow: 0 4px 15px rgba(249, 115, 22, 0.3);
        }
        
        .qr-generate-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(249, 115, 22, 0.4);
        }
        
        .qr-generate-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        
        /* QR Result */
        .qr-result {
          animation: fadeInScale 0.5s ease;
        }
        
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        
        .qr-image-wrapper {
          background: linear-gradient(135deg, #f1f5f9 0%, white 100%);
          padding: 24px;
          border-radius: 20px;
          display: inline-block;
          margin-bottom: 20px;
          border: 3px solid #e2e8f0;
          position: relative;
        }
        
        .qr-image {
          width: 260px;
          height: 260px;
          display: block;
          border-radius: 12px;
        }
        
        .qr-table-badge {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          padding: 6px 20px;
          border-radius: 100px;
          font-size: 13px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
          white-space: nowrap;
        }
        
        .qr-url {
          background: #f8fafc;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .qr-url-text {
          flex: 1;
          font-family: 'Courier New', monospace;
          font-size: 12px;
          color: #64748b;
          text-align: left;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .qr-copy-btn {
          background: white;
          border: 2px solid #e2e8f0;
          padding: 8px 14px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          transition: all 0.2s;
          white-space: nowrap;
          min-height: 36px;
        }
        
        .qr-copy-btn:hover {
          border-color: #f97316;
          color: #f97316;
        }
        
        .qr-copy-btn.copied {
          background: #ecfdf5;
          border-color: #10b981;
          color: #059669;
        }
        
        .qr-actions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        
        .qr-action-btn {
          padding: 14px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          border: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          min-height: 80px;
          justify-content: center;
        }
        
        .qr-action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .qr-action-btn .icon {
          font-size: 24px;
        }
        
        .qr-download {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
        }
        
        .qr-print {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
        }
        
        .qr-regenerate {
          background: #f1f5f9;
          color: #475569;
          grid-column: 1 / -1;
          flex-direction: row;
          min-height: 48px;
        }
        
        .qr-regenerate:hover {
          background: #e2e8f0;
        }
        
        /* Footer */
        .qr-modal-footer {
          padding: 16px 28px;
          background: linear-gradient(135deg, #f8fafc 0%, white 100%);
          border-top: 2px solid #f1f5f9;
        }
        
        .qr-tip {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }
        
        .qr-tip-icon {
          font-size: 20px;
          flex-shrink: 0;
        }
        
        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        /* Responsive */
        @media (max-width: 480px) {
          .qr-overlay {
            padding: 0;
            align-items: flex-end;
          }
          
          .qr-modal {
            border-radius: 24px 24px 0 0;
            max-height: 95vh;
            animation: slideUpMobile 0.3s ease;
          }
          
          @keyframes slideUpMobile {
            from { transform: translateY(100%); }
            to { transform: translateY(0); }
          }
          
          .qr-modal-header {
            padding: 20px 24px;
          }
          
          .qr-modal-header h3 {
            font-size: 18px;
          }
          
          .qr-modal-body {
            padding: 24px 20px;
          }
          
          .qr-image {
            width: 200px;
            height: 200px;
          }
          
          .qr-image-wrapper {
            padding: 16px;
          }
          
          .qr-actions-grid {
            grid-template-columns: 1fr;
          }
          
          .qr-action-btn {
            flex-direction: row;
            min-height: 52px;
            justify-content: center;
          }
          
          .qr-action-btn .icon {
            font-size: 20px;
          }
          
          .qr-url {
            flex-direction: column;
            gap: 8px;
          }
          
          .qr-url-text {
            text-align: center;
            width: 100%;
          }
          
          .qr-copy-btn {
            width: 100%;
          }
        }
      `}</style>

      <div className="qr-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="qr-modal-header">
          <h3>
            <span>🖨️</span>
            QR Code — Table {table.tableNumber}
          </h3>
          <button className="qr-close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="qr-modal-body">
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          
          {!qrImage ? (
            <div className="qr-placeholder">
              <div className="qr-placeholder-icon">📱</div>
              <h4>Generate QR Code</h4>
              <p>Create a scannable QR code for customers to browse the menu and place orders directly from Table {table.tableNumber}</p>
              <button 
                className="qr-generate-btn" 
                onClick={generateQR}
                disabled={loading}
              >
                <span>{loading ? '⏳' : '⚡'}</span>
                {loading ? 'Generating...' : 'Generate QR Code'}
              </button>
            </div>
          ) : (
            <div className="qr-result">
              <div className="qr-image-wrapper">
                <span className="qr-table-badge">🪑 Table {table.tableNumber}</span>
                <img src={qrImage} alt="QR Code" className="qr-image" />
              </div>

              <div className="qr-url">
                <span className="qr-url-text">
                  {window.location.origin}/menu/{table.qrCode}
                </span>
                <button 
                  className={`qr-copy-btn ${copied ? 'copied' : ''}`}
                  onClick={copyLink}
                >
                  {copied ? '✅ Copied!' : '📋 Copy'}
                </button>
              </div>
              
              <div className="qr-actions-grid">
                <button className="qr-action-btn qr-download" onClick={downloadQR}>
                  <span className="icon">💾</span>
                  <span>Download PNG</span>
                </button>
                <button className="qr-action-btn qr-print" onClick={printQR}>
                  <span className="icon">🖨️</span>
                  <span>Print Sticker</span>
                </button>
                <button className="qr-action-btn qr-regenerate" onClick={generateQR}>
                  <span className="icon">🔄</span>
                  <span>Regenerate QR</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="qr-modal-footer">
          <div className="qr-tip">
            <span className="qr-tip-icon">💡</span>
            <span>Print and stick this QR on Table {table.tableNumber} for customers to scan</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeGenerator;
import { useState, useRef } from 'react';
import QRCode from 'qrcode';
import '../styles/QRCodeGenerator.css';

const QRCodeGenerator = ({ table, onClose }) => {
  const [qrImage, setQrImage] = useState('');
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef(null);

  const generateQR = async () => {
    try {
      setLoading(true);
      const qrData = `${window.location.origin}/menu/${table.qrCode}`;
      
      const canvas = canvasRef.current;
      await QRCode.toCanvas(canvas, qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#1a1a2e',
          light: '#ffffff'
        }
      });
      
      // Convert to image for download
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
    link.download = `Table-${table.tableNumber}-QR.png`;
    link.href = qrImage;
    link.click();
  };

  const printQR = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Table ${table.tableNumber} QR Code</title>
          <style>
            body { 
              display: flex; 
              flex-direction: column;
              align-items: center; 
              justify-content: center; 
              min-height: 100vh;
              font-family: Arial, sans-serif;
            }
            .qr-container {
              text-align: center;
              padding: 40px;
              border: 2px dashed #ccc;
              border-radius: 20px;
            }
            h1 { color: #333; margin-bottom: 10px; }
            p { color: #666; margin-bottom: 30px; }
            img { max-width: 300px; }
            .restaurant-name { 
              font-size: 24px; 
              font-weight: bold; 
              color: #f97316;
              margin-bottom: 10px;
            }
          </style>
        </head>
        <body>
          <div class="qr-container">
            <div class="restaurant-name">🍽️ DineSync</div>
            <h1>Table ${table.tableNumber}</h1>
            <p>Scan to browse menu & order</p>
            <img src="${qrImage}" />
            <p style="margin-top: 20px; font-size: 12px; color: #999;">
              ${table.qrCode}
            </p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="qr-generator-overlay">
      <div className="qr-generator-modal">
        <div className="qr-header">
          <h3>🖨️ QR Code - Table {table.tableNumber}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="qr-content">
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          
          {!qrImage ? (
            <div className="qr-placeholder">
              <div className="qr-icon">📱</div>
              <p>Generate QR code for this table</p>
              <button 
                className="generate-btn" 
                onClick={generateQR}
                disabled={loading}
              >
                {loading ? '⏳ Generating...' : 'Generate QR Code'}
              </button>
            </div>
          ) : (
            <div className="qr-result">
              <img src={qrImage} alt="QR Code" className="qr-image" />
              <p className="qr-code-text">{table.qrCode}</p>
              
              <div className="qr-actions">
                <button className="download-btn" onClick={downloadQR}>
                  💾 Download PNG
                </button>
                <button className="print-btn" onClick={printQR}>
                  🖨️ Print Sticker
                </button>
                <button className="regenerate-btn" onClick={generateQR}>
                  🔄 Regenerate
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="qr-footer">
          <p>💡 Tip: Print and stick this QR on Table {table.tableNumber}</p>
        </div>
      </div>
    </div>
  );
};

export default QRCodeGenerator;
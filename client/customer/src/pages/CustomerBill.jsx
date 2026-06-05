import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const CustomerBill = () => {
  const { orderId } = useParams();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    if (orderId) fetchBill();
  }, [orderId]);

  const fetchBill = async () => {
    try {
      setLoading(true);
      const API = axios.create({ baseURL: 'https://restorent-saas.onrender.com/api' });
      const res = await API.get(`/public/bills/order/${orderId}`);
      setBill(res.data.bill);
      setError('');
    } catch (err) {
      setError('Bill not found or not yet generated');
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppLink = () => {
    if (!bill) return '#';
    
    const message = `
🍽️ *DineSync - Bill Receipt*

Bill #: ${bill.billNumber}
Table: ${bill.tableNumber}

📋 Items:
${bill.items.map(item => `• ${item.name} x${item.quantity} = ₹${item.amount}`).join('\n')}

💰 Summary:
Subtotal: ₹${bill.subtotal}
GST (${bill.gstRate}%): ₹${bill.gstAmount}
${bill.discountAmount > 0 ? `Discount: -₹${bill.discountAmount}\n` : ''}
*Total: ₹${bill.totalAmount}*

💳 Paid: ₹${bill.amountPaid}
Status: ✅ PAID

Thank you! 🙏
    `.trim();

    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  };

  const shareOnWhatsApp = () => {
    window.open(getWhatsAppLink(), '_blank');
  };

  const getPaymentConfig = (status) => {
    switch (status) {
      case 'paid': return { color: '#10b981', bg: '#ecfdf5', icon: '✅', label: 'PAID', text: 'Payment completed' };
      case 'partial': return { color: '#8b5cf6', bg: '#f5f3ff', icon: '💳', label: 'PARTIALLY PAID', text: 'Payment in progress' };
      default: return { color: '#f59e0b', bg: '#fffbeb', icon: '⏳', label: 'PAYMENT PENDING', text: 'Please complete payment' };
    }
  };

  if (loading) {
    return (
      <div className="cb-container">
        <style>{`
          .cb-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          .cb-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 20px;
            text-align: center;
          }
          .cb-loading .spinner {
            width: 48px;
            height: 48px;
            border: 4px solid #e2e8f0;
            border-top-color: #f97316;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          .cb-loading p {
            color: #64748b;
            font-size: 16px;
            font-weight: 500;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
        <div className="cb-loading">
          <div className="spinner"></div>
          <p>Loading your bill...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cb-container">
        <style>{`
          .cb-error {
            background: white;
            border-radius: 24px;
            padding: 48px;
            text-align: center;
            max-width: 400px;
            width: 100%;
            box-shadow: 0 10px 40px rgba(0,0,0,0.08);
            border: 1px solid #e2e8f0;
          }
          .cb-error-icon {
            font-size: 64px;
            margin-bottom: 20px;
            display: block;
          }
          .cb-error h2 {
            font-size: 22px;
            font-weight: 800;
            color: #0f172a;
            margin: 0 0 8px 0;
          }
          .cb-error .error-msg {
            color: #ef4444;
            font-size: 15px;
            font-weight: 600;
            margin-bottom: 8px;
          }
          .cb-error .sub-text {
            color: #94a3b8;
            font-size: 14px;
            margin-bottom: 24px;
          }
          .cb-refresh-btn {
            padding: 14px 32px;
            background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s;
            display: inline-flex;
            align-items: center;
            gap: 8px;
          }
          .cb-refresh-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(249, 115, 22, 0.3);
          }
        `}</style>
        <div className="cb-error">
          <span className="cb-error-icon">🍽️</span>
          <h2>DineSync</h2>
          <p className="error-msg">{error}</p>
          <p className="sub-text">Your bill will appear here once the order is served.</p>
          <button className="cb-refresh-btn" onClick={fetchBill}>
            <span>🔄</span> Refresh
          </button>
        </div>
      </div>
    );
  }

  if (!bill) return null;

  const config = getPaymentConfig(bill.paymentStatus);

  return (
    <div className="cb-container">
      <style>{`
        .cb-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        /* Bill Card */
        .cb-card {
          background: white;
          border-radius: 24px;
          width: 100%;
          max-width: 480px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.08);
          overflow: hidden;
          margin-top: 20px;
          animation: cardSlide 0.5s ease;
        }
        @keyframes cardSlide {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        /* Header */
        .cb-header {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          padding: 32px 24px;
          text-align: center;
          color: white;
          position: relative;
        }
        .cb-brand {
          font-size: 40px;
          margin-bottom: 12px;
          display: block;
        }
        .cb-header h1 {
          font-size: 22px;
          font-weight: 800;
          margin: 0 0 4px 0;
          letter-spacing: -0.5px;
        }
        .cb-bill-num {
          font-size: 14px;
          color: #94a3b8;
          font-weight: 500;
          margin-bottom: 4px;
        }
        .cb-table-info {
          font-size: 15px;
          color: #fbbf24;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        
        /* Status Bar */
        .cb-status-bar {
          padding: 14px 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 1px;
        }
        .cb-status-icon {
          font-size: 20px;
        }
        
        /* Items Section */
        .cb-items {
          padding: 24px;
        }
        .cb-section-title {
          font-size: 14px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cb-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 12px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .cb-item:last-child {
          border-bottom: none;
        }
        .cb-item-left {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }
        .cb-item-name {
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
        }
        .cb-item-qty {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }
        .cb-item-price {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          white-space: nowrap;
        }
        
        /* Divider */
        .cb-divider {
          height: 1px;
          background: repeating-linear-gradient(90deg, #e2e8f0 0, #e2e8f0 6px, transparent 6px, transparent 12px);
          margin: 0 24px;
        }
        
        /* Summary */
        .cb-summary {
          padding: 20px 24px;
        }
        .cb-summary-line {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          font-size: 15px;
          color: #475569;
        }
        .cb-summary-line.discount {
          color: #ef4444;
          font-weight: 600;
        }
        .cb-summary-line.total {
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
          padding: 16px 0;
          border-top: 2px solid #0f172a;
          border-bottom: 2px solid #0f172a;
          margin: 8px 0;
        }
        .cb-summary-line.paid {
          color: #10b981;
          font-weight: 700;
        }
        .cb-summary-line.remaining {
          color: #ef4444;
          font-weight: 800;
          font-size: 16px;
        }
        
        /* Payment Info */
        .cb-payment-info {
          background: #f8fafc;
          margin: 0 24px 20px;
          padding: 16px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }
        
        /* Actions */
        .cb-actions {
          padding: 0 24px 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cb-btn {
          padding: 16px;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border: none;
          min-height: 52px;
        }
        .cb-btn-whatsapp {
          background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(37, 211, 102, 0.3);
        }
        .cb-btn-whatsapp:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(37, 211, 102, 0.4);
        }
        .cb-btn-print {
          background: #f1f5f9;
          color: #475569;
          border: 2px solid #e2e8f0;
        }
        .cb-btn-print:hover {
          background: #e2e8f0;
          border-color: #cbd5e1;
        }
        
        /* Footer */
        .cb-footer {
          padding: 24px;
          text-align: center;
          background: linear-gradient(135deg, #f8fafc 0%, white 100%);
          border-top: 1px solid #f1f5f9;
        }
        .cb-thanks {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
        }
        .cb-powered {
          font-size: 12px;
          color: #94a3b8;
          font-weight: 500;
        }
        
        /* Receipt Modal */
        .receipt-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 1000;
          backdrop-filter: blur(8px);
        }
        .receipt-modal {
          background: white;
          border-radius: 20px;
          padding: 32px;
          max-width: 400px;
          width: 100%;
          text-align: center;
          animation: receiptPop 0.3s ease;
        }
        @keyframes receiptPop {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .receipt-qr {
          width: 200px;
          height: 200px;
          margin: 0 auto 20px;
          background: #f1f5f9;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 80px;
        }
        .receipt-close {
          margin-top: 20px;
          padding: 12px 24px;
          background: #f1f5f9;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 600;
          color: #475569;
        }
        
        /* Responsive */
        @media (max-width: 480px) {
          .cb-container {
            padding: 0;
          }
          .cb-card {
            border-radius: 0;
            max-width: 100%;
            margin-top: 0;
            min-height: 100vh;
          }
          .cb-header {
            padding: 24px 20px;
          }
          .cb-items, .cb-summary, .cb-actions, .cb-footer {
            padding-left: 20px;
            padding-right: 20px;
          }
          .cb-divider {
            margin: 0 20px;
          }
          .cb-payment-info {
            margin: 0 20px 16px;
          }
        }
        
        @media print {
          .cb-container {
            background: white;
          }
          .cb-card {
            box-shadow: none;
            max-width: 100%;
          }
          .cb-actions {
            display: none;
          }
        }
      `}</style>

      <div className="cb-card">
        {/* Header */}
        <div className="cb-header">
          <span className="cb-brand">🍽️</span>
          <h1>Your Bill</h1>
          <p className="cb-bill-num">Bill #{bill.billNumber}</p>
          <p className="cb-table-info">
            <span>🪑</span> Table {bill.tableNumber}
          </p>
        </div>

        {/* Status */}
        <div 
          className="cb-status-bar"
          style={{ background: config.bg, color: config.color }}
        >
          <span className="cb-status-icon">{config.icon}</span>
          <span>{config.label}</span>
        </div>

        {/* Items */}
        <div className="cb-items">
          <div className="cb-section-title">
            <span>🍽️</span> Order Items
          </div>
          {bill.items.map((item, idx) => (
            <div key={idx} className="cb-item">
              <div className="cb-item-left">
                <span className="cb-item-name">{item.name}</span>
                <span className="cb-item-qty">Qty: {item.quantity}</span>
              </div>
              <span className="cb-item-price">₹{item.amount}</span>
            </div>
          ))}
        </div>

        <div className="cb-divider"></div>

        {/* Summary */}
        <div className="cb-summary">
          <div className="cb-summary-line">
            <span>Subtotal</span>
            <span>₹{bill.subtotal}</span>
          </div>
          <div className="cb-summary-line">
            <span>GST ({bill.gstRate}%)</span>
            <span>₹{bill.gstAmount}</span>
          </div>
          {bill.discountAmount > 0 && (
            <div className="cb-summary-line discount">
              <span>Discount</span>
              <span>-₹{bill.discountAmount}</span>
            </div>
          )}
          <div className="cb-summary-line total">
            <span>Total Amount</span>
            <span>₹{bill.totalAmount}</span>
          </div>
        </div>

        {/* Payment Info */}
        {bill.amountPaid > 0 && (
          <div className="cb-payment-info">
            <div className="cb-summary-line paid">
              <span>Amount Paid</span>
              <span>₹{bill.amountPaid}</span>
            </div>
            {bill.amountRemaining > 0 && (
              <div className="cb-summary-line remaining">
                <span>Amount Remaining</span>
                <span>₹{bill.amountRemaining}</span>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="cb-actions">
          <button className="cb-btn cb-btn-whatsapp" onClick={shareOnWhatsApp}>
            <span>📱</span> Share on WhatsApp
          </button>
          <button className="cb-btn cb-btn-print" onClick={() => window.print()}>
            <span>🖨️</span> Print Receipt
          </button>
        </div>

        {/* Footer */}
        <div className="cb-footer">
          <p className="cb-thanks">Thank you for dining with us! 🙏</p>
          <p className="cb-powered">Powered by DineSync</p>
        </div>
      </div>
    </div>
  );
};

export default CustomerBill;
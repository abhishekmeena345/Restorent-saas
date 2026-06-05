import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import '../styles/CustomerBill.css';

const CustomerBill = () => {
  const { orderId } = useParams();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  // ⬇️ NEW: Generate WhatsApp Link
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

    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/?text=${encodedMessage}`;
  };

  // ⬇️ NEW: Share via WhatsApp
  const shareOnWhatsApp = () => {
    const link = getWhatsAppLink();
    window.open(link, '_blank');
  };

  if (loading) {
    return (
      <div className="customer-bill-container">
        <div className="loading-bill">
          <div className="spinner"></div>
          <p>Loading your bill...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="customer-bill-container">
        <div className="error-bill">
          <h2>🍽️ DineSync</h2>
          <p>{error}</p>
          <p className="sub-text">Your bill will appear here once the order is served.</p>
          <button className="refresh-btn" onClick={fetchBill}>🔄 Refresh</button>
        </div>
      </div>
    );
  }

  if (!bill) return null;

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return '#27ae60';
      case 'partial': return '#9b59b6';
      default: return '#f39c12';
    }
  };

  return (
    <div className="customer-bill-container">
      <div className="customer-bill-card">
        {/* Header */}
        <div className="bill-header-customer">
          <h1>🧾 Your Bill</h1>
          <p className="bill-number">#{bill.billNumber}</p>
          <p className="table-info">🪑 Table {bill.tableNumber}</p>
        </div>

        {/* Status Bar */}
        <div 
          className="payment-status-bar"
          style={{ backgroundColor: getPaymentStatusColor(bill.paymentStatus) }}
        >
          <span className="status-icon">
            {bill.paymentStatus === 'paid' ? '✅' : bill.paymentStatus === 'partial' ? '💳' : '⏳'}
          </span>
          <span className="status-text">
            {bill.paymentStatus === 'paid' ? 'PAID' : bill.paymentStatus === 'partial' ? 'PARTIALLY PAID' : 'PAYMENT PENDING'}
          </span>
        </div>

        {/* Items */}
        <div className="bill-items-customer">
          <h3>🍽️ Order Items</h3>
          {bill.items.map((item, idx) => (
            <div key={idx} className="bill-item-row">
              <div className="item-info">
                <span className="item-name">{item.name}</span>
                <span className="item-qty">x{item.quantity}</span>
              </div>
              <span className="item-price">₹{item.amount}</span>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="bill-divider"></div>

        {/* Summary */}
        <div className="bill-summary-customer">
          <div className="summary-line-customer">
            <span>Subtotal</span>
            <span>₹{bill.subtotal}</span>
          </div>
          <div className="summary-line-customer">
            <span>GST ({bill.gstRate}%)</span>
            <span>₹{bill.gstAmount}</span>
          </div>
          {bill.discountAmount > 0 && (
            <div className="summary-line-customer discount">
              <span>Discount</span>
              <span>-₹{bill.discountAmount}</span>
            </div>
          )}
          <div className="summary-line-customer total">
            <span>Total Amount</span>
            <span>₹{bill.totalAmount}</span>
          </div>
        </div>

        {/* Payment Info */}
        {bill.amountPaid > 0 && (
          <div className="payment-info-customer">
            <div className="summary-line-customer paid">
              <span>Amount Paid</span>
              <span>₹{bill.amountPaid}</span>
            </div>
            <div className="summary-line-customer remaining">
              <span>Amount Remaining</span>
              <span>₹{bill.amountRemaining}</span>
            </div>
          </div>
        )}

        {/* ⬇️ NEW: WhatsApp Share Button */}
        <div className="whatsapp-share">
          <button className="whatsapp-btn" onClick={shareOnWhatsApp}>
            📱 Share on WhatsApp
          </button>
        </div>

        {/* Footer */}
        <div className="bill-footer-customer">
          <p className="thank-you">Thank you for dining with us! 🙏</p>
          <p className="powered">Powered by DineSync</p>
        </div>
      </div>
    </div>
  );
};

export default CustomerBill;
import { useState, useEffect } from 'react';
import { 
  getBills, 
  getBill, 
  processPayment, 
  splitBill, 
  addDiscount,
  getReceipt,
  cancelBill
} from '../api/billApi';
import '../styles/Billing.css';

const Billing = () => {
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('active');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  const [paymentData, setPaymentData] = useState({
    paymentMethod: 'cash',
    amount: '',
    transactionId: '',
    receiptEmail: '',
    receiptPhone: ''
  });

  const [splitData, setSplitData] = useState({
    splitType: 'equal',
    numberOfPeople: 2,
    splits: []
  });

  const [discountData, setDiscountData] = useState({
    discountAmount: '',
    discountReason: ''
  });

  useEffect(() => {
    fetchBills();
  }, [filter]);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const res = await getBills(params);
      setBills(res.data.bills || []);
    } catch (error) {
      console.error('Error fetching bills:', error);
      alert('Failed to fetch bills');
    } finally {
      setLoading(false);
    }
  };

  const handleViewBill = async (billId) => {
    try {
      const res = await getBill(billId);
      setSelectedBill(res.data.bill);
    } catch (error) {
      alert('Failed to load bill details');
    }
  };

  // ⬇️ UPI QR Code Helper
  const generateUPILink = (amount, billNumber) => {
    // ⚠️ YAHAN APNI REAL UPI ID DAALO
    const upiId = 'yourrestaurant@upi'; // <-- CHANGE THIS
    const name = 'DineSync Restaurant';
    return `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR&tn=${encodeURIComponent('Bill ' + billNumber)}`;
  };

  // ⬇️ WhatsApp Receipt Helper
  const sendWhatsAppReceipt = (bill, phone) => {
    // ⬇️ FIX: Status khud calculate karo
    const isFullyPaid = (bill.amountPaid || 0) >= (bill.totalAmount || 0);
    const statusText = isFullyPaid ? '✅ PAID' : '⏳ PARTIAL';
    const methodText = (bill.paymentMethod || paymentData.paymentMethod || 'CASH').toUpperCase();
  
    const message = `
  🍽️ *DineSync - Bill Receipt*
  
  Bill #: ${bill.billNumber}
  Table: ${bill.tableNumber}
  
  📋 Items:
  ${bill.items?.map(item => `• ${item.name} x${item.quantity} = ₹${item.amount}`).join('\n') || 'No items'}
  
  💰 Summary:
  Subtotal: ₹${bill.subtotal || 0}
  GST (${bill.gstRate || 0}%): ₹${bill.gstAmount || 0}
  ${bill.discountAmount > 0 ? `Discount: -₹${bill.discountAmount}\n` : ''}
  *Total: ₹${bill.totalAmount || 0}*
  
  💳 Paid: ₹${bill.amountPaid || 0}
  Method: ${methodText}
  Status: ${statusText}
  
  Thank you! 🙏
    `.trim();
  
    const encodedMessage = encodeURIComponent(message);
    const cleanPhone = phone.replace(/\D/g, '');
    const whatsappLink = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
    window.open(whatsappLink, '_blank');
  };
  const handlePayment = async (e) => {
    e.preventDefault();
    if (!selectedBill) return;
  
    try {
      const res = await processPayment(selectedBill._id, {
        ...paymentData,
        amount: parseFloat(paymentData.amount)
      });
      
      // ⬇️ FIX: Backend se jo updated bill aaya hai, wohi use karo
      const updatedBill = res.data.bill;
      
      // ⬇️ State update karo updated bill se
      setSelectedBill(updatedBill);
      
      // ⬇️ Ab WhatsApp bhejo updated bill ke saath
      if (paymentData.receiptPhone) {
        sendWhatsAppReceipt(updatedBill, paymentData.receiptPhone);
      }
      
      alert(res.data.message);
      setShowPaymentModal(false);
      setPaymentData({
        paymentMethod: 'cash',
        amount: '',
        transactionId: '',
        receiptEmail: '',
        receiptPhone: ''
      });
      
      fetchBills();
    } catch (error) {
      alert(error.response?.data?.message || 'Payment failed');
    }
  };
  const handleSplit = async (e) => {
    e.preventDefault();
    if (!selectedBill) return;

    try {
      const payload = {
        splitType: splitData.splitType,
        splitDetails: splitData.splitType === 'equal' 
          ? { numberOfPeople: parseInt(splitData.numberOfPeople) }
          : { splits: splitData.splits }
      };

      const res = await splitBill(selectedBill._id, payload);
      alert('Bill split successfully!');
      setShowSplitModal(false);
      handleViewBill(selectedBill._id);
    } catch (error) {
      alert(error.response?.data?.message || 'Split failed');
    }
  };

  const handleDiscount = async (e) => {
    e.preventDefault();
    if (!selectedBill) return;

    try {
      const res = await addDiscount(selectedBill._id, {
        discountAmount: parseFloat(discountData.discountAmount),
        discountReason: discountData.discountReason
      });
      
      alert('Discount applied!');
      setShowDiscountModal(false);
      setDiscountData({ discountAmount: '', discountReason: '' });
      handleViewBill(selectedBill._id);
      fetchBills();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to apply discount');
    }
  };

  const handleViewReceipt = async (billId) => {
    try {
      const res = await getReceipt(billId);
      setReceiptData(res.data.receipt);
      setShowReceiptModal(true);
    } catch (error) {
      alert('Failed to load receipt');
    }
  };

  const handleCancelBill = async (billId) => {
    if (!window.confirm('Are you sure you want to cancel this bill?')) return;
    
    try {
      await cancelBill(billId, { reason: 'Cancelled by staff' });
      alert('Bill cancelled');
      fetchBills();
      setSelectedBill(null);
    } catch (error) {
      alert('Failed to cancel bill');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: 'badge-active',
      settled: 'badge-settled',
      cancelled: 'badge-cancelled'
    };
    return <span className={`status-badge ${styles[status] || ''}`}>{status.toUpperCase()}</span>;
  };

  const getPaymentBadge = (status) => {
    const styles = {
      pending: 'badge-pending',
      partial: 'badge-partial',
      paid: 'badge-paid'
    };
    return <span className={`payment-badge ${styles[status] || ''}`}>{status.toUpperCase()}</span>;
  };

  return (
    <div className="billing-container">
      <h1>💰 Billing & Payments</h1>

      <div className="filter-bar">
        <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>
          Active Bills
        </button>
        <button className={filter === 'settled' ? 'active' : ''} onClick={() => setFilter('settled')}>
          Settled
        </button>
        <button className={filter === 'cancelled' ? 'active' : ''} onClick={() => setFilter('cancelled')}>
          Cancelled
        </button>
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
          All Bills
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading bills...</div>
      ) : (
        <div className="bills-layout">
          <div className="bills-list">
            <h2>Bills ({bills.length})</h2>
            {bills.length === 0 ? (
              <p className="no-bills">No bills found</p>
            ) : (
              bills.map(bill => (
                <div 
                  key={bill._id} 
                  className={`bill-card ${selectedBill?._id === bill._id ? 'selected' : ''}`}
                  onClick={() => handleViewBill(bill._id)}
                >
                  <div className="bill-header">
                    <span className="bill-number">{bill.billNumber}</span>
                    {getStatusBadge(bill.status)}
                  </div>
                  <div className="bill-info">
                    <p>🪑 Table: {bill.tableNumber}</p>
                    <p>💵 Total: ₹{bill.totalAmount}</p>
                    <p>💳 Paid: ₹{bill.amountPaid} | ⏳ Due: ₹{bill.amountRemaining}</p>
                  </div>
                  <div className="bill-footer">
                    {getPaymentBadge(bill.paymentStatus)}
                    <span className="bill-date">{new Date(bill.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  {/* ⬇️ Quick WhatsApp Button */}
                  <button 
                    className="whatsapp-test-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      const message = `🍽️ *DineSync Bill*
Bill #: ${bill.billNumber}
Table: ${bill.tableNumber}
Total: ₹${bill.totalAmount}
Due: ₹${bill.amountRemaining}

Tap to view full bill!`.trim();
                      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
                    }}
                  >
                    📱 Quick WhatsApp
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="bill-detail">
            {selectedBill ? (
              <>
                <div className="detail-header">
                  <h2>Bill #{selectedBill.billNumber}</h2>
                  <div className="header-actions">
                    {selectedBill.status === 'active' && (
                      <>
                        <button className="btn-pay" onClick={() => setShowPaymentModal(true)} disabled={selectedBill.amountRemaining <= 0}>
                          💳 Pay
                        </button>
                        <button className="btn-split" onClick={() => setShowSplitModal(true)} disabled={selectedBill.amountRemaining <= 0}>
                          ✂️ Split
                        </button>
                        <button className="btn-discount" onClick={() => setShowDiscountModal(true)}>
                          🏷️ Discount
                        </button>
                        <button className="btn-cancel" onClick={() => handleCancelBill(selectedBill._id)}>
                          ❌ Cancel
                        </button>
                      </>
                    )}
                    <button className="btn-receipt" onClick={() => handleViewReceipt(selectedBill._id)}>
                      🧾 Receipt
                    </button>
                  </div>
                </div>

                <div className="detail-info">
                  <p><strong>Table:</strong> {selectedBill.tableNumber}</p>
                  <p><strong>Status:</strong> {getStatusBadge(selectedBill.status)}</p>
                  <p><strong>Payment:</strong> {getPaymentBadge(selectedBill.paymentStatus)}</p>
                  <p><strong>Method:</strong> {(selectedBill.paymentMethod || 'NONE').toUpperCase()}</p>
                </div>

                <div className="items-section">
                  <h3>🍽️ Order Items</h3>
                  {selectedBill.items && selectedBill.items.length > 0 ? (
                    <table className="items-table">
                      <thead>
                        <tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr>
                      </thead>
                      <tbody>
                        {selectedBill.items.map((item, idx) => (
                          <tr key={idx}>
                            <td>{item.name}</td>
                            <td>{item.quantity}</td>
                            <td>₹{item.price}</td>
                            <td>₹{item.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="no-data">No items found</p>
                  )}
                </div>

                <div className="amount-summary">
                  <div className="summary-row"><span>Subtotal:</span><span>₹{selectedBill.subtotal || 0}</span></div>
                  <div className="summary-row"><span>GST ({selectedBill.gstRate || 0}%):</span><span>₹{selectedBill.gstAmount || 0}</span></div>
                  {selectedBill.discountAmount > 0 && (
                    <div className="summary-row discount"><span>Discount ({selectedBill.discountReason}):</span><span>-₹{selectedBill.discountAmount}</span></div>
                  )}
                  <div className="summary-row total"><span>Total Amount:</span><span>₹{selectedBill.totalAmount || 0}</span></div>
                  <div className="summary-row paid"><span>Amount Paid:</span><span>₹{selectedBill.amountPaid || 0}</span></div>
                  <div className="summary-row remaining"><span>Amount Remaining:</span><span>₹{selectedBill.amountRemaining || 0}</span></div>
                </div>

                {selectedBill.isSplit && selectedBill.splitDetails && selectedBill.splitDetails.length > 0 && (
                  <div className="split-section">
                    <h3>✂️ Split Details ({selectedBill.splitType})</h3>
                    <table className="split-table">
                      <thead><tr><th>Customer</th><th>Amount</th><th>Status</th><th>Method</th></tr></thead>
                      <tbody>
                        {selectedBill.splitDetails.map((split, idx) => (
                          <tr key={idx}>
                            <td>{split.customerName}</td>
                            <td>₹{split.amount}</td>
                            <td><span className={split.paymentStatus === 'paid' ? 'paid' : 'pending'}>{split.paymentStatus.toUpperCase()}</span></td>
                            <td>{(split.paymentMethod || 'CASH').toUpperCase()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {selectedBill.payments && selectedBill.payments.length > 0 && (
                  <div className="payments-section">
                    <h3>💳 Payment History</h3>
                    <table className="payments-table">
                      <thead><tr><th>Method</th><th>Amount</th><th>Transaction ID</th><th>Date</th></tr></thead>
                      <tbody>
                        {selectedBill.payments.map((payment, idx) => (
                          <tr key={idx}>
                            <td>{(payment.method || 'CASH').toUpperCase()}</td>
                            <td>₹{payment.amount}</td>
                            <td>{payment.transactionId || '-'}</td>
                            <td>{new Date(payment.paidAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <div className="no-selection"><p>Select a bill to view details</p></div>
            )}
          </div>
        </div>
      )}

      {/* ⬇️ PAYMENT MODAL WITH UPI QR */}
      {showPaymentModal && selectedBill && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal payment-modal" onClick={e => e.stopPropagation()}>
            <h2>💳 Process Payment</h2>
            <p>Bill: #{selectedBill.billNumber} | Table: {selectedBill.tableNumber}</p>
            <p className="due-amount">Amount Due: ₹{selectedBill.amountRemaining}</p>
            
            <form onSubmit={handlePayment}>
              <div className="form-group">
                <label>Payment Method</label>
                <div className="payment-methods">
                  <button 
                    type="button"
                    className={`method-btn ${paymentData.paymentMethod === 'cash' ? 'active' : ''}`}
                    onClick={() => setPaymentData({...paymentData, paymentMethod: 'cash'})}
                  >
                    💵 Cash
                  </button>
                  <button 
                    type="button"
                    className={`method-btn ${paymentData.paymentMethod === 'card' ? 'active' : ''}`}
                    onClick={() => setPaymentData({...paymentData, paymentMethod: 'card'})}
                  >
                    💳 Card
                  </button>
                  <button 
                    type="button"
                    className={`method-btn ${paymentData.paymentMethod === 'upi' ? 'active' : ''}`}
                    onClick={() => setPaymentData({...paymentData, paymentMethod: 'upi'})}
                  >
                    📱 UPI
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Amount Received (₹)</label>
                <input 
                  type="number"
                  min="1"
                  max={selectedBill.amountRemaining}
                  step="0.01"
                  required
                  value={paymentData.amount}
                  onChange={e => setPaymentData({...paymentData, amount: e.target.value})}
                  placeholder={`Max: ₹${selectedBill.amountRemaining}`}
                />
              </div>

              {/* ⬇️ UPI QR CODE */}
              {paymentData.paymentMethod === 'upi' && paymentData.amount > 0 && (
                <div className="upi-qr-section">
                  <label>📲 Scan QR to Pay ₹{paymentData.amount}</label>
                  <div className="qr-container">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(generateUPILink(paymentData.amount, selectedBill.billNumber))}`}
                      alt="UPI QR Code"
                      className="upi-qr-code"
                    />
                    <p className="qr-hint">Customer scan & pay via any UPI app</p>
                  </div>
                  <div className="upi-apps-hint">
                    <span>Works with: GPay | PhonePe | Paytm | Any UPI</span>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>
                  {paymentData.paymentMethod === 'cash' ? 'Note/Comment (Optional)' : 
                   paymentData.paymentMethod === 'upi' ? 'UPI Transaction ID (After Payment)' : 
                   'Transaction ID / Last 4 Digits'}
                </label>
                <input 
                  type="text"
                  value={paymentData.transactionId}
                  onChange={e => setPaymentData({...paymentData, transactionId: e.target.value})}
                  placeholder={
                    paymentData.paymentMethod === 'cash' ? 'e.g., Customer paid exact amount' :
                    paymentData.paymentMethod === 'upi' ? 'Enter UPI ref number after customer pays' :
                    'Enter card transaction ID'
                  }
                />
              </div>

              <div className="form-group">
                <label>Email for Receipt</label>
                <input 
                  type="email"
                  value={paymentData.receiptEmail}
                  onChange={e => setPaymentData({...paymentData, receiptEmail: e.target.value})}
                  placeholder="customer@email.com"
                />
              </div>

              <div className="form-group">
                <label>📱 WhatsApp Number (for Receipt)</label>
                <input 
                  type="tel"
                  value={paymentData.receiptPhone}
                  onChange={e => setPaymentData({...paymentData, receiptPhone: e.target.value})}
                  placeholder="+91XXXXXXXXXX"
                />
                <small>Customer will receive bill on WhatsApp</small>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowPaymentModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  ✅ Confirm Payment Received
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Split Modal */}
      {showSplitModal && selectedBill && (
        <div className="modal-overlay" onClick={() => setShowSplitModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>✂️ Split Bill</h2>
            <p>Total: ₹{selectedBill.totalAmount}</p>
            <form onSubmit={handleSplit}>
              <div className="form-group">
                <label>Split Type</label>
                <select value={splitData.splitType} onChange={e => setSplitData({...splitData, splitType: e.target.value})}>
                  <option value="equal">Equal Split</option>
                  <option value="custom">Custom Amount</option>
                </select>
              </div>
              {splitData.splitType === 'equal' && (
                <div className="form-group">
                  <label>Number of People</label>
                  <input type="number" min="2" max="20" required
                    value={splitData.numberOfPeople} onChange={e => setSplitData({...splitData, numberOfPeople: e.target.value})} />
                  <small>Each pays: ₹{(selectedBill.totalAmount / splitData.numberOfPeople).toFixed(2)}</small>
                </div>
              )}
              {splitData.splitType === 'custom' && (
                <div className="form-group">
                  <label>Custom Splits (JSON format)</label>
                  <textarea rows="4" placeholder={`[{"customerName":"Person 1","amount":100},{"customerName":"Person 2","amount":150}]`}
                    onChange={e => { try { const splits = JSON.parse(e.target.value); setSplitData({...splitData, splits}); } catch (err) {} }} />
                  <small>Total must equal ₹{selectedBill.totalAmount}</small>
                </div>
              )}
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowSplitModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">✅ Split Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discount Modal */}
      {showDiscountModal && selectedBill && (
        <div className="modal-overlay" onClick={() => setShowDiscountModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>🏷️ Apply Discount</h2>
            <p>Current Total: ₹{selectedBill.totalAmount}</p>
            <form onSubmit={handleDiscount}>
              <div className="form-group">
                <label>Discount Amount (₹)</label>
                <input type="number" min="1" max={selectedBill.totalAmount - 1} step="0.01" required
                  value={discountData.discountAmount} onChange={e => setDiscountData({...discountData, discountAmount: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Reason</label>
                <input type="text" required value={discountData.discountReason}
                  onChange={e => setDiscountData({...discountData, discountReason: e.target.value})}
                  placeholder="e.g., Happy Hour, Regular Customer" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowDiscountModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">✅ Apply Discount</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ⬇️ RECEIPT MODAL WITH WHATSAPP */}
      {showReceiptModal && receiptData && (
        <div className="modal-overlay" onClick={() => setShowReceiptModal(false)}>
          <div className="modal receipt-modal" onClick={e => e.stopPropagation()}>
            <div className="receipt">
              <div className="receipt-header">
                <h2>🧾 Receipt</h2>
                <p>Bill #: {receiptData.billNumber}</p>
                <p>Table: {receiptData.tableNumber}</p>
              </div>
              
              <div className="receipt-items">
                {receiptData.items?.map((item, idx) => (
                  <div key={idx} className="receipt-item">
                    <span>{item.name} x{item.quantity}</span>
                    <span>₹{item.amount}</span>
                  </div>
                ))}
              </div>

              <div className="receipt-summary">
                <p>Subtotal: ₹{receiptData.subtotal || 0}</p>
                <p>GST ({receiptData.gstRate || 0}%): ₹{receiptData.gstAmount || 0}</p>
                {receiptData.discountAmount > 0 && <p>Discount: -₹{receiptData.discountAmount}</p>}
                <p className="receipt-total">Total: ₹{receiptData.totalAmount || 0}</p>
                <p>Paid: ₹{receiptData.amountPaid || 0}</p>
              </div>
              
              <div className="receipt-footer">
                <hr />
                <p>Thank you for dining with us! 🙏</p>
                <p>Visit again soon!</p>
                <p className="powered-by">Powered by DineSync</p>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowReceiptModal(false)}>
                Close
              </button>
              <button className="btn-primary" onClick={() => window.print()}>
                🖨️ Print
              </button>
              
              <button 
                className="whatsapp-btn" 
                onClick={() => {
                  const message = `
🍽️ *DineSync - Bill Receipt*

Bill #: ${receiptData.billNumber}
KOT #: ${receiptData.order?.kotNumber || 'N/A'}
Table: ${receiptData.tableNumber}

📋 Items:
${receiptData.items?.map(item => `• ${item.name} x${item.quantity} = ₹${item.amount}`).join('\n') || 'No items'}

💰 Summary:
Subtotal: ₹${receiptData.subtotal || 0}
GST (${receiptData.gstRate || 0}%): ₹${receiptData.gstAmount || 0}
${receiptData.discountAmount > 0 ? `Discount: -₹${receiptData.discountAmount}\n` : ''}
*Total: ₹${receiptData.totalAmount || 0}*

💳 Paid: ₹${receiptData.amountPaid || 0}
Method: ${(receiptData.paymentMethod || 'cash').toUpperCase()}
Status: ✅ PAID

Thank you! 🙏
                  `.trim();
                  
                  const encodedMessage = encodeURIComponent(message);
                  window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
                }}
              >
                📱 WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
import { useState, useEffect } from 'react';
import API from '../api';

const PlaceOrder = () => {
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedTable, setSelectedTable] = useState('');
  const [orderItems, setOrderItems] = useState([{ menuItemId: '', quantity: 1, specialInstructions: '' }]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tableRes, itemRes] = await Promise.all([
        API.get('/tables'),
        API.get('/menu/items')
      ]);
      setTables(tableRes.data.tables.filter(t => t.status === 'empty'));
      setMenuItems(itemRes.data.menuItems || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    setOrderItems([...orderItems, { menuItemId: '', quantity: 1, specialInstructions: '' }]);
  };

  const removeItem = (index) => {
    if (orderItems.length === 1) {
      setOrderItems([{ menuItemId: '', quantity: 1, specialInstructions: '' }]);
      return;
    }
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...orderItems];
    newItems[index][field] = value;
    setOrderItems(newItems);
  };

  const getItemPrice = (menuItemId) => {
    const item = menuItems.find(m => m._id === menuItemId);
    return item ? item.price : 0;
  };

  const getItemName = (menuItemId) => {
    const item = menuItems.find(m => m._id === menuItemId);
    return item ? item.name : '';
  };

  const getTotal = () => {
    return orderItems.reduce((sum, item) => {
      return sum + (getItemPrice(item.menuItemId) * item.quantity);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validItems = orderItems.filter(item => item.menuItemId && item.quantity > 0);
    
    if (validItems.length === 0) {
      alert('Please add at least one item');
      return;
    }

    try {
      await API.post('/orders', {
        tableId: selectedTable,
        items: validItems
      });
      
      alert('Order placed successfully!');
      setSelectedTable('');
      setOrderItems([{ menuItemId: '', quantity: 1, specialInstructions: '' }]);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error placing order');
    }
  };

  const filteredMenuItems = menuItems.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.category?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="place-order-loading">
      <style>{`
        .place-order-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          gap: 16px;
        }
        .place-order-loading .spinner {
          width: 36px;
          height: 36px;
          border: 3px solid #e2e8f0;
          border-top-color: #f97316;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .place-order-loading p {
          color: #64748b;
          font-size: 14px;
          font-weight: 500;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div className="spinner"></div>
      <p>Loading menu & tables...</p>
    </div>
  );

  return (
    <div className="place-order">
      <style>{`
        .place-order {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        /* Header */
        .po-header {
          margin-bottom: 24px;
        }
        .po-header h3 {
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .po-header p {
          color: #64748b;
          margin: 0;
          font-size: 14px;
        }
        
        /* Section */
        .po-section {
          margin-bottom: 24px;
        }
        .section-label {
          font-size: 13px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
          display: block;
        }
        
        /* Table Grid */
        .table-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
          gap: 10px;
        }
        .table-card {
          padding: 16px 12px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          background: white;
          cursor: pointer;
          text-align: center;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .table-card:hover {
          border-color: #f97316;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }
        .table-card.selected {
          border-color: #f97316;
          background: linear-gradient(135deg, #fff7ed 0%, #fff 100%);
          box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.15);
        }
        .table-card.disabled {
          opacity: 0.4;
          cursor: not-allowed;
          background: #f1f5f9;
        }
        .table-card.disabled:hover {
          transform: none;
          border-color: #e2e8f0;
          box-shadow: none;
        }
        .table-icon {
          font-size: 28px;
        }
        .table-num {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
        }
        .table-cap {
          font-size: 11px;
          color: #64748b;
          font-weight: 500;
        }
        .no-tables {
          grid-column: 1 / -1;
          padding: 40px;
          text-align: center;
          background: #fef2f2;
          border: 2px dashed #fecaca;
          border-radius: 12px;
          color: #dc2626;
          font-weight: 600;
          font-size: 14px;
        }
        
        /* Search */
        .search-box {
          position: relative;
          margin-bottom: 16px;
        }
        .search-box input {
          width: 100%;
          padding: 12px 16px 12px 44px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          color: #0f172a;
          background: white;
          transition: all 0.2s;
        }
        .search-box input:focus {
          outline: none;
          border-color: #f97316;
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 16px;
          color: #94a3b8;
        }
        
        /* Order Item Card */
        .order-item-card {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 12px;
          transition: all 0.3s;
          position: relative;
        }
        .order-item-card:hover {
          border-color: #cbd5e1;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        .item-number {
          position: absolute;
          top: -10px;
          left: 16px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          padding: 2px 10px;
          border-radius: 100px;
          font-size: 11px;
          font-weight: 700;
        }
        .item-grid {
          display: grid;
          grid-template-columns: 2fr 100px 1fr auto;
          gap: 12px;
          align-items: end;
          margin-top: 8px;
        }
        .item-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .field-label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        .field-input,
        .field-select {
          padding: 10px 12px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          color: #0f172a;
          background: white;
          transition: all 0.2s;
          min-height: 44px;
          width: 100%;
        }
        .field-input:focus,
        .field-select:focus {
          outline: none;
          border-color: #f97316;
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .qty-input {
          text-align: center;
          font-weight: 700;
        }
        .item-price-display {
          font-size: 14px;
          color: #f97316;
          font-weight: 700;
          padding: 10px 0;
        }
        .btn-remove {
          width: 40px;
          height: 40px;
          border: none;
          background: #fef2f2;
          color: #dc2626;
          border-radius: 10px;
          cursor: pointer;
          font-size: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .btn-remove:hover {
          background: #dc2626;
          color: white;
        }
        
        /* Add Item Button */
        .btn-add-item {
          width: 100%;
          padding: 14px;
          border: 2px dashed #cbd5e1;
          background: #f8fafc;
          color: #64748b;
          border-radius: 12px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 48px;
        }
        .btn-add-item:hover {
          border-color: #f97316;
          color: #f97316;
          background: #fff7ed;
        }
        
        /* Order Summary */
        .order-summary {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          border-radius: 16px;
          padding: 20px;
          margin-top: 24px;
          color: white;
        }
        .summary-title {
          font-size: 14px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #94a3b8;
          margin-bottom: 12px;
        }
        .summary-items {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
          max-height: 150px;
          overflow-y: auto;
        }
        .summary-item {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
          padding: 6px 0;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .summary-item-name {
          color: #e2e8f0;
        }
        .summary-item-price {
          font-weight: 700;
          color: #fbbf24;
        }
        .summary-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 2px solid rgba(255,255,255,0.2);
        }
        .total-label {
          font-size: 16px;
          font-weight: 700;
        }
        .total-amount {
          font-size: 28px;
          font-weight: 800;
          color: #fbbf24;
          letter-spacing: -1px;
        }
        
        /* Submit Button */
        .btn-place-order {
          width: 100%;
          margin-top: 16px;
          padding: 16px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 52px;
          box-shadow: 0 4px 15px rgba(249, 115, 22, 0.4);
        }
        .btn-place-order:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(249, 115, 22, 0.5);
        }
        .btn-place-order:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        
        /* Animations */
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .order-item-card {
          animation: slideIn 0.3s ease;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .table-grid {
            grid-template-columns: repeat(3, 1fr);
          }
          .item-grid {
            grid-template-columns: 1fr 80px;
            gap: 10px;
          }
          .item-field:nth-child(3) {
            grid-column: 1 / -1;
          }
          .item-price-display {
            display: none;
          }
          .order-summary {
            padding: 16px;
          }
          .total-amount {
            font-size: 24px;
          }
        }
        
        @media (max-width: 480px) {
          .table-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .table-card {
            padding: 12px 8px;
          }
          .table-icon {
            font-size: 24px;
          }
          .item-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .btn-remove {
            width: 100%;
            height: 40px;
          }
          .order-summary {
            border-radius: 12px;
          }
        }
      `}</style>

      <div className="po-header">
        <h3><span>📝</span> Place New Order</h3>
        <p>Select a table and add items to create an order</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Table Selection */}
        <div className="po-section">
          <span className="section-label">🪑 Select Table</span>
          <div className="table-grid">
            {tables.length === 0 ? (
              <div className="no-tables">
                <span>🚫</span> No empty tables available
              </div>
            ) : (
              tables.map((table) => (
                <div
                  key={table._id}
                  className={`table-card ${selectedTable === table._id ? 'selected' : ''}`}
                  onClick={() => setSelectedTable(table._id)}
                >
                  <span className="table-icon">🪑</span>
                  <span className="table-num">Table {table.tableNumber}</span>
                  <span className="table-cap">{table.capacity} seats</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Search Menu */}
        <div className="po-section">
          <span className="section-label">🔍 Search Menu</span>
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search items by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Order Items */}
        <div className="po-section">
          <span className="section-label">🍽️ Order Items</span>
          
          {orderItems.map((item, index) => (
            <div key={index} className="order-item-card">
              <span className="item-number">Item {index + 1}</span>
              <div className="item-grid">
                <div className="item-field">
                  <span className="field-label">Menu Item</span>
                  <select
                    className="field-select"
                    value={item.menuItemId}
                    onChange={(e) => updateItem(index, 'menuItemId', e.target.value)}
                    required
                  >
                    <option value="">Select an item...</option>
                    {filteredMenuItems.map((menuItem) => (
                      <option key={menuItem._id} value={menuItem._id}>
                        {menuItem.name} - ₹{menuItem.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="item-field">
                  <span className="field-label">Quantity</span>
                  <input
                    className="field-input qty-input"
                    type="number"
                    min="1"
                    max="50"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                    required
                  />
                </div>

                <div className="item-field">
                  <span className="field-label">Special Instructions</span>
                  <input
                    className="field-input"
                    type="text"
                    placeholder="e.g., Less spicy, no onion"
                    value={item.specialInstructions}
                    onChange={(e) => updateItem(index, 'specialInstructions', e.target.value)}
                  />
                </div>

                <div className="item-price-display">
                  ₹{getItemPrice(item.menuItemId) * item.quantity}
                </div>

                <button
                  type="button"
                  className="btn-remove"
                  onClick={() => removeItem(index)}
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}

          <button type="button" className="btn-add-item" onClick={addItem}>
            <span>➕</span> Add Another Item
          </button>
        </div>

        {/* Order Summary */}
        <div className="order-summary">
          <div className="summary-title">Order Summary</div>
          
          <div className="summary-items">
            {orderItems.filter(i => i.menuItemId).map((item, idx) => (
              <div key={idx} className="summary-item">
                <span className="summary-item-name">
                  {getItemName(item.menuItemId)} x{item.quantity}
                </span>
                <span className="summary-item-price">
                  ₹{getItemPrice(item.menuItemId) * item.quantity}
                </span>
              </div>
            ))}
            {orderItems.filter(i => i.menuItemId).length === 0 && (
              <div className="summary-item">
                <span style={{ color: '#64748b' }}>No items selected yet</span>
              </div>
            )}
          </div>

          <div className="summary-total">
            <span className="total-label">Total Amount</span>
            <span className="total-amount">₹{getTotal()}</span>
          </div>

          <button
            type="submit"
            className="btn-place-order"
            disabled={tables.length === 0 || !selectedTable || getTotal() === 0}
          >
            <span>🚀</span>
            Place Order
            {getTotal() > 0 && ` • ₹${getTotal()}`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PlaceOrder;
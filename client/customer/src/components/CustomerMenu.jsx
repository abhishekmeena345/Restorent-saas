import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const CustomerMenu = () => {
  const { tableId } = useParams();
  const navigate = useNavigate();
  
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [loading, setLoading] = useState(true);
  const [restaurantName, setRestaurantName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const API = axios.create({
    baseURL: 'https://restorent-saas.onrender.com/api'
  });

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await API.get(`/public/menu/${tableId}`);
      setRestaurantName(res.data.restaurantName);
      setTableNumber(res.data.tableNumber);
      setCategories(res.data.categories || []);
      setMenuItems(res.data.menuItems || []);
    } catch (err) {
      console.error('Error fetching menu:', err);
      alert('Invalid QR code or table not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = activeCategory === 'all' 
    ? menuItems.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : menuItems.filter(item => 
        (item.category === activeCategory || item.category?._id === activeCategory) &&
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c._id === item._id);
      if (existing) {
        return prev.map(c => c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQty = (itemId, delta) => {
    setCart(prev => {
      return prev.map(c => {
        if (c._id === itemId) {
          const newQty = c.quantity + delta;
          return newQty > 0 ? { ...c, quantity: newQty } : c;
        }
        return c;
      }).filter(c => c.quantity > 0);
    });
  };

  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const cartTotal = cart.reduce((sum, c) => sum + (c.price * c.quantity), 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const orderItems = cart.map(item => ({
        menuItemId: item._id,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions || ''
      }));

      const res = await API.post('/public/orders', {
        qrCode: tableId,
        items: orderItems
      });

      navigate('/success', { 
        state: { 
          kotNumber: res.data.order.kotNumber,
          tableId: tableNumber
        } 
      });
    } catch (err) {
      console.error('Order error:', err);
      alert(err.response?.data?.message || 'Error placing order');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="cm-loading">
        <style>{`
          .cm-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 20px;
            background: #f8fafc;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          .cm-loading .spinner {
            width: 48px;
            height: 48px;
            border: 4px solid #e2e8f0;
            border-top-color: #f97316;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          .cm-loading p {
            color: #64748b;
            font-size: 16px;
            font-weight: 500;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
        <div className="spinner"></div>
        <p>Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="cm-container">
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        .cm-container {
          min-height: 100vh;
          background: #f8fafc;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          padding-bottom: 100px;
        }
        
        /* Header */
        .cm-header {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          padding: 20px 24px;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        .cm-header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .cm-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .cm-brand-icon {
          font-size: 28px;
        }
        .cm-brand-name {
          font-size: 20px;
          font-weight: 800;
          color: white;
          letter-spacing: -0.5px;
        }
        .cm-table-badge {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          padding: 8px 16px;
          border-radius: 100px;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 2px 8px rgba(249, 115, 22, 0.3);
        }
        
        /* Search */
        .cm-search-bar {
          position: relative;
        }
        .cm-search-input {
          width: 100%;
          padding: 12px 16px 12px 48px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: white;
          font-size: 15px;
          transition: all 0.3s;
        }
        .cm-search-input::placeholder {
          color: #94a3b8;
        }
        .cm-search-input:focus {
          outline: none;
          background: rgba(255,255,255,0.15);
          border-color: rgba(249, 115, 22, 0.5);
        }
        .cm-search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 18px;
          color: #94a3b8;
        }
        
        /* Categories */
        .cm-categories {
          display: flex;
          gap: 10px;
          padding: 16px 24px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          position: sticky;
          top: 0;
          z-index: 90;
        }
        .cm-categories::-webkit-scrollbar {
          display: none;
        }
        .cm-category {
          padding: 10px 20px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 100px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          color: #64748b;
          transition: all 0.3s;
          white-space: nowrap;
          min-height: 44px;
        }
        .cm-category:hover {
          border-color: #f97316;
          color: #f97316;
        }
        .cm-category.active {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border-color: #f97316;
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
        }
        
        /* Menu Grid */
        .cm-menu-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          padding: 20px 24px;
        }
        .cm-menu-item {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          border: 2px solid #e2e8f0;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
        }
        .cm-menu-item:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.08);
          border-color: #cbd5e1;
        }
        .cm-item-image {
          height: 140px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 64px;
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          position: relative;
        }
        .cm-item-type {
          position: absolute;
          top: 10px;
          left: 10px;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .cm-item-type.veg {
          background: #ecfdf5;
          color: #059669;
        }
        .cm-item-type.non-veg {
          background: #fef2f2;
          color: #dc2626;
        }
        .cm-item-info {
          padding: 16px;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .cm-item-name {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
          line-height: 1.3;
        }
        .cm-item-desc {
          font-size: 13px;
          color: #64748b;
          margin-bottom: 12px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .cm-item-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .cm-item-price {
          font-size: 18px;
          font-weight: 800;
          color: #f97316;
        }
        .cm-add-btn {
          width: 40px;
          height: 40px;
          border: none;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border-radius: 12px;
          cursor: pointer;
          font-size: 20px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
          box-shadow: 0 2px 8px rgba(249, 115, 22, 0.3);
        }
        .cm-add-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.4);
        }
        .cm-add-btn:active {
          transform: scale(0.95);
        }
        
        /* Cart Bar */
        .cm-cart-bar {
          position: fixed;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          width: calc(100% - 40px);
          max-width: 500px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          border-radius: 16px;
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          cursor: pointer;
          transition: all 0.3s;
          z-index: 100;
          border: 1px solid rgba(255,255,255,0.1);
        }
        .cm-cart-bar:hover {
          transform: translateX(-50%) translateY(-2px);
          box-shadow: 0 15px 50px rgba(0,0,0,0.4);
        }
        .cm-cart-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .cm-cart-count {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          padding: 6px 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
        }
        .cm-cart-total {
          color: white;
          font-size: 20px;
          font-weight: 800;
        }
        .cm-cart-btn {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        /* Cart Modal */
        .cm-cart-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.7);
          display: flex;
          align-items: flex-end;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(8px);
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .cm-cart-modal {
          background: white;
          width: 100%;
          max-width: 600px;
          max-height: 85vh;
          border-radius: 24px 24px 0 0;
          display: flex;
          flex-direction: column;
          animation: slideUp 0.3s ease;
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .cm-cart-header {
          padding: 24px;
          border-bottom: 2px solid #f1f5f9;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .cm-cart-title {
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
        }
        .cm-cart-close {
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
        }
        .cm-cart-close:hover {
          background: #e2e8f0;
          transform: rotate(90deg);
        }
        .cm-cart-items {
          flex: 1;
          overflow-y: auto;
          padding: 16px 24px;
        }
        .cm-cart-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .cm-cart-item-info {
          flex: 1;
        }
        .cm-cart-item-name {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
        }
        .cm-cart-item-price {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }
        .cm-qty-control {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #f8fafc;
          border-radius: 12px;
          padding: 4px;
        }
        .cm-qty-btn {
          width: 36px;
          height: 36px;
          border: none;
          background: white;
          border-radius: 10px;
          cursor: pointer;
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .cm-qty-btn:hover {
          background: #f97316;
          color: white;
        }
        .cm-qty-value {
          font-size: 16px;
          font-weight: 800;
          color: #0f172a;
          min-width: 30px;
          text-align: center;
        }
        .cm-cart-footer {
          padding: 20px 24px;
          border-top: 2px solid #f1f5f9;
          background: #f8fafc;
        }
        .cm-cart-total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .cm-cart-total-label {
          font-size: 16px;
          font-weight: 700;
          color: #475569;
        }
        .cm-cart-total-value {
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -1px;
        }
        .cm-place-order-btn {
          width: 100%;
          padding: 18px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          border-radius: 16px;
          font-size: 17px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          box-shadow: 0 4px 15px rgba(249, 115, 22, 0.3);
          min-height: 56px;
        }
        .cm-place-order-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(249, 115, 22, 0.4);
        }
        .cm-place-order-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .cm-btn-spinner {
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
        
        /* Empty Cart */
        .cm-empty-cart {
          text-align: center;
          padding: 60px 20px;
        }
        .cm-empty-cart-icon {
          font-size: 64px;
          margin-bottom: 16px;
          opacity: 0.3;
        }
        .cm-empty-cart p {
          color: #64748b;
          font-size: 16px;
          font-weight: 600;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .cm-header {
            padding: 16px 20px;
          }
          .cm-brand-name {
            font-size: 18px;
          }
          .cm-menu-grid {
            grid-template-columns: 1fr;
            padding: 16px 20px;
            gap: 12px;
          }
          .cm-item-image {
            height: 160px;
          }
          .cm-categories {
            padding: 12px 20px;
          }
        }
        
        @media (max-width: 480px) {
          .cm-menu-grid {
            padding: 12px;
            gap: 10px;
          }
          .cm-item-image {
            height: 120px;
          }
          .cm-cart-bar {
            bottom: 12px;
            width: calc(100% - 24px);
            padding: 12px 16px;
          }
          .cm-cart-total {
            font-size: 18px;
          }
        }
      `}</style>

      {/* Header */}
      <div className="cm-header">
        <div className="cm-header-top">
          <div className="cm-brand">
            <span className="cm-brand-icon">🍽️</span>
            <span className="cm-brand-name">{restaurantName}</span>
          </div>
          <div className="cm-table-badge">
            <span>🪑</span> Table {tableNumber}
          </div>
        </div>
        <div className="cm-search-bar">
          <span className="cm-search-icon">🔍</span>
          <input 
            type="text" 
            className="cm-search-input"
            placeholder="Search dishes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="cm-categories">
        <button 
          className={`cm-category ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          📋 All
        </button>
        {categories.map(cat => (
          <button
            key={cat._id}
            className={`cm-category ${activeCategory === cat._id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat._id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="cm-menu-grid">
        {filteredItems.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px', opacity: 0.5 }}>🔍</span>
            <p style={{ fontWeight: 600 }}>No items found</p>
            <p style={{ fontSize: '14px' }}>Try a different search or category</p>
          </div>
        ) : (
          filteredItems.map(item => (
            <div key={item._id} className="cm-menu-item">
              <div className="cm-item-image">
                <span className={`cm-item-type ${item.type}`}>
                  {item.type === 'veg' ? '🟢 Veg' : '🔴 Non-Veg'}
                </span>
                {item.type === 'veg' ? '🥗' : '🍗'}
              </div>
              <div className="cm-item-info">
                <div>
                  <div className="cm-item-name">{item.name}</div>
                  <div className="cm-item-desc">{item.description}</div>
                </div>
                <div className="cm-item-bottom">
                  <div className="cm-item-price">₹{item.price}</div>
                  <button className="cm-add-btn" onClick={() => addToCart(item)}>
                    +
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Cart Bar */}
      {cartCount > 0 && (
        <div className="cm-cart-bar" onClick={() => setShowCart(true)}>
          <div className="cm-cart-info">
            <span className="cm-cart-count">{cartCount} items</span>
            <span className="cm-cart-total">₹{cartTotal}</span>
          </div>
          <button className="cm-cart-btn">View Cart →</button>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="cm-cart-overlay" onClick={() => setShowCart(false)}>
          <div className="cm-cart-modal" onClick={e => e.stopPropagation()}>
            <div className="cm-cart-header">
              <h2 className="cm-cart-title">🛒 Your Order</h2>
              <button className="cm-cart-close" onClick={() => setShowCart(false)}>✕</button>
            </div>
            
            <div className="cm-cart-items">
              {cart.length === 0 ? (
                <div className="cm-empty-cart">
                  <div className="cm-empty-cart-icon">🛒</div>
                  <p>Your cart is empty</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item._id} className="cm-cart-item">
                    <div className="cm-cart-item-info">
                      <div className="cm-cart-item-name">{item.name}</div>
                      <div className="cm-cart-item-price">₹{item.price} each</div>
                    </div>
                    <div className="cm-qty-control">
                      <button className="cm-qty-btn" onClick={() => updateQty(item._id, -1)}>−</button>
                      <span className="cm-qty-value">{item.quantity}</span>
                      <button className="cm-qty-btn" onClick={() => updateQty(item._id, 1)}>+</button>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {cart.length > 0 && (
              <div className="cm-cart-footer">
                <div className="cm-cart-total-row">
                  <span className="cm-cart-total-label">Total Amount</span>
                  <span className="cm-cart-total-value">₹{cartTotal}</span>
                </div>
                <button 
                  className="cm-place-order-btn" 
                  onClick={placeOrder}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="cm-btn-spinner"></div>
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <span>🚀</span>
                      Place Order • ₹{cartTotal}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;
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

  // API setup
  const API = axios.create({
    baseURL: 'https://restorent-saas.onrender.com/api'
  });

  // Load menu data from REAL API
  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      // REAL API CALL - Public endpoint
      const res = await API.get(`/public/menu/${tableId}`);
      
      setRestaurantName(res.data.restaurantName);
      setTableNumber(res.data.tableNumber);
      setCategories(res.data.categories);
      setMenuItems(res.data.menuItems);
    } catch (err) {
      console.error('Error fetching menu:', err);
      alert('Invalid QR code or table not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  // Filter items by category
  const filteredItems = activeCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory || item.category?._id === activeCategory);

  // Add to cart
  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c._id === item._id);
      if (existing) {
        return prev.map(c => c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  // Update quantity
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

  // Cart totals
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const cartTotal = cart.reduce((sum, c) => sum + (c.price * c.quantity), 0);

  // Place order - REAL API CALL
  const placeOrder = async () => {
    if (cart.length === 0) return;
  
  setLoading(true);
  try {
    // Format items for backend
    const orderItems = cart.map(item => ({
      menuItemId: item._id,
      quantity: item.quantity,
      specialInstructions: item.specialInstructions || ''
    }));

    // REAL API CALL - Public order endpoint
    const res = await API.post('/public/orders', {
      qrCode: tableId,
      items: orderItems
    });

    // Navigate to success page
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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading menu...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="c-header">
        <div className="c-logo">🍽️ {restaurantName}</div>
        <div className="c-table-badge">Table: {tableNumber}</div>
      </div>

      {/* Categories */}
      <div className="c-categories">
        <button 
          className={`c-category ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat._id}
            className={`c-category ${activeCategory === cat._id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat._id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Menu Items */}
      <div className="c-menu-grid" style={{ paddingBottom: '100px' }}>
        {filteredItems.map(item => (
          <div key={item._id} className="c-menu-item">
            <div className="c-item-image">
              {item.type === 'veg' ? '🥗' : '🍗'}
            </div>
            <div className="c-item-info">
              <div>
                <div className="c-item-name">
                  {item.name}
                  <span style={{ 
                    marginLeft: '8px', 
                    fontSize: '12px',
                    color: item.type === 'veg' ? '#10b981' : '#ef4444'
                  }}>
                    {item.type === 'veg' ? '● Veg' : '● Non-Veg'}
                  </span>
                </div>
                <div className="c-item-desc">{item.description}</div>
              </div>
              <div className="c-item-bottom">
                <div className="c-item-price">₹{item.price}</div>
                <button className="c-add-btn" onClick={() => addToCart(item)}>
                  +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Bar */}
      {cartCount > 0 && (
        <div className="c-cart-bar" onClick={() => setShowCart(true)}>
          <div className="c-cart-info">
            <span className="c-cart-count">{cartCount} items</span>
            <span className="c-cart-total">₹{cartTotal}</span>
          </div>
          <button className="c-cart-btn">View Cart</button>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="c-cart-modal" onClick={() => setShowCart(false)}>
          <div className="c-cart-content" onClick={e => e.stopPropagation()}>
            <div className="c-cart-header">
              <h2 className="c-cart-title">Your Order</h2>
              <button className="c-cart-close" onClick={() => setShowCart(false)}>✕</button>
            </div>
            
            <div className="c-cart-items">
              {cart.map(item => (
                <div key={item._id} className="c-cart-item">
                  <div className="c-cart-item-info">
                    <div className="c-cart-item-name">{item.name}</div>
                    <div className="c-cart-item-price">₹{item.price} each</div>
                  </div>
                  <div className="c-qty-control">
                    <button className="c-qty-btn" onClick={() => updateQty(item._id, -1)}>−</button>
                    <span className="c-qty-value">{item.quantity}</span>
                    <button className="c-qty-btn" onClick={() => updateQty(item._id, 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="c-cart-footer">
              <div className="c-cart-total-row">
                <span className="c-cart-total-label">Total</span>
                <span className="c-cart-total-value">₹{cartTotal}</span>
              </div>
              <button 
                className="c-place-order-btn" 
                onClick={placeOrder}
                disabled={loading}
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;
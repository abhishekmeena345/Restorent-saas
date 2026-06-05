import { useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const KDSDisplay = ({ token, onLogout }) => {
  const [orders, setOrders] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [socket, setSocket] = useState(null);

  // API setup
  const API = axios.create({
    baseURL: 'https://restorent-saas.onrender.com/api',
    headers: { Authorization: `Bearer ${token}` }
  });

  // Fetch pending orders
  const fetchOrders = useCallback(async () => {
    try {
      const res = await API.get('/orders/status/pending');
      const preparingRes = await API.get('/orders/status/preparing');
      
      // Combine both
      const allOrders = [...res.data.orders, ...preparingRes.data.orders];
      
      // Add timer start time
      const ordersWithTimer = allOrders.map(order => ({
        ...order,
        timerStart: order.status === 'preparing' 
          ? new Date(order.updatedAt).getTime() 
          : new Date(order.createdAt).getTime()
      }));
      
      setOrders(ordersWithTimer);
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      }
    }
  }, [API, onLogout]);

  // Socket.io setup
  useEffect(() => {
    const newSocket = io('https://restorent-saas.onrender.com');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('KDS connected to server');
    });

    newSocket.on('new-order', (order) => {
      setOrders(prev => [{
        ...order,
        timerStart: new Date().getTime()
      }, ...prev]);
    });

    return () => newSocket.close();
  }, []);

  // Initial fetch + timer
  useEffect(() => {
    fetchOrders();
    
    // Refresh every 5 seconds
    const interval = setInterval(fetchOrders, 5000);
    
    // Clock update
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(clockInterval);
    };
  }, [fetchOrders]);

  // Timer format
  const formatTimer = (startTime) => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Priority check
  const getPriority = (startTime) => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    if (elapsed > 900) return 'high';      // 15+ min → Red
    if (elapsed > 300) return 'medium';    // 5+ min → Yellow
    return 'low';                          // < 5 min → Green
  };

  // Bump order (mark ready)
  const bumpOrder = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: 'ready' });
      
      // Remove from display
      setOrders(prev => prev.filter(o => o._id !== orderId));
      
      // Notify server
      if (socket) {
        socket.emit('order-ready', { orderId });
      }
    } catch (err) {
      console.error('Error bumping order:', err);
    }
  };

  // Start preparing
  const startPreparing = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: 'preparing' });
      fetchOrders();
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <div className="kds-container">
      {/* Header */}
      <div className="kds-header">
        <div className="kds-title">🍽️ KITCHEN DISPLAY</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div className="kds-clock">
            {currentTime.toLocaleTimeString('en-US', { 
              hour12: false,
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
          <button
            onClick={onLogout}
            style={{
              background: '#334155',
              border: 'none',
              color: '#94a3b8',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Exit
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="kds-grid">
        {orders.length === 0 ? (
          <div className="kds-empty" style={{ gridColumn: '1 / -1' }}>
            <div className="kds-empty-icon">☕</div>
            <div className="kds-empty-text">No active orders</div>
            <p style={{ color: '#64748b', marginTop: '8px', fontSize: '14px' }}>
              Waiting for new orders...
            </p>
          </div>
        ) : (
          orders.map((order) => {
            const priority = getPriority(order.timerStart);
            const timer = formatTimer(order.timerStart);
            const isOverdue = priority === 'high';

            return (
              <div key={order._id} className={`order-card priority-${priority}`}>
                {/* Card Header */}
                <div className="order-header">
                  <div>
                    <div className="order-kot">{order.kotNumber}</div>
                    <div className="order-table">
                      Table {order.table?.tableNumber || 'N/A'}
                    </div>
                  </div>
                  <div className={`order-timer ${isOverdue ? 'overdue' : ''}`}>
                    {timer}
                  </div>
                </div>

                {/* Items */}
                <div className="order-items">
                  {order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <div>
                        <span className="order-item-name">{item.name}</span>
                        {item.specialInstructions && (
                          <div className="order-instructions">
                            📝 {item.specialInstructions}
                          </div>
                        )}
                      </div>
                      <span className="order-item-qty">x{item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Footer Actions */}
                <div className="order-footer">
                  {order.status === 'pending' ? (
                    <button
                      className="btn-bump"
                      style={{ background: '#3b82f6' }}
                      onClick={() => startPreparing(order._id)}
                    >
                      Start Cooking
                    </button>
                  ) : (
                    <button
                      className="btn-bump"
                      onClick={() => bumpOrder(order._id)}
                    >
                      ✅ BUMP - Ready
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default KDSDisplay;
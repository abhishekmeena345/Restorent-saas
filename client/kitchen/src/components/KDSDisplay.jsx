import { useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const KDSDisplay = ({ token, onLogout }) => {
  const [orders, setOrders] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [socket, setSocket] = useState(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, preparing: 0, avgTime: 0 });

  const API = axios.create({
    baseURL: 'https://restorent-saas.onrender.com/api',
    headers: { Authorization: `Bearer ${token}` }
  });

  const fetchOrders = useCallback(async () => {
    try {
      const [pendingRes, preparingRes] = await Promise.all([
        API.get('/orders/status/pending'),
        API.get('/orders/status/preparing')
      ]);
      
      const allOrders = [...(pendingRes.data.orders || []), ...(preparingRes.data.orders || [])];
      
      const ordersWithTimer = allOrders.map(order => ({
        ...order,
        timerStart: order.status === 'preparing' 
          ? new Date(order.updatedAt).getTime() 
          : new Date(order.createdAt).getTime()
      }));
      
      setOrders(ordersWithTimer);
      
      // Calculate stats
      const avgTime = ordersWithTimer.length > 0 
        ? Math.floor(ordersWithTimer.reduce((sum, o) => sum + (Date.now() - o.timerStart), 0) / ordersWithTimer.length / 1000)
        : 0;
      
      setStats({
        total: allOrders.length,
        pending: pendingRes.data.orders?.length || 0,
        preparing: preparingRes.data.orders?.length || 0,
        avgTime
      });
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      }
    }
  }, [API, onLogout]);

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
      setStats(prev => ({ ...prev, total: prev.total + 1, pending: prev.pending + 1 }));
    });

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    const clockInterval = setInterval(() => setCurrentTime(new Date()), 1000);

    return () => {
      clearInterval(interval);
      clearInterval(clockInterval);
    };
  }, [fetchOrders]);

  const formatTimer = (startTime) => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPriority = (startTime) => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    if (elapsed > 900) return 'high';
    if (elapsed > 300) return 'medium';
    return 'low';
  };

  const bumpOrder = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: 'ready' });
      setOrders(prev => prev.filter(o => o._id !== orderId));
      if (socket) socket.emit('order-ready', { orderId });
    } catch (err) {
      console.error('Error bumping order:', err);
    }
  };

  const startPreparing = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: 'preparing' });
      fetchOrders();
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const priorityConfig = {
    high: { color: '#ef4444', bg: '#fef2f2', border: '#fecaca', label: 'OVERDUE', pulse: true },
    medium: { color: '#f59e0b', bg: '#fffbeb', border: '#fde68a', label: 'URGENT', pulse: false },
    low: { color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0', label: 'NORMAL', pulse: false }
  };

  return (
    <div className="kds-container">
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        .kds-container {
          min-height: 100vh;
          background: #0f172a;
          color: white;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          display: flex;
          flex-direction: column;
        }
        
        /* Header */
        .kds-header {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #334155;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .kds-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .kds-logo {
          font-size: 32px;
        }
        .kds-title {
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.5px;
          background: linear-gradient(135deg, #f97316 0%, #fbbf24 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .kds-subtitle {
          font-size: 12px;
          color: #64748b;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .kds-header-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        
        /* Stats Bar */
        .kds-stats {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .kds-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          padding: 8px 16px;
          background: rgba(255,255,255,0.05);
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.1);
        }
        .kds-stat-value {
          font-size: 20px;
          font-weight: 800;
          color: #f97316;
          line-height: 1;
        }
        .kds-stat-label {
          font-size: 10px;
          color: #64748b;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        /* Clock */
        .kds-clock {
          font-size: 28px;
          font-weight: 800;
          font-family: 'Courier New', monospace;
          color: #fbbf24;
          letter-spacing: 2px;
          background: rgba(251, 191, 36, 0.1);
          padding: 8px 16px;
          border-radius: 10px;
          border: 1px solid rgba(251, 191, 36, 0.2);
        }
        .kds-date {
          font-size: 11px;
          color: #64748b;
          text-align: center;
          margin-top: 2px;
        }
        
        .btn-exit {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
          padding: 10px 20px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .btn-exit:hover {
          background: rgba(239, 68, 68, 0.2);
          transform: translateY(-1px);
        }
        
        /* Grid */
        .kds-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 16px;
          padding: 20px;
          flex: 1;
          align-content: start;
        }
        
        /* Order Card */
        .order-card {
          background: #1e293b;
          border-radius: 16px;
          border: 2px solid #334155;
          overflow: hidden;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          animation: cardSlide 0.4s ease;
        }
        @keyframes cardSlide {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .order-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        
        /* Priority Top Bar */
        .priority-bar {
          height: 4px;
          transition: height 0.3s;
        }
        .order-card:hover .priority-bar {
          height: 6px;
        }
        .priority-high { background: linear-gradient(90deg, #ef4444, #f87171); }
        .priority-medium { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
        .priority-low { background: linear-gradient(90deg, #10b981, #34d399); }
        
        /* Card Header */
        .order-card-header {
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid #334155;
        }
        .order-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .order-kot {
          font-size: 18px;
          font-weight: 800;
          color: white;
          letter-spacing: -0.3px;
        }
        .order-table {
          font-size: 14px;
          color: #94a3b8;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .order-timer {
          font-size: 32px;
          font-weight: 800;
          font-family: 'Courier New', monospace;
          letter-spacing: 2px;
          padding: 8px 16px;
          border-radius: 12px;
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
          border: 2px solid rgba(16, 185, 129, 0.2);
          line-height: 1;
        }
        .order-timer.overdue {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border-color: rgba(239, 68, 68, 0.3);
          animation: timerPulse 1s infinite;
        }
        .order-timer.urgent {
          background: rgba(245, 158, 11, 0.1);
          color: #f59e0b;
          border-color: rgba(245, 158, 11, 0.3);
        }
        @keyframes timerPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
        }
        
        /* Priority Badge */
        .priority-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        /* Items */
        .order-items {
          padding: 16px 20px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .order-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 10px 0;
          border-bottom: 1px solid #334155;
        }
        .order-item:last-child {
          border-bottom: none;
        }
        .order-item-left {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }
        .order-item-name {
          font-size: 16px;
          font-weight: 700;
          color: #e2e8f0;
        }
        .order-item-instructions {
          font-size: 12px;
          color: #fbbf24;
          background: rgba(251, 191, 36, 0.1);
          padding: 4px 10px;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 500;
        }
        .order-item-qty {
          font-size: 18px;
          font-weight: 800;
          color: #f97316;
          background: rgba(249, 115, 22, 0.1);
          padding: 4px 12px;
          border-radius: 8px;
          min-width: 40px;
          text-align: center;
        }
        
        /* Footer */
        .order-footer {
          padding: 16px 20px;
          border-top: 1px solid #334155;
        }
        .btn-bump {
          width: 100%;
          padding: 16px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-size: 16px;
          font-weight: 800;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .btn-bump:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        }
        .btn-bump:active {
          transform: translateY(0);
        }
        .btn-start {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
        .btn-start:hover {
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }
        .btn-ready {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
        }
        .btn-ready:hover {
          box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
        }
        
        /* Empty State */
        .kds-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          text-align: center;
          grid-column: 1 / -1;
        }
        .kds-empty-icon {
          font-size: 80px;
          margin-bottom: 20px;
          opacity: 0.3;
          animation: float 3s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .kds-empty-text {
          font-size: 24px;
          font-weight: 700;
          color: #475569;
        }
        .kds-empty-sub {
          color: #64748b;
          margin-top: 8px;
          font-size: 14px;
        }
        
        /* Responsive */
        @media (max-width: 1024px) {
          .kds-grid {
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          }
          .kds-header {
            flex-direction: column;
            gap: 12px;
            padding: 12px 16px;
          }
          .kds-header-right {
            width: 100%;
            justify-content: space-between;
          }
        }
        
        @media (max-width: 768px) {
          .kds-grid {
            grid-template-columns: 1fr;
            padding: 12px;
            gap: 12px;
          }
          .kds-stats {
            gap: 8px;
          }
          .kds-stat {
            padding: 6px 10px;
          }
          .kds-stat-value {
            font-size: 16px;
          }
          .kds-clock {
            font-size: 20px;
            padding: 6px 12px;
          }
          .order-timer {
            font-size: 24px;
          }
          .order-kot {
            font-size: 16px;
          }
        }
        
        @media (max-width: 480px) {
          .kds-header {
            padding: 10px 12px;
          }
          .kds-title {
            font-size: 18px;
          }
          .kds-logo {
            font-size: 24px;
          }
          .kds-clock {
            font-size: 18px;
          }
          .order-card-header {
            padding: 12px 16px;
          }
          .order-items {
            padding: 12px 16px;
          }
          .order-footer {
            padding: 12px 16px;
          }
          .btn-bump {
            padding: 14px;
            font-size: 14px;
          }
        }
      `}</style>

      {/* Header */}
      <div className="kds-header">
        <div className="kds-brand">
          <span className="kds-logo">🔥</span>
          <div>
            <div className="kds-title">KITCHEN DISPLAY</div>
            <div className="kds-subtitle">Real-time Order Management</div>
          </div>
        </div>
        
        <div className="kds-header-right">
          <div className="kds-stats">
            <div className="kds-stat">
              <span className="kds-stat-value">{stats.total}</span>
              <span className="kds-stat-label">Active</span>
            </div>
            <div className="kds-stat">
              <span className="kds-stat-value" style={{color: '#3b82f6'}}>{stats.pending}</span>
              <span className="kds-stat-label">Pending</span>
            </div>
            <div className="kds-stat">
              <span className="kds-stat-value" style={{color: '#f59e0b'}}>{stats.preparing}</span>
              <span className="kds-stat-label">Cooking</span>
            </div>
          </div>
          
          <div>
            <div className="kds-clock">
              {currentTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="kds-date">
              {currentTime.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </div>
          </div>
          
          <button className="btn-exit" onClick={onLogout}>
            <span>🚪</span> Exit
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="kds-grid">
        {orders.length === 0 ? (
          <div className="kds-empty">
            <div className="kds-empty-icon">☕</div>
            <div className="kds-empty-text">No Active Orders</div>
            <p className="kds-empty-sub">Waiting for new orders from the floor...</p>
          </div>
        ) : (
          orders.map((order) => {
            const priority = getPriority(order.timerStart);
            const timer = formatTimer(order.timerStart);
            const config = priorityConfig[priority];
            const isOverdue = priority === 'high';
            const isUrgent = priority === 'medium';

            return (
              <div key={order._id} className="order-card">
                <div className={`priority-bar priority-${priority}`} />
                
                <div className="order-card-header">
                  <div className="order-info">
                    <div className="order-kot">{order.kotNumber}</div>
                    <div className="order-table">
                      <span>🪑</span> Table {order.table?.tableNumber || 'N/A'}
                    </div>
                  </div>
                  <div className={`order-timer ${isOverdue ? 'overdue' : ''} ${isUrgent ? 'urgent' : ''}`}>
                    {timer}
                  </div>
                </div>

                <div className="order-items">
                  {order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <div className="order-item-left">
                        <span className="order-item-name">{item.name}</span>
                        {item.specialInstructions && (
                          <span className="order-item-instructions">
                            <span>📝</span> {item.specialInstructions}
                          </span>
                        )}
                      </div>
                      <span className="order-item-qty">x{item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  {order.status === 'pending' ? (
                    <button
                      className="btn-bump btn-start"
                      onClick={() => startPreparing(order._id)}
                    >
                      <span>👨‍🍳</span> START COOKING
                    </button>
                  ) : (
                    <button
                      className="btn-bump btn-ready"
                      onClick={() => bumpOrder(order._id)}
                    >
                      <span>✅</span> BUMP — READY TO SERVE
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
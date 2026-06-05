import { useState, useEffect } from 'react';
import API from '../api';
import PlaceOrder from './PlaceOrder';

const OrderManager = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
      fetchOrders();
      setLastUpdated(new Date());
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders');
      setOrders(res.data.orders || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await API.put(`/orders/${id}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const statusConfig = {
    pending: { 
      color: '#f59e0b', 
      bg: '#fffbeb', 
      label: 'Pending',
      icon: '⏳',
      next: 'preparing',
      nextLabel: 'Start Preparing',
      nextIcon: '🔥'
    },
    preparing: { 
      color: '#3b82f6', 
      bg: '#eff6ff', 
      label: 'Preparing',
      icon: '👨‍🍳',
      next: 'ready',
      nextLabel: 'Mark Ready',
      nextIcon: '✅'
    },
    ready: { 
      color: '#10b981', 
      bg: '#ecfdf5', 
      label: 'Ready',
      icon: '🍽️',
      next: 'served',
      nextLabel: 'Mark Served',
      nextIcon: '🚀'
    },
    served: { 
      color: '#8b5cf6', 
      bg: '#f5f3ff', 
      label: 'Served',
      icon: '😋',
      next: 'paid',
      nextLabel: 'Mark Paid',
      nextIcon: '💰'
    },
    paid: { 
      color: '#059669', 
      bg: '#d1fae5', 
      label: 'Paid',
      icon: '✅',
      next: null,
      nextLabel: null,
      nextIcon: null
    },
    cancelled: { 
      color: '#ef4444', 
      bg: '#fef2f2', 
      label: 'Cancelled',
      icon: '❌',
      next: null,
      nextLabel: null,
      nextIcon: null
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(o => o.status === filter);

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    ready: orders.filter(o => o.status === 'ready').length,
    active: orders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length
  };

  if (loading) return (
    <div className="order-loading">
      <style>{`
        .order-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          gap: 16px;
        }
        .order-loading .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e2e8f0;
          border-top-color: #f97316;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .order-loading p {
          color: #64748b;
          font-size: 14px;
          font-weight: 500;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div className="spinner"></div>
      <p>Loading orders...</p>
    </div>
  );

  return (
    <div className="order-manager">
      <style>{`
        .order-manager {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        /* Header */
        .order-header {
          margin-bottom: 24px;
        }
        .order-header h2 {
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.5px;
        }
        .order-header p {
          color: #64748b;
          margin: 0;
          font-size: 14px;
          font-weight: 500;
        }
        .refresh-hint {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 8px;
          font-size: 12px;
          color: #94a3b8;
        }
        .refresh-dot {
          width: 6px;
          height: 6px;
          background: #10b981;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        
        /* Stats */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }
        .stat-pill {
          background: white;
          padding: 14px 16px;
          border-radius: 12px;
          border: 2px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          transition: all 0.3s;
          cursor: pointer;
        }
        .stat-pill:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }
        .stat-pill.active {
          border-color: #f97316;
          background: #fff7ed;
        }
        .stat-count {
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
        }
        .stat-pill.active .stat-count {
          color: #f97316;
        }
        .stat-label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .stat-pill.active .stat-label {
          color: #c2410c;
        }
        
        /* Filter Tabs */
        .filter-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .filter-tab {
          padding: 8px 16px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 100px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          gap: 6px;
          min-height: 36px;
        }
        .filter-tab:hover {
          border-color: #f97316;
          color: #f97316;
        }
        .filter-tab.active {
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border-color: #f97316;
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
        }
        
        /* Orders Grid */
        .orders-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        .order-card {
          background: white;
          border-radius: 16px;
          border: 2px solid #e2e8f0;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
        }
        .order-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.08);
          border-color: #cbd5e1;
        }
        
        /* Order Card Header */
        .order-card-header {
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid #f1f5f9;
          background: linear-gradient(135deg, #f8fafc 0%, white 100%);
        }
        .order-id-section {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .kot-number {
          font-size: 16px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.3px;
        }
        .table-info {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }
        
        /* Timeline */
        .order-timeline {
          display: flex;
          align-items: center;
          padding: 12px 20px;
          gap: 4px;
          background: #f8fafc;
          border-bottom: 1px solid #f1f5f9;
        }
        .timeline-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #e2e8f0;
          flex-shrink: 0;
        }
        .timeline-dot.active {
          background: #10b981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
        }
        .timeline-dot.current {
          background: #f97316;
          box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.2);
          animation: pulse 2s infinite;
        }
        .timeline-line {
          flex: 1;
          height: 2px;
          background: #e2e8f0;
          border-radius: 1px;
        }
        .timeline-line.active {
          background: linear-gradient(90deg, #10b981, #f97316);
        }
        
        /* Order Items */
        .order-items {
          padding: 16px 20px;
          flex: 1;
        }
        .order-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 10px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .order-item:last-child {
          border-bottom: none;
        }
        .item-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }
        .item-name {
          font-weight: 600;
          color: #0f172a;
          font-size: 14px;
        }
        .item-qty {
          color: #64748b;
          font-size: 13px;
          font-weight: 500;
        }
        .item-instructions {
          color: #f97316;
          font-size: 12px;
          margin-top: 4px;
          padding: 4px 8px;
          background: #fff7ed;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 500;
        }
        .item-price {
          font-weight: 700;
          color: #0f172a;
          font-size: 14px;
          white-space: nowrap;
        }
        
        /* Order Footer */
        .order-footer {
          padding: 16px 20px;
          border-top: 2px solid #f1f5f9;
          background: linear-gradient(135deg, white 0%, #f8fafc 100%);
        }
        .order-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
        }
        .total-label {
          font-size: 14px;
          color: #64748b;
          font-weight: 600;
        }
        .total-amount {
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: -0.5px;
        }
        .order-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .btn-action {
          flex: 1;
          padding: 10px 16px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 700;
          font-size: 13px;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 44px;
        }
        .btn-action:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .btn-next {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
        }
        .btn-cancel {
          background: white;
          color: #ef4444;
          border: 2px solid #fecaca;
        }
        .btn-cancel:hover {
          background: #fef2f2;
          border-color: #ef4444;
        }
        .btn-paid {
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          color: white;
        }
        .btn-done {
          background: #f1f5f9;
          color: #64748b;
          cursor: default;
        }
        .btn-done:hover {
          transform: none;
          box-shadow: none;
        }
        
        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          text-align: center;
          background: #f8fafc;
          border-radius: 16px;
          border: 2px dashed #e2e8f0;
          grid-column: 1 / -1;
        }
        .empty-icon {
          font-size: 56px;
          margin-bottom: 16px;
          opacity: 0.4;
        }
        .empty-title {
          font-size: 18px;
          font-weight: 700;
          color: #475569;
          margin: 0 0 4px 0;
        }
        .empty-hint {
          font-size: 14px;
          color: #94a3b8;
          margin: 0;
        }
        
        /* Card */
        .card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          border: 1px solid #e2e8f0;
        }
        
        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .order-card {
          animation: fadeIn 0.4s ease;
        }
        
        /* Responsive */
        @media (max-width: 1024px) {
          .stats-row {
            grid-template-columns: repeat(3, 1fr);
          }
          .orders-grid {
            grid-template-columns: 1fr;
          }
        }
        
        @media (max-width: 768px) {
          .order-header h2 { font-size: 22px; }
          .stats-row {
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
          }
          .stat-pill {
            padding: 10px 12px;
          }
          .stat-count {
            font-size: 18px;
          }
          .stat-label {
            font-size: 10px;
          }
          .filter-tabs {
            gap: 6px;
          }
          .filter-tab {
            padding: 6px 12px;
            font-size: 12px;
          }
          .order-card-header {
            padding: 14px 16px;
          }
          .order-items {
            padding: 14px 16px;
          }
          .order-footer {
            padding: 14px 16px;
          }
          .total-amount {
            font-size: 20px;
          }
          .btn-action {
            padding: 10px 12px;
            font-size: 12px;
          }
          .kot-number {
            font-size: 15px;
          }
        }
        
        @media (max-width: 480px) {
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
          }
          .stat-pill:nth-child(5) {
            grid-column: 1 / -1;
          }
          .order-actions {
            flex-direction: column;
          }
          .btn-action {
            width: 100%;
          }
          .order-timeline {
            padding: 10px 16px;
          }
        }
      `}</style>

      <div className="order-header">
        <h2>📋 Order Management</h2>
        <p>Track and manage all restaurant orders</p>
        <div className="refresh-hint">
          <span className="refresh-dot"></span>
          <span>Auto-refreshes every 10 seconds • Last updated: {lastUpdated.toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className={`stat-pill ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          <span className="stat-count">{stats.total}</span>
          <span className="stat-label">All Orders</span>
        </div>
        <div className={`stat-pill ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>
          <span className="stat-count" style={{color: '#f59e0b'}}>{stats.pending}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className={`stat-pill ${filter === 'preparing' ? 'active' : ''}`} onClick={() => setFilter('preparing')}>
          <span className="stat-count" style={{color: '#3b82f6'}}>{stats.preparing}</span>
          <span className="stat-label">Preparing</span>
        </div>
        <div className={`stat-pill ${filter === 'ready' ? 'active' : ''}`} onClick={() => setFilter('ready')}>
          <span className="stat-count" style={{color: '#10b981'}}>{stats.ready}</span>
          <span className="stat-label">Ready</span>
        </div>
        <div className={`stat-pill ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>
          <span className="stat-count" style={{color: '#8b5cf6'}}>{stats.active}</span>
          <span className="stat-label">Active</span>
        </div>
      </div>

      {/* Place Order Form */}
      <div className="card">
        <PlaceOrder />
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button className={`filter-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          <span>📑</span> All
        </button>
        <button className={`filter-tab ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>
          <span>⏳</span> Pending
        </button>
        <button className={`filter-tab ${filter === 'preparing' ? 'active' : ''}`} onClick={() => setFilter('preparing')}>
          <span>👨‍🍳</span> Preparing
        </button>
        <button className={`filter-tab ${filter === 'ready' ? 'active' : ''}`} onClick={() => setFilter('ready')}>
          <span>🍽️</span> Ready
        </button>
        <button className={`filter-tab ${filter === 'served' ? 'active' : ''}`} onClick={() => setFilter('served')}>
          <span>😋</span> Served
        </button>
        <button className={`filter-tab ${filter === 'paid' ? 'active' : ''}`} onClick={() => setFilter('paid')}>
          <span>💰</span> Paid
        </button>
        <button className={`filter-tab ${filter === 'cancelled' ? 'active' : ''}`} onClick={() => setFilter('cancelled')}>
          <span>❌</span> Cancelled
        </button>
      </div>

      {/* Orders Grid */}
      <div className="orders-grid">
        {filteredOrders.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p className="empty-title">No orders found</p>
            <p className="empty-hint">{filter === 'all' ? 'Place your first order above!' : `No ${filter} orders at the moment`}</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const config = statusConfig[order.status] || statusConfig.pending;
            const statusOrder = ['pending', 'preparing', 'ready', 'served', 'paid'];
            const currentIndex = statusOrder.indexOf(order.status);
            
            return (
              <div key={order._id} className="order-card">
                {/* Header */}
                <div className="order-card-header">
                  <div className="order-id-section">
                    <span className="kot-number">{order.kotNumber}</span>
                    <span className="table-info">
                      <span>🪑</span> Table {order.table?.tableNumber || 'N/A'}
                    </span>
                  </div>
                  <span 
                    className="status-badge" 
                    style={{ background: config.bg, color: config.color }}
                  >
                    <span>{config.icon}</span>
                    {config.label}
                  </span>
                </div>

                {/* Timeline */}
                {order.status !== 'cancelled' && (
                  <div className="order-timeline">
                    {statusOrder.slice(0, 5).map((s, i) => (
                      <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1 }}>
                        <div 
                          className={`timeline-dot ${i < currentIndex ? 'active' : ''} ${i === currentIndex ? 'current' : ''}`} 
                        />
                        {i < 4 && (
                          <div 
                            className={`timeline-line ${i < currentIndex ? 'active' : ''}`} 
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Items */}
                <div className="order-items">
                  {order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <div className="item-info">
                        <span className="item-name">{item.name}</span>
                        <span className="item-qty">Quantity: {item.quantity}</span>
                        {item.specialInstructions && (
                          <span className="item-instructions">
                            <span>📝</span> {item.specialInstructions}
                          </span>
                        )}
                      </div>
                      <span className="item-price">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="order-footer">
                  <div className="order-total">
                    <span className="total-label">Total Amount</span>
                    <span className="total-amount">₹{order.totalAmount}</span>
                  </div>

                  <div className="order-actions">
                    {config.next && (
                      <button
                        className="btn-action btn-next"
                        onClick={() => updateStatus(order._id, config.next)}
                      >
                        <span>{config.nextIcon}</span>
                        {config.nextLabel}
                      </button>
                    )}

                    {order.status === 'paid' && (
                      <button className="btn-action btn-done" disabled>
                        <span>✅</span> Completed
                      </button>
                    )}

                    {order.status === 'cancelled' && (
                      <button className="btn-action btn-done" disabled>
                        <span>❌</span> Cancelled
                      </button>
                    )}

                    {['pending', 'preparing'].includes(order.status) && (
                      <button
                        className="btn-action btn-cancel"
                        onClick={() => updateStatus(order._id, 'cancelled')}
                      >
                        <span>🚫</span> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default OrderManager;
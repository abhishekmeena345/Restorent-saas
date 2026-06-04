import { useState, useEffect } from 'react';
import API from '../api';
import PlaceOrder from './PlaceOrder';  // ← YEH NAYA IMPORT

const OrderManager = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load orders on mount
  useEffect(() => {
    fetchOrders();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders');
      setOrders(res.data.orders);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update order status
  const updateStatus = async (id, newStatus) => {
    try {
      await API.put(`/orders/${id}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      alert('Error updating status');
    }
  };

  // Status color mapping
  const statusColors = {
    pending: '#f59e0b',
    preparing: '#3b82f6',
    ready: '#10b981',
    served: '#8b5cf6',
    paid: '#059669',
    cancelled: '#ef4444'
  };

  const statusBadge = (status) => ({
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
    background: statusColors[status] + '20',
    color: statusColors[status]
  });

  if (loading) return <div>Loading orders...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Orders</h2>

      {/* Place Order Form */}
      <PlaceOrder />  // ← YEH NAYA COMPONENT

      {/* Orders List */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>All Orders</h3>
        
        {orders.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No orders yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map((order) => (
              <div key={order._id} style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb'
              }}>
                {/* Order Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div>
                    <span style={{ fontWeight: '700', fontSize: '16px' }}>
                      {order.kotNumber}
                    </span>
                    <span style={{ marginLeft: '12px', color: '#6b7280', fontSize: '14px' }}>
                      Table {order.table?.tableNumber || 'N/A'}
                    </span>
                  </div>
                  <span style={statusBadge(order.status)}>
                    {order.status}
                  </span>
                </div>

                {/* Order Items */}
                <div style={{ marginBottom: '16px' }}>
                  {order.items.map((item, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: index < order.items.length - 1 ? '1px solid #f3f4f6' : 'none'
                    }}>
                      <div>
                        <span style={{ fontWeight: '500' }}>{item.name}</span>
                        <span style={{ color: '#6b7280', marginLeft: '8px' }}>
                          x{item.quantity}
                        </span>
                        {item.specialInstructions && (
                          <p style={{ color: '#f97316', fontSize: '12px', marginTop: '2px' }}>
                            📝 {item.specialInstructions}
                          </p>
                        )}
                      </div>
                      <span style={{ fontWeight: '500' }}>
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '12px',
                  borderTop: '1px solid #e5e7eb'
                }}>
                  <div style={{ fontWeight: '700', fontSize: '18px' }}>
                    Total: ₹{order.totalAmount}
                  </div>

                  {/* Status Actions */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {order.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(order._id, 'preparing')}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#3b82f6',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        Start Preparing
                      </button>
                    )}

                    {order.status === 'preparing' && (
                      <button
                        onClick={() => updateStatus(order._id, 'ready')}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#10b981',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        Mark Ready
                      </button>
                    )}

                    {order.status === 'ready' && (
                      <button
                        onClick={() => updateStatus(order._id, 'served')}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#8b5cf6',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        Mark Served
                      </button>
                    )}

                    {order.status === 'served' && (
                      <button
                        onClick={() => updateStatus(order._id, 'paid')}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#059669',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        Mark Paid
                      </button>
                    )}

                    {['pending', 'preparing'].includes(order.status) && (
                      <button
                        onClick={() => updateStatus(order._id, 'cancelled')}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '6px',
                          border: '1px solid #ef4444',
                          background: 'white',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderManager;
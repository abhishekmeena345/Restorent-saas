import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import MenuManager from '../components/MenuManager';
import TableManager from '../components/TableManager';
import OrderManager from '../components/OrderManager';
import StaffManager from '../components/StaffManager';
import API from '../api';

const Dashboard = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  
  const [stats, setStats] = useState({
    totalOrders: 0,
    todayRevenue: 0,
    activeTables: 0,
    totalTables: 0,
    pendingOrders: 0
  });

  const getTabs = (role) => {
    switch (role) {
      case 'owner':
        return [
          { id: 'overview', label: '📊 Overview' },
          { id: 'menu', label: '🍽️ Menu' },
          { id: 'tables', label: '🪑 Tables' },
          { id: 'orders', label: '📋 Orders' },
          { id: 'billing', label: '💰 Billing' },  // ⬅️ NEW: Billing tab
          { id: 'staff', label: '👥 Staff' },
        ];
      
      case 'manager':
        return [
          { id: 'overview', label: '📊 Overview' },
          { id: 'menu', label: '🍽️ Menu' },
          { id: 'tables', label: '🪑 Tables' },
          { id: 'orders', label: '📋 Orders' },
          { id: 'billing', label: '💰 Billing' },  // ⬅️ NEW: Billing tab
          { id: 'staff', label: '👥 Staff' },
        ];
      
      case 'chef':
        return [
          { id: 'kds', label: '🔥 Kitchen Display' },
        ];
      
      case 'waiter':
        return [
          { id: 'tables', label: '🪑 Tables' },
          { id: 'orders', label: '📋 Orders' },
          { id: 'billing', label: '💰 Billing' },  // ⬅️ NEW: Billing tab for waiter
        ];
      
      default:
        return [];
    }
  };

  const tabs = user?.role ? getTabs(user.role) : [];

  useEffect(() => {
    if (activeTab === 'overview' && user?.role === 'owner') {
      fetchStats();
    }
  }, [activeTab, user]);

  const fetchStats = async () => {
    try {
      const res = await API.get('/stats');
      setStats(res.data.stats);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  // Chef ko KDS page
  if (user?.role === 'chef') {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#0f172a', 
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px'
      }}>
        <div style={{ fontSize: '64px' }}>🔥</div>
        <h1 style={{ fontSize: '28px', fontWeight: '700' }}>Kitchen Display System</h1>
        <p style={{ color: '#94a3b8' }}>Click below to open KDS</p>
        <button
          onClick={() => window.open('http://localhost:5174', '_blank')}
          style={{
            padding: '16px 32px',
            background: '#f97316',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '18px',
            fontWeight: '700',
            cursor: 'pointer'
          }}
        >
          Open KDS
        </button>
        <button
          onClick={logout}
          style={{
            padding: '12px 24px',
            background: 'transparent',
            color: '#94a3b8',
            border: '1px solid #334155',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Logout
        </button>
      </div>
    );
  }

  if (loading) return <div style={{textAlign: 'center', padding: 50}}>Loading...</div>;
  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      <nav style={{
        background: 'white',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{fontSize: '20px', fontWeight: '700', color: '#f97316'}}>
          🍽️ DineSync
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px'}}>
          <span>Welcome, <strong>{user.name}</strong></span>
          <span style={{
            color: user.role === 'owner' ? '#f97316' : user.role === 'manager' ? '#3b82f6' : '#10b981', 
            fontWeight: 600,
            textTransform: 'capitalize'
          }}>
            ({user.role})
          </span>
          <button 
            onClick={logout}
            style={{
              background: '#f3f4f6',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      <div style={{display: 'flex', maxWidth: '1400px', margin: '0 auto'}}>
        <aside style={{
          width: '220px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id === 'billing') {
                  navigate('/billing');  // ⬅️ Navigate to billing page
                } else {
                  setActiveTab(tab.id);
                }
              }}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                border: 'none',
                textAlign: 'left',
                fontSize: '15px',
                cursor: 'pointer',
                background: activeTab === tab.id ? '#f97316' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#374151',
                fontWeight: activeTab === tab.id ? '600' : '400',
                transition: 'all 0.2s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </aside>

        <main style={{flex: 1, padding: '24px'}}>
          {activeTab === 'overview' && user.role === 'owner' && (
            <div>
              <div style={{
                background: 'white',
                padding: '24px 32px',
                borderRadius: '12px',
                marginBottom: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                <h1 style={{fontSize: '24px', fontWeight: '700'}}>
                  {user.restaurant?.name || 'Your Restaurant'}
                </h1>
                <p style={{color: '#6b7280', marginTop: '4px'}}>
                  Subdomain: {user.restaurant?.subdomain || 'N/A'} | Role: {user.role}
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '20px',
                marginBottom: '20px'
              }}>
                <div style={{
                  background: 'white', padding: '24px', borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <h3 style={{color: '#6b7280', fontSize: '14px', marginBottom: '8px'}}>
                    TODAY'S ORDERS
                  </h3>
                  <p style={{fontSize: '32px', fontWeight: '700', color: '#111827'}}>
                    {stats.totalOrders}
                  </p>
                </div>

                <div style={{
                  background: 'white', padding: '24px', borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <h3 style={{color: '#6b7280', fontSize: '14px', marginBottom: '8px'}}>
                    TODAY'S REVENUE
                  </h3>
                  <p style={{fontSize: '32px', fontWeight: '700', color: '#111827'}}>
                    ₹{stats.todayRevenue}
                  </p>
                </div>

                <div style={{
                  background: 'white', padding: '24px', borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <h3 style={{color: '#6b7280', fontSize: '14px', marginBottom: '8px'}}>
                    ACTIVE TABLES
                  </h3>
                  <p style={{fontSize: '32px', fontWeight: '700', color: '#111827'}}>
                    {stats.activeTables}/{stats.totalTables}
                  </p>
                </div>
              </div>

              {stats.pendingOrders > 0 && (
                <div style={{
                  background: '#fef3c7',
                  border: '1px solid #f59e0b',
                  padding: '16px 24px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <span style={{fontSize: '24px'}}>⚠️</span>
                  <div>
                    <p style={{fontWeight: '600', color: '#92400e'}}>
                      {stats.pendingOrders} order{stats.pendingOrders > 1 ? 's' : ''} pending in kitchen
                    </p>
                    <p style={{fontSize: '14px', color: '#a16207'}}>
                      Go to Orders tab to manage
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'overview' && user.role === 'manager' && (
            <div>
              <div style={{
                background: 'white',
                padding: '24px 32px',
                borderRadius: '12px',
                marginBottom: '24px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                <h1 style={{fontSize: '24px', fontWeight: '700'}}>
                  {user.restaurant?.name || 'Your Restaurant'}
                </h1>
                <p style={{color: '#6b7280', marginTop: '4px'}}>
                  Manager Dashboard | Role: {user.role}
                </p>
              </div>
              <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <p style={{color: '#6b7280', fontSize: '16px'}}>
                  Welcome Manager! Use the sidebar to manage operations.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'menu' && <MenuManager />}

          {activeTab === 'tables' && <TableManager />}

          {activeTab === 'orders' && <OrderManager />}

          {activeTab === 'staff' && <StaffManager />}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
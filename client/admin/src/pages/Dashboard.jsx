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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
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
          { id: 'overview', label: 'Overview', icon: '📊' },
          { id: 'menu', label: 'Menu', icon: '🍽️' },
          { id: 'tables', label: 'Tables', icon: '🪑' },
          { id: 'orders', label: 'Orders', icon: '📋' },
          { id: 'billing', label: 'Billing', icon: '💰' },
          { id: 'staff', label: 'Staff', icon: '👥' },
        ];
      case 'manager':
        return [
          { id: 'overview', label: 'Overview', icon: '📊' },
          { id: 'menu', label: 'Menu', icon: '🍽️' },
          { id: 'tables', label: 'Tables', icon: '🪑' },
          { id: 'orders', label: 'Orders', icon: '📋' },
          { id: 'billing', label: 'Billing', icon: '💰' },
          { id: 'staff', label: 'Staff', icon: '👥' },
        ];
      case 'chef':
        return [
          { id: 'kds', label: 'Kitchen Display', icon: '🔥' },
        ];
      case 'waiter':
        return [
          { id: 'tables', label: 'Tables', icon: '🪑' },
          { id: 'orders', label: 'Orders', icon: '📋' },
          { id: 'billing', label: 'Billing', icon: '💰' },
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

  const handleTabClick = (tabId) => {
    if (tabId === 'billing') {
      navigate('/billing');
    } else {
      setActiveTab(tabId);
    }
    setSidebarOpen(false);
  };

  // Chef KDS Page
  if (user?.role === 'chef') {
    return (
      <div className="chef-container">
        <style>{`
          .chef-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: white;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 24px;
            padding: 20px;
            text-align: center;
          }
          .chef-icon { font-size: 72px; animation: pulse 2s infinite; filter: drop-shadow(0 0 20px rgba(249,115,22,0.5)); }
          .chef-title { font-size: 32px; font-weight: 800; margin: 0; letter-spacing: -0.5px; }
          .chef-subtitle { color: #94a3b8; margin: 0; font-size: 16px; }
          .btn-primary {
            padding: 16px 40px;
            background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
            color: white;
            border: none;
            border-radius: 14px;
            font-size: 18px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 8px 25px rgba(249, 115, 22, 0.4);
            min-height: 48px;
            margin-top: 8px;
          }
          .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 12px 35px rgba(249, 115, 22, 0.6); }
          .btn-secondary {
            padding: 12px 28px;
            background: rgba(255,255,255,0.05);
            color: #94a3b8;
            border: 1px solid #334155;
            border-radius: 10px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
            min-height: 44px;
          }
          .btn-secondary:hover { background: rgba(255,255,255,0.1); border-color: #f97316; color: #f97316; }
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.15); }
          }
          @media (max-width: 640px) {
            .chef-title { font-size: 24px; }
            .chef-icon { font-size: 56px; }
            .btn-primary { width: 100%; max-width: 280px; padding: 14px 24px; }
          }
        `}</style>
        <div className="chef-icon">🔥</div>
        <h1 className="chef-title">Kitchen Display System</h1>
        <p className="chef-subtitle">Real-time order tracking for your kitchen</p>
        <button className="btn-primary" onClick={() => window.open('http://localhost:5174', '_blank')}>
          Open KDS
        </button>
        <button className="btn-secondary" onClick={logout}>Logout</button>
      </div>
    );
  }

  if (loading) return (
    <div className="loading-container">
      <style>{`
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #f8fafc;
          gap: 16px;
        }
        .spinner {
          width: 48px;
          height: 48px;
          border: 4px solid #e2e8f0;
          border-top-color: #f97316;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .loading-text { color: #64748b; font-size: 14px; font-weight: 500; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div className="spinner"></div>
      <p className="loading-text">Loading your dashboard...</p>
    </div>
  );
  
  if (!user) return null;

  return (
    <div className="dashboard-container">
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        .dashboard-container {
          min-height: 100vh;
          background: #f1f5f9;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        /* ===== NAVBAR ===== */
        .navbar {
          background: white;
          padding: 0 24px;
          height: 64px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
          position: sticky;
          top: 0;
          z-index: 100;
          gap: 16px;
        }
        .navbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .navbar-brand {
          font-size: 22px;
          font-weight: 800;
          color: #f97316;
          display: flex;
          align-items: center;
          gap: 10px;
          white-space: nowrap;
          letter-spacing: -0.5px;
        }
        .navbar-brand span:first-child { font-size: 26px; }
        .navbar-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .user-info {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }
        .user-name { font-weight: 700; color: #1e293b; font-size: 14px; }
        .user-role {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .role-owner { background: #fff7ed; color: #c2410c; }
        .role-manager { background: #eff6ff; color: #1d4ed8; }
        .role-waiter { background: #ecfdf5; color: #047857; }
        .role-chef { background: #fef2f2; color: #b91c1c; }
        
        .btn-logout {
          background: #f1f5f9;
          border: none;
          padding: 8px 18px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          transition: all 0.2s;
          min-height: 36px;
          white-space: nowrap;
        }
        .btn-logout:hover { background: #e2e8f0; color: #0f172a; }
        
        .hamburger {
          display: none;
          flex-direction: column;
          gap: 5px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          min-height: 44px;
          min-width: 44px;
          justify-content: center;
          border-radius: 8px;
          transition: background 0.2s;
        }
        .hamburger:hover { background: #f1f5f9; }
        .hamburger span {
          display: block;
          width: 22px;
          height: 2.5px;
          background: #475569;
          border-radius: 3px;
          transition: all 0.3s ease;
        }
        .hamburger.active span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
        .hamburger.active span:nth-child(2) { opacity: 0; }
        .hamburger.active span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }
        
        /* ===== LAYOUT ===== */
        .dashboard-layout {
          display: flex;
          max-width: 1440px;
          margin: 0 auto;
          position: relative;
        }
        
        /* ===== SIDEBAR ===== */
        .sidebar {
          width: 264px;
          padding: 20px 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          background: white;
          min-height: calc(100vh - 64px);
          border-right: 1px solid #e2e8f0;
          transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sidebar-overlay {
          display: none;
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15, 23, 42, 0.4);
          z-index: 150;
          backdrop-filter: blur(6px);
          opacity: 0;
          transition: opacity 0.3s;
        }
        .sidebar-overlay.open { display: block; opacity: 1; }
        
        .sidebar-header {
          padding: 12px 16px 20px;
          border-bottom: 1px solid #f1f5f9;
          margin-bottom: 12px;
        }
        .sidebar-user {
          display: none;
        }
        .sidebar-user-name {
          font-weight: 700;
          color: #1e293b;
          font-size: 15px;
        }
        .sidebar-user-role {
          font-size: 12px;
          color: #64748b;
          margin-top: 2px;
          text-transform: capitalize;
        }
        
        .sidebar-tab {
          padding: 12px 16px;
          border-radius: 10px;
          border: none;
          text-align: left;
          font-size: 14px;
          cursor: pointer;
          background: transparent;
          color: #64748b;
          font-weight: 600;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 44px;
          width: 100%;
          position: relative;
        }
        .sidebar-tab:hover {
          background: #f8fafc;
          color: #334155;
        }
        .sidebar-tab.active {
          background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
          color: #c2410c;
          font-weight: 700;
        }
        .sidebar-tab.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 24px;
          background: #f97316;
          border-radius: 0 4px 4px 0;
        }
        .tab-icon { 
          font-size: 20px; 
          width: 24px;
          text-align: center;
          flex-shrink: 0;
        }
        .tab-label { white-space: nowrap; }
        
        /* ===== MAIN CONTENT ===== */
        .main-content {
          flex: 1;
          padding: 28px;
          min-width: 0;
        }
        
        /* ===== HEADER CARD ===== */
        .header-card {
          background: white;
          padding: 28px 32px;
          border-radius: 16px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          border: 1px solid #e2e8f0;
          position: relative;
          overflow: hidden;
        }
        .header-card::after {
          content: '';
          position: absolute;
          top: 0; right: 0;
          width: 200px;
          height: 100%;
          background: linear-gradient(135deg, rgba(249,115,22,0.03) 0%, rgba(249,115,22,0.08) 100%);
          border-radius: 0 16px 16px 0;
          pointer-events: none;
        }
        .header-title {
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 6px 0;
          letter-spacing: -0.5px;
        }
        .header-subtitle {
          color: #64748b;
          margin: 0;
          font-size: 14px;
          font-weight: 500;
        }
        
        /* ===== STATS GRID ===== */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 24px;
        }
        .stat-card {
          background: white;
          padding: 24px;
          border-radius: 16px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          border: 1px solid #e2e8f0;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.08);
          border-color: #cbd5e1;
        }
        .stat-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 4px;
          border-radius: 16px 16px 0 0;
        }
        .stat-card:nth-child(1)::before { background: linear-gradient(90deg, #f97316, #fb923c); }
        .stat-card:nth-child(2)::before { background: linear-gradient(90deg, #10b981, #34d399); }
        .stat-card:nth-child(3)::before { background: linear-gradient(90deg, #3b82f6, #60a5fa); }
        
        .stat-icon {
          font-size: 28px;
          margin-bottom: 12px;
          display: block;
        }
        .stat-label {
          color: #94a3b8;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 8px;
        }
        .stat-value {
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          line-height: 1.2;
          letter-spacing: -1px;
        }
        
        /* ===== ALERT BANNER ===== */
        .alert-banner {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border: 1px solid #fbbf24;
          padding: 16px 20px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          gap: 14px;
          animation: slideIn 0.5s ease;
          box-shadow: 0 4px 15px rgba(251, 191, 36, 0.15);
        }
        .alert-icon { font-size: 28px; flex-shrink: 0; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1)); }
        .alert-content { flex: 1; }
        .alert-title {
          font-weight: 700;
          color: #92400e;
          margin: 0 0 3px 0;
          font-size: 15px;
        }
        .alert-text {
          font-size: 13px;
          color: #a16207;
          margin: 0;
          font-weight: 500;
        }
        
        /* ===== MANAGER WELCOME ===== */
        .welcome-section {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }
        .welcome-card {
          background: white;
          padding: 32px;
          border-radius: 16px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }
        .welcome-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.06);
        }
        .welcome-card-full {
          grid-column: 1 / -1;
        }
        .welcome-icon {
          font-size: 40px;
          margin-bottom: 16px;
          display: block;
        }
        .welcome-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 8px 0;
        }
        .welcome-text {
          color: #64748b;
          font-size: 14px;
          margin: 0;
          line-height: 1.6;
        }
        .welcome-card-primary {
          background: linear-gradient(135deg, #fff7ed 0%, #fff 100%);
          border-color: #fed7aa;
        }
        .welcome-card-primary .welcome-title { color: #c2410c; }
        .welcome-card-primary .welcome-text { color: #9a3412; }
        
        /* ===== ANIMATIONS ===== */
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        /* ===== TABLET (1024px) ===== */
        @media (max-width: 1024px) {
          .sidebar {
            position: fixed;
            left: 0;
            top: 0;
            height: 100vh;
            z-index: 200;
            transform: translateX(-100%);
            width: 300px;
            padding-top: 20px;
            box-shadow: 4px 0 24px rgba(0,0,0,0.1);
          }
          .sidebar.open { transform: translateX(0); }
          .sidebar-header { display: block; }
          .sidebar-user { display: block; }
          .hamburger { display: flex; }
          .main-content { padding: 24px; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .welcome-section { grid-template-columns: 1fr; }
        }
        
        /* ===== MOBILE (768px) ===== */
        @media (max-width: 768px) {
          .navbar {
            padding: 0 16px;
            height: 56px;
          }
          .navbar-brand { font-size: 18px; }
          .navbar-brand span:first-child { font-size: 22px; }
          .navbar-right { gap: 12px; }
          .user-info { display: none; }
          .btn-logout {
            padding: 6px 14px;
            font-size: 12px;
          }
          .main-content { padding: 16px; }
          .stats-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .header-card {
            padding: 20px 24px;
            border-radius: 14px;
          }
          .header-title { font-size: 22px; }
          .stat-card { padding: 20px; }
          .stat-value { font-size: 28px; }
          .welcome-card { padding: 24px; }
          .alert-banner { padding: 14px 16px; }
        }
        
        /* ===== SMALL MOBILE (480px) ===== */
        @media (max-width: 480px) {
          .header-title { font-size: 20px; }
          .stat-value { font-size: 24px; }
          .stat-icon { font-size: 24px; }
          .sidebar { width: 280px; }
        }
      `}</style>

      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-left">
          <button 
            className={`hamburger ${sidebarOpen ? 'active' : ''}`} 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <div className="navbar-brand">
            <span>🍽️</span>
            <span>DineSync</span>
          </div>
        </div>
        
        <div className="navbar-right">
          <div className="user-info">
            <span className="user-name">Welcome, {user.name}</span>
            <span className={`user-role role-${user.role}`}>{user.role}</span>
          </div>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      </nav>

      {/* Sidebar Overlay */}
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} 
        onClick={() => setSidebarOpen(false)}
      />

      <div className="dashboard-layout">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <div className="sidebar-user">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-role">{user.role}</div>
            </div>
          </div>
          
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`sidebar-tab ${activeTab === tab.id ? 'active' : ''}`}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {activeTab === 'overview' && user.role === 'owner' && (
            <div>
              <div className="header-card">
                <h1 className="header-title">
                  {user.restaurant?.name || 'Your Restaurant'}
                </h1>
                <p className="header-subtitle">
                  Subdomain: {user.restaurant?.subdomain || 'N/A'} • Role: {user.role}
                </p>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">📦</span>
                  <h3 className="stat-label">Today's Orders</h3>
                  <p className="stat-value">{stats.totalOrders}</p>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">💵</span>
                  <h3 className="stat-label">Today's Revenue</h3>
                  <p className="stat-value">₹{stats.todayRevenue.toLocaleString()}</p>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">🪑</span>
                  <h3 className="stat-label">Active Tables</h3>
                  <p className="stat-value">{stats.activeTables}/{stats.totalTables}</p>
                </div>
              </div>

              {stats.pendingOrders > 0 && (
                <div className="alert-banner">
                  <span className="alert-icon">⚠️</span>
                  <div className="alert-content">
                    <p className="alert-title">
                      {stats.pendingOrders} order{stats.pendingOrders > 1 ? 's' : ''} pending in kitchen
                    </p>
                    <p className="alert-text">Go to Orders tab to manage immediately</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'overview' && user.role === 'manager' && (
            <div>
              <div className="header-card">
                <h1 className="header-title">
                  {user.restaurant?.name || 'Your Restaurant'}
                </h1>
                <p className="header-subtitle">Manager Dashboard • Role: {user.role}</p>
              </div>
              
              <div className="welcome-section">
                <div className="welcome-card welcome-card-primary welcome-card-full">
                  <span className="welcome-icon">👋</span>
                  <h3 className="welcome-title">Welcome back, {user.name}!</h3>
                  <p className="welcome-text">
                    Manage your restaurant operations efficiently. Use the sidebar to navigate between Menu, Tables, Orders, Billing, and Staff management.
                  </p>
                </div>
                
                <div className="welcome-card">
                  <span className="welcome-icon">🍽️</span>
                  <h3 className="welcome-title">Menu Management</h3>
                  <p className="welcome-text">Add, edit, or remove food items and categories from your restaurant menu.</p>
                </div>
                
                <div className="welcome-card">
                  <span className="welcome-icon">🪑</span>
                  <h3 className="welcome-title">Table Management</h3>
                  <p className="welcome-text">Monitor table occupancy, assign tables, and manage seating arrangements.</p>
                </div>
                
                <div className="welcome-card">
                  <span className="welcome-icon">📋</span>
                  <h3 className="welcome-title">Order Tracking</h3>
                  <p className="welcome-text">View and manage all active and completed orders in real-time.</p>
                </div>
                
                <div className="welcome-card">
                  <span className="welcome-icon">💰</span>
                  <h3 className="welcome-title">Billing & Payments</h3>
                  <p className="welcome-text">Generate bills, process payments, and view daily revenue reports.</p>
                </div>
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
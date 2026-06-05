import { useState, useEffect } from 'react';
import API from '../api';
import QRCodeGenerator from '../components/QRCodeGenerator';

const TableManager = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showQRGenerator, setShowQRGenerator] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('');

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const res = await API.get('/tables');
      setTables(res.data.tables || []);
    } catch (err) {
      console.error('Error fetching tables:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTable = async (e) => {
    e.preventDefault();
    try {
      await API.post('/tables', {
        tableNumber,
        capacity: Number(capacity)
      });
      setTableNumber('');
      setCapacity('');
      fetchTables();
      alert('Table added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding table');
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await API.put(`/tables/${id}/status`, { status: newStatus });
      fetchTables();
    } catch (err) {
      alert('Error updating status');
    }
  };

  const deleteTable = async (id) => {
    if (!confirm('Are you sure you want to delete this table?')) return;
    try {
      await API.delete(`/tables/${id}`);
      fetchTables();
    } catch (err) {
      alert('Error deleting table');
    }
  };

  const handleGenerateQR = (table) => {
    setSelectedTable(table);
    setShowQRGenerator(true);
  };

  const statusConfig = {
    empty: { 
      color: '#10b981', 
      bg: '#ecfdf5', 
      border: '#a7f3d0',
      icon: '🟢', 
      label: 'Empty',
      text: 'Available for guests'
    },
    occupied: { 
      color: '#ef4444', 
      bg: '#fef2f2', 
      border: '#fecaca',
      icon: '🔴', 
      label: 'Occupied',
      text: 'Currently serving'
    },
    reserved: { 
      color: '#f59e0b', 
      bg: '#fffbeb', 
      border: '#fde68a',
      icon: '🟡', 
      label: 'Reserved',
      text: 'Booked for later'
    },
    cleaning: { 
      color: '#3b82f6', 
      bg: '#eff6ff', 
      border: '#bfdbfe',
      icon: '🔵', 
      label: 'Cleaning',
      text: 'Being prepared'
    }
  };

  const filteredTables = filter === 'all' 
    ? tables 
    : tables.filter(t => t.status === filter);

  const stats = {
    total: tables.length,
    empty: tables.filter(t => t.status === 'empty').length,
    occupied: tables.filter(t => t.status === 'occupied').length,
    reserved: tables.filter(t => t.status === 'reserved').length
  };

  if (loading) return (
    <div className="table-loading">
      <style>{`
        .table-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          gap: 16px;
        }
        .table-loading .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e2e8f0;
          border-top-color: #f97316;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .table-loading p {
          color: #64748b;
          font-size: 14px;
          font-weight: 500;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div className="spinner"></div>
      <p>Loading tables...</p>
    </div>
  );

  return (
    <div className="table-manager">
      <style>{`
        .table-manager {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        /* Header */
        .tm-header {
          margin-bottom: 24px;
        }
        .tm-header h2 {
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.5px;
        }
        .tm-header p {
          color: #64748b;
          margin: 0;
          font-size: 14px;
          font-weight: 500;
        }
        
        /* Stats Row */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }
        .stat-card {
          background: white;
          padding: 16px;
          border-radius: 14px;
          border: 2px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }
        .stat-card.active {
          border-color: #f97316;
          background: linear-gradient(135deg, #fff7ed 0%, white 100%);
        }
        .stat-icon {
          font-size: 24px;
        }
        .stat-count {
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1;
        }
        .stat-card.active .stat-count {
          color: #f97316;
        }
        .stat-label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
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
        
        /* Cards */
        .tm-card {
          background: white;
          padding: 24px;
          border-radius: 16px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }
        .tm-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        .card-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 20px 0;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .card-title-icon {
          font-size: 24px;
        }
        
        /* Form */
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr auto;
          gap: 16px;
          align-items: flex-end;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-label {
          font-size: 12px;
          font-weight: 600;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .form-input {
          padding: 12px 14px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          color: #0f172a;
          background: white;
          transition: all 0.2s;
          min-height: 44px;
          width: 100%;
        }
        .form-input:focus {
          outline: none;
          border-color: #f97316;
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .form-input::placeholder {
          color: #94a3b8;
        }
        .btn-submit {
          padding: 12px 28px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 44px;
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
        }
        .btn-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(249, 115, 22, 0.4);
        }
        
        /* Table Grid */
        .tables-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }
        .table-card {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          padding: 20px;
          position: relative;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
        }
        .table-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.08);
          border-color: #cbd5e1;
        }
        .table-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          border-radius: 16px 16px 0 0;
          transition: height 0.3s;
        }
        .table-card:hover::before {
          height: 6px;
        }
        .status-indicator {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(0,0,0,0.2); }
          50% { box-shadow: 0 0 0 6px rgba(0,0,0,0); }
        }
        .table-icon {
          font-size: 40px;
          margin-bottom: 12px;
          display: block;
        }
        .table-number {
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.5px;
        }
        .table-capacity {
          font-size: 14px;
          color: #64748b;
          font-weight: 500;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .table-qr {
          font-size: 12px;
          color: #94a3b8;
          font-family: 'Courier New', monospace;
          margin-bottom: 16px;
          padding: 8px 10px;
          background: #f8fafc;
          border-radius: 8px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .status-select {
          width: 100%;
          padding: 10px 12px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          font-size: 14px;
          color: #0f172a;
          background: white;
          margin-bottom: 12px;
          cursor: pointer;
          transition: all 0.2s;
          min-height: 44px;
        }
        .status-select:focus {
          outline: none;
          border-color: #f97316;
        }
        .table-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .btn-qr {
          padding: 10px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 40px;
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
          color: white;
          box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
        }
        .btn-qr:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
        }
        .btn-delete {
          padding: 10px;
          border: 2px solid #fecaca;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 700;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 40px;
          background: white;
          color: #dc2626;
        }
        .btn-delete:hover {
          background: #dc2626;
          color: white;
          border-color: #dc2626;
        }
        
        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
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
        
        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .table-card {
          animation: fadeIn 0.4s ease;
        }
        
        /* Responsive */
        @media (max-width: 1024px) {
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        
        @media (max-width: 768px) {
          .tm-header h2 { font-size: 22px; }
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
          }
          .stat-card {
            padding: 12px;
          }
          .stat-count {
            font-size: 22px;
          }
          .form-row {
            grid-template-columns: 1fr;
          }
          .btn-submit {
            width: 100%;
            justify-content: center;
          }
          .tables-grid {
            grid-template-columns: 1fr;
          }
          .table-card {
            padding: 16px;
          }
          .filter-tabs {
            gap: 6px;
          }
          .filter-tab {
            padding: 6px 12px;
            font-size: 12px;
          }
        }
        
        @media (max-width: 480px) {
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
          }
          .table-actions {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="tm-header">
        <h2>🪑 Table Management</h2>
        <p>Manage tables, track occupancy, and generate QR codes</p>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className={`stat-card ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          <span className="stat-icon">🪑</span>
          <span className="stat-count">{stats.total}</span>
          <span className="stat-label">Total Tables</span>
        </div>
        <div className={`stat-card ${filter === 'empty' ? 'active' : ''}`} onClick={() => setFilter('empty')}>
          <span className="stat-icon">🟢</span>
          <span className="stat-count" style={{color: '#10b981'}}>{stats.empty}</span>
          <span className="stat-label">Available</span>
        </div>
        <div className={`stat-card ${filter === 'occupied' ? 'active' : ''}`} onClick={() => setFilter('occupied')}>
          <span className="stat-icon">🔴</span>
          <span className="stat-count" style={{color: '#ef4444'}}>{stats.occupied}</span>
          <span className="stat-label">Occupied</span>
        </div>
        <div className={`stat-card ${filter === 'reserved' ? 'active' : ''}`} onClick={() => setFilter('reserved')}>
          <span className="stat-icon">🟡</span>
          <span className="stat-count" style={{color: '#f59e0b'}}>{stats.reserved}</span>
          <span className="stat-label">Reserved</span>
        </div>
      </div>

      {/* Add Table Form */}
      <div className="tm-card">
        <h3 className="card-title">
          <span className="card-title-icon">➕</span>
          Add New Table
        </h3>
        <form onSubmit={addTable} className="form-row">
          <div className="form-group">
            <label className="form-label">Table Number *</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g., T1, Table 5"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Capacity (Seats) *</label>
            <input
              className="form-input"
              type="number"
              placeholder="e.g., 2, 4, 8"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              required
              min="1"
            />
          </div>
          <button type="submit" className="btn-submit">
            <span>➕</span> Add Table
          </button>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button className={`filter-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          <span>📑</span> All Tables
        </button>
        <button className={`filter-tab ${filter === 'empty' ? 'active' : ''}`} onClick={() => setFilter('empty')}>
          <span>🟢</span> Available
        </button>
        <button className={`filter-tab ${filter === 'occupied' ? 'active' : ''}`} onClick={() => setFilter('occupied')}>
          <span>🔴</span> Occupied
        </button>
        <button className={`filter-tab ${filter === 'reserved' ? 'active' : ''}`} onClick={() => setFilter('reserved')}>
          <span>🟡</span> Reserved
        </button>
        <button className={`filter-tab ${filter === 'cleaning' ? 'active' : ''}`} onClick={() => setFilter('cleaning')}>
          <span>🔵</span> Cleaning
        </button>
      </div>

      {/* Tables Grid */}
      <div className="tm-card">
        <h3 className="card-title">
          <span className="card-title-icon">🪑</span>
          Your Tables
          <span style={{ marginLeft: 'auto', fontSize: '14px', color: '#64748b', fontWeight: 500 }}>
            {filteredTables.length} {filter !== 'all' ? `(${filter})` : ''}
          </span>
        </h3>
        
        {filteredTables.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🪑</span>
            <p className="empty-title">No tables yet</p>
            <p className="empty-hint">Add your first table using the form above!</p>
          </div>
        ) : (
          <div className="tables-grid">
            {filteredTables.map((table) => {
              const config = statusConfig[table.status] || statusConfig.empty;
              return (
                <div 
                  key={table._id} 
                  className="table-card"
                  style={{ borderColor: config.border }}
                >
                  <div 
                    className="status-indicator" 
                    style={{ background: config.color }}
                  />
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: config.color, borderRadius: '16px 16px 0 0' }} />
                  
                  <span className="table-icon">🪑</span>
                  <h4 className="table-number">{table.tableNumber}</h4>
                  <p className="table-capacity">
                    <span>👥</span> {table.capacity} seats
                  </p>
                  
                  <div className="table-qr" title={table.qrCode}>
                    📱 {table.qrCode}
                  </div>

                  <select
                    className="status-select"
                    value={table.status}
                    onChange={(e) => updateStatus(table._id, e.target.value)}
                  >
                    <option value="empty">🟢 Empty</option>
                    <option value="occupied">🔴 Occupied</option>
                    <option value="reserved">🟡 Reserved</option>
                    <option value="cleaning">🔵 Cleaning</option>
                  </select>

                  <div className="table-actions">
                    <button className="btn-qr" onClick={() => handleGenerateQR(table)}>
                      <span>📱</span> QR Code
                    </button>
                    <button className="btn-delete" onClick={() => deleteTable(table._id)}>
                      <span>🗑️</span> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QR Generator Modal */}
      {showQRGenerator && selectedTable && (
        <QRCodeGenerator 
          table={selectedTable}
          onClose={() => {
            setShowQRGenerator(false);
            setSelectedTable(null);
          }}
        />
      )}
    </div>
  );
};

export default TableManager;
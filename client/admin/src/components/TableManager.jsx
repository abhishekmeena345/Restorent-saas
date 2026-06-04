import { useState, useEffect } from 'react';
import API from '../api';
import QRCodeGenerator from '../components/QRCodeGenerator';  // ⬅️ NEW IMPORT

const TableManager = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('');

  // ⬇️ NEW: QR Generator states
  const [showQRGenerator, setShowQRGenerator] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  // Load tables on mount
  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const res = await API.get('/tables');
      setTables(res.data.tables);
    } catch (err) {
      console.error('Error fetching tables:', err);
    } finally {
      setLoading(false);
    }
  };

  // Add Table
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
      alert('Table added!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  // Update Status
  const updateStatus = async (id, newStatus) => {
    try {
      await API.put(`/tables/${id}/status`, { status: newStatus });
      fetchTables();
    } catch (err) {
      alert('Error updating status');
    }
  };

  // Delete Table
  const deleteTable = async (id) => {
    if (!confirm('Delete this table?')) return;
    try {
      await API.delete(`/tables/${id}`);
      fetchTables();
    } catch (err) {
      alert('Error deleting table');
    }
  };

  // ⬇️ NEW: Handle QR Generate
  const handleGenerateQR = (table) => {
    setSelectedTable(table);
    setShowQRGenerator(true);
  };

  // Status color mapping
  const statusColors = {
    empty: '#10b981',      // Green
    occupied: '#ef4444',   // Red
    reserved: '#f59e0b',    // Yellow
    cleaning: '#3b82f6'    // Blue
  };

  if (loading) return <div>Loading tables...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Table Management</h2>

      {/* Add Table Section */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '12px', fontSize: '18px' }}>Add New Table</h3>
        <form onSubmit={addTable} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label className="form-label">Table Number</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g., T1, Table 5"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label className="form-label">Capacity (Seats)</label>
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
          <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '12px 24px' }}>
            Add Table
          </button>
        </form>
      </div>

      {/* Tables Grid */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Your Tables</h3>
        
        {tables.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No tables yet. Add your first table!</p>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
            gap: '16px' 
          }}>
            {tables.map((table) => (
              <div key={table._id} style={{
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                position: 'relative'
              }}>
                {/* Status Badge */}
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: statusColors[table.status]
                }} />

                <h4 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '8px' }}>
                  {table.tableNumber}
                </h4>
                
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '12px' }}>
                  Capacity: {table.capacity} seats
                </p>

                <p style={{ 
                  fontSize: '12px', 
                  color: '#9ca3af', 
                  marginBottom: '16px',
                  wordBreak: 'break-all'
                }}>
                  QR: {table.qrCode}
                </p>

                {/* Status Dropdown */}
                <select
                  value={table.status}
                  onChange={(e) => updateStatus(table._id, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    marginBottom: '10px',
                    fontSize: '14px'
                  }}
                >
                  <option value="empty">Empty</option>
                  <option value="occupied">Occupied</option>
                  <option value="reserved">Reserved</option>
                  <option value="cleaning">Cleaning</option>
                </select>

                {/* ⬇️ NEW: Action Buttons Container */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  {/* QR Generate Button */}
                  <button
                    onClick={() => handleGenerateQR(table)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      border: 'none',
                      background: '#9b59b6',
                      color: 'white',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: '600',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#8e44ad'}
                    onMouseLeave={(e) => e.target.style.background = '#9b59b6'}
                  >
                    📱 QR
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() => deleteTable(table._id)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      border: '1px solid #ef4444',
                      background: 'white',
                      color: '#ef4444',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = '#ef4444';
                      e.target.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'white';
                      e.target.style.color = '#ef4444';
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ⬇️ NEW: QR Generator Modal */}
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
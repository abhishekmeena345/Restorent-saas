import { useState, useEffect } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';

const StaffManager = () => {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('staff');

  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'waiter',
    phone: ''
  });

  const [shiftForm, setShiftForm] = useState({
    staffId: '',
    date: '',
    startTime: '09:00',
    endTime: '17:00',
    role: 'server',
    notes: ''
  });

  const isOwner = user?.role === 'owner';
  const isManager = user?.role === 'manager';

  useEffect(() => {
    fetchStaff();
    fetchShifts();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await API.get('/staff');
      setStaff(res.data.staff || []);
    } catch (err) {
      console.error('Error fetching staff:', err);
    }
  };

  const fetchShifts = async () => {
    try {
      const res = await API.get('/staff/shifts');
      setShifts(res.data.shifts || []);
    } catch (err) {
      console.error('Error fetching shifts:', err);
    } finally {
      setLoading(false);
    }
  };

  const addStaff = async (e) => {
    e.preventDefault();
    try {
      await API.post('/staff', staffForm);
      setStaffForm({ name: '', email: '', password: '', role: 'waiter', phone: '' });
      fetchStaff();
      alert('Staff added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding staff');
    }
  };

  const createShift = async (e) => {
    e.preventDefault();
    try {
      await API.post('/staff/shifts', shiftForm);
      setShiftForm({ staffId: '', date: '', startTime: '09:00', endTime: '17:00', role: 'server', notes: '' });
      fetchShifts();
      alert('Shift scheduled successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error scheduling shift');
    }
  };

  const deleteStaff = async (id) => {
    if (!confirm('Are you sure you want to remove this staff member?')) return;
    try {
      await API.delete(`/staff/${id}`);
      fetchStaff();
    } catch (err) {
      alert(err.response?.data?.message || 'Error removing staff');
    }
  };

  const roleConfig = {
    owner: { color: '#f59e0b', bg: '#fffbeb', icon: '👑', label: 'Owner' },
    manager: { color: '#8b5cf6', bg: '#f5f3ff', icon: '💼', label: 'Manager' },
    chef: { color: '#f97316', bg: '#fff7ed', icon: '👨‍🍳', label: 'Chef' },
    waiter: { color: '#10b981', bg: '#ecfdf5', icon: '🤵', label: 'Waiter' }
  };

  const getRoleOptions = () => {
    if (isOwner) {
      return (
        <>
          <option value="waiter">🤵 Waiter</option>
          <option value="chef">👨‍🍳 Chef</option>
          <option value="manager">💼 Manager</option>
        </>
      );
    }
    if (isManager) {
      return (
        <>
          <option value="waiter">🤵 Waiter</option>
          <option value="chef">👨‍🍳 Chef</option>
        </>
      );
    }
    return null;
  };

  const getShiftStatusConfig = (status) => {
    const configs = {
      scheduled: { bg: '#dbeafe', color: '#2563eb', icon: '📅', label: 'Scheduled' },
      active: { bg: '#d1fae5', color: '#059669', icon: '🔥', label: 'Active' },
      completed: { bg: '#f3f4f6', color: '#6b7280', icon: '✅', label: 'Completed' },
      cancelled: { bg: '#fef2f2', color: '#dc2626', icon: '❌', label: 'Cancelled' }
    };
    return configs[status] || configs.scheduled;
  };

  if (loading) return (
    <div className="staff-loading">
      <style>{`
        .staff-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          gap: 16px;
        }
        .staff-loading .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e2e8f0;
          border-top-color: #f97316;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .staff-loading p {
          color: #64748b;
          font-size: 14px;
          font-weight: 500;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <div className="spinner"></div>
      <p>Loading staff data...</p>
    </div>
  );

  return (
    <div className="staff-manager">
      <style>{`
        .staff-manager {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        
        /* Header */
        .staff-header {
          margin-bottom: 24px;
        }
        .staff-header h2 {
          font-size: 26px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.5px;
        }
        .staff-header p {
          color: #64748b;
          margin: 0;
          font-size: 14px;
          font-weight: 500;
        }
        
        /* Tabs */
        .staff-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
          border-bottom: 2px solid #e2e8f0;
          padding-bottom: 0;
        }
        .staff-tab {
          padding: 12px 20px;
          border: none;
          background: none;
          color: #64748b;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          margin-bottom: -2px;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
          min-height: 44px;
        }
        .staff-tab:hover {
          color: #f97316;
          background: #fff7ed;
          border-radius: 8px 8px 0 0;
        }
        .staff-tab.active {
          color: #f97316;
          border-bottom-color: #f97316;
          background: #fff7ed;
          border-radius: 8px 8px 0 0;
        }
        .tab-badge {
          background: #e2e8f0;
          color: #475569;
          padding: 2px 8px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 700;
        }
        .staff-tab.active .tab-badge {
          background: #fed7aa;
          color: #c2410c;
        }
        
        /* Cards */
        .staff-card {
          background: white;
          padding: 24px;
          border-radius: 16px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.06);
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }
        .staff-card:hover {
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
        
        /* Form Grid */
        .form-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        .form-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-group.full-width {
          grid-column: 1 / -1;
        }
        .form-label {
          font-size: 12px;
          font-weight: 600;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .form-input,
        .form-select {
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
        .form-input:focus,
        .form-select:focus {
          outline: none;
          border-color: #f97316;
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .form-input::placeholder {
          color: #94a3b8;
        }
        
        /* Buttons */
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
        .btn-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }
        
        /* Staff List */
        .staff-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .staff-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border: 2px solid #e2e8f0;
          border-radius: 14px;
          transition: all 0.3s ease;
          background: white;
        }
        .staff-item:hover {
          border-color: #cbd5e1;
          transform: translateX(4px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.06);
        }
        .staff-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .staff-avatar {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 20px;
          flex-shrink: 0;
        }
        .staff-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .staff-name {
          font-weight: 700;
          color: #0f172a;
          font-size: 15px;
        }
        .staff-meta {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .staff-meta span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .staff-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .role-badge {
          padding: 6px 14px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 700;
          text-transform: capitalize;
          display: flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
        }
        .btn-remove {
          padding: 8px 16px;
          border: 2px solid #fecaca;
          background: white;
          color: #dc2626;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s;
          min-height: 36px;
        }
        .btn-remove:hover {
          background: #dc2626;
          color: white;
          border-color: #dc2626;
        }
        
        /* Shift Cards */
        .shift-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .shift-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background: #f8fafc;
          border-radius: 14px;
          border: 2px solid #f1f5f9;
          transition: all 0.3s;
        }
        .shift-item:hover {
          border-color: #e2e8f0;
          transform: translateX(4px);
        }
        .shift-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .shift-avatar {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 16px;
          flex-shrink: 0;
        }
        .shift-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .shift-name {
          font-weight: 700;
          color: #0f172a;
          font-size: 15px;
        }
        .shift-time {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .shift-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .shift-role {
          font-size: 12px;
          color: #64748b;
          font-weight: 600;
          text-transform: capitalize;
          background: #f1f5f9;
          padding: 4px 10px;
          border-radius: 6px;
        }
        .shift-status {
          padding: 5px 12px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
        }
        
        /* Performance Grid */
        .perf-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .perf-card {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          padding: 24px;
          text-align: center;
          transition: all 0.3s ease;
        }
        .perf-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.08);
          border-color: #cbd5e1;
        }
        .perf-avatar {
          width: 64px;
          height: 64px;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 28px;
          margin: 0 auto 16px;
        }
        .perf-name {
          font-weight: 700;
          color: #0f172a;
          font-size: 16px;
          margin-bottom: 4px;
        }
        .perf-role {
          font-size: 13px;
          font-weight: 600;
          text-transform: capitalize;
          margin-bottom: 20px;
        }
        .perf-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 20px;
        }
        .perf-stat {
          background: #f8fafc;
          padding: 14px 10px;
          border-radius: 12px;
        }
        .perf-stat-value {
          font-size: 22px;
          font-weight: 800;
          margin-bottom: 2px;
        }
        .perf-stat-label {
          font-size: 11px;
          color: #64748b;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .btn-view {
          width: 100%;
          padding: 10px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          transition: all 0.2s;
          min-height: 40px;
        }
        .btn-view:hover {
          border-color: #f97316;
          color: #f97316;
          background: #fff7ed;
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
        }
        .empty-icon {
          font-size: 48px;
          margin-bottom: 12px;
          opacity: 0.5;
        }
        .empty-title {
          font-size: 16px;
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
        .staff-card {
          animation: fadeIn 0.4s ease;
        }
        
        /* Responsive */
        @media (max-width: 1024px) {
          .perf-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        
        @media (max-width: 768px) {
          .staff-header h2 { font-size: 22px; }
          .staff-tabs { gap: 4px; }
          .staff-tab {
            padding: 10px 14px;
            font-size: 13px;
          }
          .form-grid-2,
          .form-grid-3 {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .staff-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          .staff-right {
            width: 100%;
            justify-content: space-between;
          }
          .shift-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          .shift-right {
            width: 100%;
            justify-content: space-between;
          }
          .perf-grid {
            grid-template-columns: 1fr;
          }
        }
        
        @media (max-width: 480px) {
          .staff-card {
            padding: 20px;
          }
          .staff-avatar {
            width: 40px;
            height: 40px;
            font-size: 16px;
          }
          .perf-card {
            padding: 20px;
          }
          .perf-avatar {
            width: 52px;
            height: 52px;
            font-size: 22px;
          }
        }
      `}</style>

      <div className="staff-header">
        <h2>👥 Staff Management</h2>
        <p>Manage your team, schedules, and performance</p>
      </div>

      {/* Tabs */}
      <div className="staff-tabs">
        <button 
          className={`staff-tab ${activeTab === 'staff' ? 'active' : ''}`}
          onClick={() => setActiveTab('staff')}
        >
          <span>👤</span>
          <span>Team</span>
          <span className="tab-badge">{staff.length}</span>
        </button>
        <button 
          className={`staff-tab ${activeTab === 'shifts' ? 'active' : ''}`}
          onClick={() => setActiveTab('shifts')}
        >
          <span>📅</span>
          <span>Shifts</span>
          <span className="tab-badge">{shifts.length}</span>
        </button>
        <button 
          className={`staff-tab ${activeTab === 'performance' ? 'active' : ''}`}
          onClick={() => setActiveTab('performance')}
        >
          <span>📊</span>
          <span>Performance</span>
        </button>
      </div>

      {/* STAFF TAB */}
      {activeTab === 'staff' && (
        <>
          {(isOwner || isManager) && (
            <div className="staff-card">
              <h3 className="card-title">
                <span className="card-title-icon">➕</span>
                {isOwner ? 'Add New Staff Member' : 'Add Chef or Waiter'}
              </h3>
              <form onSubmit={addStaff}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      className="form-input"
                      placeholder="e.g., Ramesh Kumar"
                      value={staffForm.name}
                      onChange={e => setStaffForm({...staffForm, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      className="form-input"
                      type="email"
                      placeholder="staff@restaurant.com"
                      value={staffForm.email}
                      onChange={e => setStaffForm({...staffForm, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password *</label>
                    <input
                      className="form-input"
                      type="password"
                      placeholder="Min 6 characters"
                      value={staffForm.password}
                      onChange={e => setStaffForm({...staffForm, password: e.target.value})}
                      required
                      minLength="6"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role *</label>
                    <select
                      className="form-select"
                      value={staffForm.role}
                      onChange={e => setStaffForm({...staffForm, role: e.target.value})}
                    >
                      {getRoleOptions()}
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label className="form-label">Phone Number</label>
                    <input
                      className="form-input"
                      placeholder="+91XXXXXXXXXX"
                      value={staffForm.phone}
                      onChange={e => setStaffForm({...staffForm, phone: e.target.value})}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-submit">
                  <span>➕</span> Add Staff Member
                </button>
              </form>
            </div>
          )}

          <div className="staff-card">
            <h3 className="card-title">
              <span className="card-title-icon">👥</span>
              Team Members
            </h3>
            {staff.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">👤</span>
                <p className="empty-title">No staff added yet</p>
                <p className="empty-hint">Add your first team member using the form above</p>
              </div>
            ) : (
              <div className="staff-list">
                {staff.map(member => {
                  const config = roleConfig[member.role] || roleConfig.waiter;
                  return (
                    <div key={member._id} className="staff-item">
                      <div className="staff-left">
                        <div 
                          className="staff-avatar" 
                          style={{ background: config.bg, color: config.color }}
                        >
                          {member.name.charAt(0)}
                        </div>
                        <div className="staff-info">
                          <span className="staff-name">{member.name}</span>
                          <div className="staff-meta">
                            <span>📧 {member.email}</span>
                            {member.phone && <span>📱 {member.phone}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="staff-right">
                        <span 
                          className="role-badge" 
                          style={{ background: config.bg, color: config.color }}
                        >
                          <span>{config.icon}</span>
                          {member.role}
                        </span>
                        {isOwner && (
                          <button className="btn-remove" onClick={() => deleteStaff(member._id)}>
                            🗑️ Remove
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* SHIFTS TAB */}
      {activeTab === 'shifts' && (
        <>
          <div className="staff-card">
            <h3 className="card-title">
              <span className="card-title-icon">📅</span>
              Schedule New Shift
            </h3>
            <form onSubmit={createShift}>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Staff Member *</label>
                  <select
                    className="form-select"
                    value={shiftForm.staffId}
                    onChange={e => setShiftForm({...shiftForm, staffId: e.target.value})}
                    required
                  >
                    <option value="">Select staff...</option>
                    {staff.map(s => (
                      <option key={s._id} value={s._id}>{s.name} ({s.role})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input
                    className="form-input"
                    type="date"
                    value={shiftForm.date}
                    onChange={e => setShiftForm({...shiftForm, date: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Shift Role</label>
                  <select
                    className="form-select"
                    value={shiftForm.role}
                    onChange={e => setShiftForm({...shiftForm, role: e.target.value})}
                  >
                    <option value="server">🤵 Server</option>
                    <option value="host">🚪 Host</option>
                    <option value="chef">👨‍🍳 Chef</option>
                    <option value="manager">💼 Manager</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Start Time *</label>
                  <input
                    className="form-input"
                    type="time"
                    value={shiftForm.startTime}
                    onChange={e => setShiftForm({...shiftForm, startTime: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time *</label>
                  <input
                    className="form-input"
                    type="time"
                    value={shiftForm.endTime}
                    onChange={e => setShiftForm({...shiftForm, endTime: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input
                    className="form-input"
                    placeholder="Any special instructions"
                    value={shiftForm.notes}
                    onChange={e => setShiftForm({...shiftForm, notes: e.target.value})}
                  />
                </div>
              </div>
              <button type="submit" className="btn-submit">
                <span>📅</span> Schedule Shift
              </button>
            </form>
          </div>

          <div className="staff-card">
            <h3 className="card-title">
              <span className="card-title-icon">🗓️</span>
              Upcoming Shifts
            </h3>
            {shifts.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">📭</span>
                <p className="empty-title">No shifts scheduled</p>
                <p className="empty-hint">Create your first shift schedule above</p>
              </div>
            ) : (
              <div className="shift-list">
                {shifts.map(shift => {
                  const statusConfig = getShiftStatusConfig(shift.status);
                  const staffConfig = roleConfig[shift.staff?.role] || roleConfig.waiter;
                  return (
                    <div key={shift._id} className="shift-item">
                      <div className="shift-left">
                        <div 
                          className="shift-avatar"
                          style={{ background: staffConfig.bg, color: staffConfig.color }}
                        >
                          {shift.staff?.name?.charAt(0) || '?'}
                        </div>
                        <div className="shift-info">
                          <span className="shift-name">{shift.staff?.name || 'Unknown'}</span>
                          <span className="shift-time">
                            <span>📅</span>
                            {new Date(shift.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                            <span>•</span>
                            <span>🕐</span>
                            {shift.startTime} - {shift.endTime}
                          </span>
                        </div>
                      </div>
                      <div className="shift-right">
                        <span className="shift-role">{shift.role}</span>
                        <span 
                          className="shift-status" 
                          style={{ background: statusConfig.bg, color: statusConfig.color }}
                        >
                          <span>{statusConfig.icon}</span>
                          {statusConfig.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* PERFORMANCE TAB */}
      {activeTab === 'performance' && (
        <div className="staff-card">
          <h3 className="card-title">
            <span className="card-title-icon">📊</span>
            Staff Performance
          </h3>
          {staff.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📊</span>
              <p className="empty-title">No performance data</p>
              <p className="empty-hint">Add staff members to track their performance</p>
            </div>
          ) : (
            <div className="perf-grid">
              {staff.map(member => {
                const config = roleConfig[member.role] || roleConfig.waiter;
                return (
                  <div key={member._id} className="perf-card">
                    <div 
                      className="perf-avatar" 
                      style={{ background: config.bg, color: config.color }}
                    >
                      {member.name.charAt(0)}
                    </div>
                    <div className="perf-name">{member.name}</div>
                    <div className="perf-role" style={{ color: config.color }}>
                      {config.icon} {config.label}
                    </div>
                    
                    <div className="perf-stats">
                      <div className="perf-stat">
                        <div className="perf-stat-value" style={{ color: '#f97316' }}>--</div>
                        <div className="perf-stat-label">Orders</div>
                      </div>
                      <div className="perf-stat">
                        <div className="perf-stat-value" style={{ color: '#3b82f6' }}>--</div>
                        <div className="perf-stat-label">Shifts</div>
                      </div>
                    </div>
                    
                    <button className="btn-view">View Details</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StaffManager;
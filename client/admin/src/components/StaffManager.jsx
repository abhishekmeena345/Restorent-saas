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
      setStaff(res.data.staff);
    } catch (err) {
      console.error('Error fetching staff:', err);
    }
  };

  const fetchShifts = async () => {
    try {
      const res = await API.get('/staff/shifts');
      setShifts(res.data.shifts);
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
      alert('Staff added!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const createShift = async (e) => {
    e.preventDefault();
    try {
      await API.post('/staff/shifts', shiftForm);
      setShiftForm({ staffId: '', date: '', startTime: '09:00', endTime: '17:00', role: 'server', notes: '' });
      fetchShifts();
      alert('Shift scheduled!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const deleteStaff = async (id) => {
    if (!confirm('Remove this staff member?')) return;
    try {
      await API.delete(`/staff/${id}`);
      fetchStaff();
    } catch (err) {
      alert(err.response?.data?.message || 'Error removing staff');
    }
  };

  const roleColors = {
    manager: '#8b5cf6',
    chef: '#f97316',
    waiter: '#10b981'
  };

  const getRoleOptions = () => {
    if (isOwner) {
      return (
        <>
          <option value="waiter">Waiter</option>
          <option value="chef">Chef</option>
          <option value="manager">Manager</option>
        </>
      );
    }
    if (isManager) {
      return (
        <>
          <option value="waiter">Waiter</option>
          <option value="chef">Chef</option>
        </>
      );
    }
    return null;
  };

  if (loading) return <div>Loading staff...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Staff Management</h2>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['staff', 'shifts', 'performance'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: activeTab === tab ? '#f97316' : '#f3f4f6',
              color: activeTab === tab ? 'white' : '#374151',
              fontWeight: activeTab === tab ? '600' : '400',
              textTransform: 'capitalize'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* STAFF TAB */}
      {activeTab === 'staff' && (
        <div>
          {/* SIRF OWNER YA MANAGER KO ADD FORM DIKHEGA */}
          {(isOwner || isManager) && (
            <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>
                {isOwner ? 'Add New Staff (Manager/Chef/Waiter)' : 'Add Chef/Waiter'}
              </h3>
              <form onSubmit={addStaff}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <input
                    className="form-input"
                    placeholder="Full Name"
                    value={staffForm.name}
                    onChange={e => setStaffForm({...staffForm, name: e.target.value})}
                    required
                  />
                  <input
                    className="form-input"
                    type="email"
                    placeholder="Email"
                    value={staffForm.email}
                    onChange={e => setStaffForm({...staffForm, email: e.target.value})}
                    required
                  />
                  <input
                    className="form-input"
                    type="password"
                    placeholder="Password"
                    value={staffForm.password}
                    onChange={e => setStaffForm({...staffForm, password: e.target.value})}
                    required
                    minLength="6"
                  />
                  <select
                    className="form-input"
                    value={staffForm.role}
                    onChange={e => setStaffForm({...staffForm, role: e.target.value})}
                  >
                    {getRoleOptions()}
                  </select>
                  <input
                    className="form-input"
                    placeholder="Phone Number"
                    value={staffForm.phone}
                    onChange={e => setStaffForm({...staffForm, phone: e.target.value})}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '10px 24px' }}>
                  Add Staff
                </button>
              </form>
            </div>
          )}

          {/* Staff List */}
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Team Members</h3>
            {staff.length === 0 ? (
              <p style={{ color: '#6b7280' }}>No staff added yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {staff.map(member => (
                  <div key={member._id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: roleColors[member.role] + '20',
                        color: roleColors[member.role],
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: '700',
                        fontSize: '16px'
                      }}>
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600' }}>{member.name}</div>
                        <div style={{ fontSize: '13px', color: '#6b7280' }}>
                          {member.email} • {member.phone}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        background: roleColors[member.role] + '20',
                        color: roleColors[member.role],
                        textTransform: 'capitalize'
                      }}>
                        {member.role}
                      </span>
                      {/* SIRF OWNER KO DELETE BUTTON DIKHEGA */}
                      {isOwner && (
                        <button
                          onClick={() => deleteStaff(member._id)}
                          style={{
                            padding: '6px 12px',
                            border: '1px solid #ef4444',
                            background: 'white',
                            color: '#ef4444',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px'
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SHIFTS TAB */}
      {activeTab === 'shifts' && (
        <div>
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Schedule Shift</h3>
            <form onSubmit={createShift}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <select
                  className="form-input"
                  value={shiftForm.staffId}
                  onChange={e => setShiftForm({...shiftForm, staffId: e.target.value})}
                  required
                >
                  <option value="">Select Staff</option>
                  {staff.map(s => (
                    <option key={s._id} value={s._id}>{s.name} ({s.role})</option>
                  ))}
                </select>
                <input
                  className="form-input"
                  type="date"
                  value={shiftForm.date}
                  onChange={e => setShiftForm({...shiftForm, date: e.target.value})}
                  required
                />
                <select
                  className="form-input"
                  value={shiftForm.role}
                  onChange={e => setShiftForm({...shiftForm, role: e.target.value})}
                >
                  <option value="server">Server</option>
                  <option value="host">Host</option>
                  <option value="chef">Chef</option>
                  <option value="manager">Manager</option>
                </select>
                <input
                  className="form-input"
                  type="time"
                  value={shiftForm.startTime}
                  onChange={e => setShiftForm({...shiftForm, startTime: e.target.value})}
                  required
                />
                <input
                  className="form-input"
                  type="time"
                  value={shiftForm.endTime}
                  onChange={e => setShiftForm({...shiftForm, endTime: e.target.value})}
                  required
                />
                <input
                  className="form-input"
                  placeholder="Notes (optional)"
                  value={shiftForm.notes}
                  onChange={e => setShiftForm({...shiftForm, notes: e.target.value})}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '10px 24px' }}>
                Schedule Shift
              </button>
            </form>
          </div>

          <div style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Upcoming Shifts</h3>
            {shifts.length === 0 ? (
              <p style={{ color: '#6b7280' }}>No shifts scheduled.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {shifts.map(shift => (
                  <div key={shift._id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 16px',
                    background: '#f9fafb',
                    borderRadius: '8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: roleColors[shift.staff?.role] + '20',
                        color: roleColors[shift.staff?.role],
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: '700',
                        fontSize: '14px'
                      }}>
                        {shift.staff?.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '14px' }}>
                          {shift.staff?.name || 'Unknown'}
                        </div>
                        <div style={{ fontSize: '13px', color: '#6b7280' }}>
                          {new Date(shift.date).toLocaleDateString()} • {shift.startTime} - {shift.endTime}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        background: shift.status === 'scheduled' ? '#dbeafe' : '#d1fae5',
                        color: shift.status === 'scheduled' ? '#2563eb' : '#059669',
                        textTransform: 'capitalize'
                      }}>
                        {shift.status}
                      </span>
                      <span style={{ fontSize: '13px', color: '#6b7280', textTransform: 'capitalize' }}>
                        {shift.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PERFORMANCE TAB */}
      {activeTab === 'performance' && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Staff Performance</h3>
          {staff.length === 0 ? (
            <p style={{ color: '#6b7280' }}>No staff data available.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              {staff.map(member => (
                <div key={member._id} style={{
                  padding: '20px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: roleColors[member.role] + '20',
                    color: roleColors[member.role],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '24px',
                    margin: '0 auto 12px'
                  }}>
                    {member.name.charAt(0)}
                  </div>
                  <h4 style={{ fontWeight: '600', marginBottom: '4px' }}>{member.name}</h4>
                  <p style={{ fontSize: '13px', color: '#6b7280', textTransform: 'capitalize', marginBottom: '16px' }}>
                    {member.role}
                  </p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                    <div style={{ background: '#f9fafb', padding: '10px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#f97316' }}>--</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>Orders</div>
                    </div>
                    <div style={{ background: '#f9fafb', padding: '10px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#3b82f6' }}>--</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>Shifts</div>
                    </div>
                  </div>
                  
                  <button
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #e5e7eb',
                      background: 'white',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      color: '#374151'
                    }}
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StaffManager;
import { useState } from 'react';
import axios from 'axios';

const KDSLogin = ({ onLogin }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await axios.post('https://restorent-saas.onrender.com/api/auth/login', formData);
      
      // Check if role is chef, manager, or owner
      const role = res.data.user.role;
      if (!['chef', 'manager', 'owner'].includes(role)) {
        setError('Only kitchen staff can access KDS');
        setIsLoading(false);
        return;
      }
      
      onLogin(res.data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="kds-login">
      <div className="login-box">
        <h1 className="login-title">🍽️ KDS Login</h1>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '24px' }}>
          Kitchen Display System
        </p>
        
        {error && (
          <div style={{
            background: '#fee2e2',
            color: '#dc2626',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '16px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            className="login-input"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          
          <input
            className="login-input"
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
          
          <button type="submit" className="login-btn" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Enter Kitchen'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default KDSLogin;
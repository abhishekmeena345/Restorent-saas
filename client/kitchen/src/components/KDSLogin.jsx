import { useState } from 'react';
import axios from 'axios';

const KDSLogin = ({ onLogin }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await axios.post('https://restorent-saas.onrender.com/api/auth/login', formData);
      
      const role = res.data.user.role;
      if (!['chef', 'manager', 'owner'].includes(role)) {
        setError('Only kitchen staff can access KDS');
        setIsLoading(false);
        return;
      }
      
      onLogin(res.data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="kds-login">
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        .kds-login {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          position: relative;
          overflow: hidden;
        }
        
        /* Background decoration */
        .kds-login::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle at 30% 20%, rgba(249, 115, 22, 0.08) 0%, transparent 50%),
                      radial-gradient(circle at 70% 80%, rgba(251, 191, 36, 0.05) 0%, transparent 50%);
          pointer-events: none;
        }
        
        .login-box {
          background: rgba(30, 41, 59, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          padding: 48px;
          width: 100%;
          max-width: 420px;
          box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5);
          position: relative;
          z-index: 1;
          animation: boxSlide 0.6s ease;
        }
        
        @keyframes boxSlide {
          from { opacity: 0; transform: translateY(30px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        
        /* Logo Section */
        .login-logo {
          text-align: center;
          margin-bottom: 32px;
        }
        .login-logo-icon {
          font-size: 64px;
          margin-bottom: 16px;
          display: block;
          animation: flame 2s ease-in-out infinite;
        }
        @keyframes flame {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 20px rgba(249, 115, 22, 0.3)); }
          50% { transform: scale(1.1); filter: drop-shadow(0 0 30px rgba(249, 115, 22, 0.5)); }
        }
        .login-title {
          font-size: 28px;
          font-weight: 800;
          color: white;
          margin: 0 0 4px 0;
          letter-spacing: -0.5px;
          background: linear-gradient(135deg, #f97316 0%, #fbbf24 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .login-subtitle {
          font-size: 14px;
          color: #64748b;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 2px;
        }
        
        /* Error Alert */
        .login-error {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.1) 100%);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          padding: 14px 16px;
          border-radius: 12px;
          margin-bottom: 24px;
          font-size: 14px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
          animation: shake 0.5s ease;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-5px); }
          40%, 80% { transform: translateX(5px); }
        }
        .error-icon {
          font-size: 18px;
          flex-shrink: 0;
        }
        
        /* Form */
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .input-group {
          position: relative;
        }
        .login-input {
          width: 100%;
          padding: 14px 16px 14px 48px;
          background: rgba(15, 23, 42, 0.6);
          border: 2px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          color: white;
          font-size: 15px;
          font-weight: 500;
          transition: all 0.3s;
          min-height: 52px;
        }
        .login-input::placeholder {
          color: #64748b;
          font-weight: 400;
        }
        .login-input:focus {
          outline: none;
          border-color: #f97316;
          background: rgba(15, 23, 42, 0.8);
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .input-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 18px;
          color: #64748b;
          pointer-events: none;
          transition: color 0.3s;
        }
        .input-group:focus-within .input-icon {
          color: #f97316;
        }
        
        /* Password Toggle */
        .password-toggle {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          font-size: 18px;
          padding: 4px;
          transition: color 0.2s;
        }
        .password-toggle:hover {
          color: #f97316;
        }
        
        /* Submit Button */
        .login-btn {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          margin-top: 8px;
          min-height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          box-shadow: 0 4px 15px rgba(249, 115, 22, 0.3);
          letter-spacing: 0.5px;
        }
        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(249, 115, 22, 0.4);
        }
        .login-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .login-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        .btn-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        /* Footer */
        .login-footer {
          margin-top: 32px;
          text-align: center;
          padding-top: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }
        .login-footer p {
          font-size: 13px;
          color: #475569;
          font-weight: 500;
        }
        .login-footer .brand {
          color: #f97316;
          font-weight: 700;
        }
        
        /* Responsive */
        @media (max-width: 480px) {
          .kds-login {
            padding: 16px;
            align-items: flex-end;
          }
          .login-box {
            padding: 32px 24px;
            border-radius: 20px 20px 0 0;
            max-width: 100%;
            animation: slideUpMobile 0.4s ease;
          }
          @keyframes slideUpMobile {
            from { transform: translateY(100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          .login-logo-icon {
            font-size: 48px;
          }
          .login-title {
            font-size: 24px;
          }
          .login-box {
            padding: 32px 24px;
          }
        }
        
        @media (max-height: 700px) {
          .kds-login {
            align-items: flex-start;
            padding-top: 40px;
          }
        }
      `}</style>

      <div className="login-box">
        <div className="login-logo">
          <span className="login-logo-icon">🔥</span>
          <h1 className="login-title">KDS Login</h1>
          <p className="login-subtitle">Kitchen Display System</p>
        </div>
        
        {error && (
          <div className="login-error">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <span className="input-icon">📧</span>
            <input
              className="login-input"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              autoFocus
            />
          </div>
          
          <div className="input-group">
            <span className="input-icon">🔒</span>
            <input
              className="login-input"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
            <button 
              type="button" 
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          
          <button type="submit" className="login-btn" disabled={isLoading}>
            {isLoading ? (
              <>
                <div className="btn-spinner"></div>
                Logging in...
              </>
            ) : (
              <>
                <span>👨‍🍳</span>
                Enter Kitchen
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>Powered by <span className="brand">DineSync</span></p>
        </div>
      </div>
    </div>
  );
};

export default KDSLogin;
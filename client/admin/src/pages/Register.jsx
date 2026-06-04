import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    restaurantName: '',
    subdomain: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h1 className="form-title">Start Your Journey 🚀</h1>
      <p className="form-subtitle">Create your restaurant account</p>

      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Your Name</label>
          <input className="form-input" type="text" name="name" 
            value={formData.name} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" name="email" 
            value={formData.email} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" name="password" 
            value={formData.password} onChange={handleChange} required minLength="6" />
        </div>

        <div className="form-group">
          <label className="form-label">Restaurant Name</label>
          <input className="form-input" type="text" name="restaurantName" 
            value={formData.restaurantName} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label className="form-label">Subdomain (e.g., sharmaji)</label>
          <input className="form-input" type="text" name="subdomain" 
            value={formData.subdomain} onChange={handleChange} required 
            placeholder="sharmaji" />
        </div>

        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input className="form-input" type="tel" name="phone" 
            value={formData.phone} onChange={handleChange} required />
        </div>

        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'Creating...' : 'Create Account'}
        </button>
      </form>

      <p className="link-text">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;
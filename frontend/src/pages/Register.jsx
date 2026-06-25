import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const data = await register(formData);
      if (data?.user?.role) {
        navigate(`/dashboard/${data.user.role}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container container d-flex justify-center align-center">
      <div className="card auth-card">
        <h2 className="text-center mb-lg">Create an Account</h2>
        
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input 
              type="text" 
              name="name"
              className="form-input" 
              required
              value={formData.name}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              type="email" 
              name="email"
              className="form-input" 
              required
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              name="password"
              className="form-input" 
              required
              minLength="6"
              value={formData.password}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input 
              type="password" 
              name="confirmPassword"
              className="form-input" 
              required
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">I want to:</label>
            <div className="d-flex gap-md mt-sm">
              <label className="d-flex align-center gap-xs cursor-pointer">
                <input 
                  type="radio" 
                  name="role" 
                  value="customer" 
                  checked={formData.role === 'customer'} 
                  onChange={handleChange} 
                />
                Book Services
              </label>
              <label className="d-flex align-center gap-xs cursor-pointer">
                <input 
                  type="radio" 
                  name="role" 
                  value="owner" 
                  checked={formData.role === 'owner'} 
                  onChange={handleChange} 
                />
                List my Salon
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 mt-md" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center mt-md text-muted">
          Already have an account? <Link to="/login" className="font-semibold">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

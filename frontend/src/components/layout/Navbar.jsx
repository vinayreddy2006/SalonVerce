import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../utils/api';
import { Scissors, User, LogOut, Sun, Moon, Bell, Check, Menu } from 'lucide-react';
import './Navbar.css';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout, notifications, fetchNotifications } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    // Dropdown logic removed since we navigate directly
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  return (
    <nav className="navbar">
      <div className="container navbar-container" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {user ? (
          <div className="d-flex align-center gap-sm">
            <button className="btn-icon d-md-none" onClick={toggleSidebar}>
              <Menu size={24} />
            </button>
            <span className="font-semibold text-muted d-none d-md-block">Dashboard</span>
          </div>
        ) : (
          <Link to="/" className="navbar-logo d-flex align-center gap-sm">
            <Scissors className="logo-icon" />
            <span className="font-bold">SalonVerse</span>
          </Link>
        )}
        <div className="navbar-links d-flex align-center gap-md ml-auto">
          {!user && <Link to="/salons" className="nav-link">Salons</Link>}
          <Link to="/ai-assistant" className="nav-link">AI Assistant</Link>
          
          <button onClick={toggleTheme} className="theme-toggle-btn d-flex align-center justify-center">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {user ? (
            <div className="user-menu d-flex align-center gap-md">
              <Link to="/notifications" className="notification-btn" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Bell size={20} />
                {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
              </Link>
              <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--color-border)' }}></div>
              <button onClick={handleLogout} className="btn-icon text-muted hover-text-danger d-flex align-center justify-center">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="auth-links d-flex gap-sm">
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

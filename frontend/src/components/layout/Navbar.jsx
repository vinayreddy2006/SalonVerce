import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../utils/api';
import { Scissors, User, LogOut, Sun, Moon, Bell, Check } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, notifications, fetchNotifications } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo d-flex align-center gap-sm">
          <Scissors className="logo-icon" />
          <span className="font-bold">SalonVerse</span>
        </Link>
        <div className="navbar-links d-flex align-center gap-md">
          <Link to="/salons" className="nav-link">Salons</Link>
          <Link to="/ai-assistant" className="nav-link">AI Assistant</Link>
          
          <button onClick={toggleTheme} className="theme-toggle-btn d-flex align-center justify-center">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {user ? (
            <div className="user-menu d-flex align-center gap-md">
              <div className="notification-wrapper" ref={dropdownRef}>
                <button 
                  className="notification-btn"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <Bell size={20} />
                  {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                </button>
                
                {showNotifications && (
                  <div className="notification-dropdown card">
                    <div className="d-flex justify-between align-center mb-sm border-b pb-xs">
                      <h3 className="text-sm m-0">Notifications</h3>
                      {unreadCount > 0 && (
                        <button className="btn-link text-xs text-primary" onClick={markAllAsRead}>
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="notification-list">
                      {notifications?.length > 0 ? (
                        notifications.map(notif => (
                          <div key={notif._id} className={`notification-item ${!notif.isRead ? 'unread' : ''}`}>
                            <div className="notification-content">
                              <p className="font-medium text-sm">{notif.title}</p>
                              <p className="text-muted text-xs mt-xs">{notif.message}</p>
                            </div>
                            {!notif.isRead && (
                              <button className="btn-icon text-success" onClick={() => markAsRead(notif._id)} title="Mark as read">
                                <Check size={14} />
                              </button>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-muted text-sm text-center py-md">No notifications</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link to={`/dashboard/${user?.role}`} className="nav-link d-flex align-center gap-xs">
                <User size={18} /> Dashboard
              </Link>
              <button onClick={handleLogout} className="btn btn-outline d-flex align-center gap-xs">
                <LogOut size={16} /> Logout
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

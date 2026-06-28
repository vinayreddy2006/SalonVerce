import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Home, Calendar, Bell, Heart, User, Sparkles, LayoutDashboard, Store, Scissors, Users, BarChart3, Clock, Settings, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import './DashboardLayout.css';

const Sidebar = ({ isMobileOpen, closeMobile, isCollapsed, toggleCollapse }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const customerLinks = [
    { name: 'Home', path: '/', icon: <Home size={18} /> },
    { name: 'Bookings', path: '/dashboard/customer', icon: <Calendar size={18} /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell size={18} /> },
    { name: 'AI Assistant', path: '/ai-assistant', icon: <Sparkles size={18} /> },
  ];

  const ownerLinks = [
    { name: 'Dashboard', path: '/dashboard/owner', icon: <LayoutDashboard size={18} /> },
    { name: 'My Salons', path: '/dashboard/owner/salons', icon: <Store size={18} /> },
    { name: 'Bookings', path: '/dashboard/owner/bookings', icon: <Calendar size={18} /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell size={18} /> },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/dashboard/admin', icon: <LayoutDashboard size={18} /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell size={18} /> },
  ];

  let links = [];
  if (user?.role === 'customer') links = customerLinks;
  else if (user?.role === 'owner') links = ownerLinks;
  else if (user?.role === 'admin') links = adminLinks;

  return (
    <>
      <div className={`sidebar-overlay ${isMobileOpen ? 'show' : ''}`} onClick={closeMobile}></div>
      <aside className={`sidebar bg-surface ${isMobileOpen ? 'mobile-open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
        <div className={`sidebar-header border-b d-flex flex-column position-relative`} style={{ padding: '28px 20px', gap: '24px' }}>
          
          {/* Logo & Toggle Button Row */}
          <div className="d-flex align-center justify-between w-full">
            <div className={`d-flex align-center ${isCollapsed ? 'justify-center w-full' : 'gap-sm'}`}>
              <Scissors className="text-primary logo-icon-spin shrink-0" size={isCollapsed ? 28 : 24} />
              {!isCollapsed && <span className="font-bold text-lg text-primary tracking-tight">SalonVerse</span>}
            </div>
            
            {!isCollapsed && (
              <button onClick={toggleCollapse} className="sidebar-toggle-btn d-none d-md-flex align-center justify-center shrink-0">
                <ChevronLeft size={16} />
              </button>
            )}
          </div>

          {/* Toggle Button for Collapsed State */}
          {isCollapsed && (
            <div className="d-flex justify-center w-full mt-xs">
              <button onClick={toggleCollapse} className="sidebar-toggle-btn d-none d-md-flex align-center justify-center shrink-0">
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* User Profile Card */}
          {!isCollapsed && (
            <div className="d-flex align-center gap-sm p-sm bg-background border rounded-lg shadow-sm transition hover-bg-surface w-full">
              <div className="avatar bg-primary-light text-primary d-flex align-center justify-center font-bold shrink-0" style={{ width: 40, height: 40, borderRadius: '50%', fontSize: '1.2rem' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 overflow-hidden d-flex flex-column justify-center">
                <h4 className="m-0 text-sm font-bold text-main truncate leading-tight">{user?.name}</h4>
                <p className="m-0 text-xs text-muted truncate capitalize mt-xs font-medium">{user?.role}</p>
              </div>
            </div>
          )}
          {isCollapsed && (
             <div className="avatar bg-primary-light text-primary d-flex align-center justify-center font-bold mx-auto shrink-0" style={{ width: 36, height: 36, borderRadius: '50%' }} title={user?.name}>
               {user?.name?.charAt(0).toUpperCase()}
             </div>
          )}
        </div>
        <div className="sidebar-nav" style={{ padding: '24px 20px' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {links.map((link, idx) => (
              <li key={idx} className="mb-xs">
                <NavLink 
                  to={link.path} 
                  end={true}
                  className={({ isActive }) => `sidebar-link d-flex align-center ${isCollapsed ? 'justify-center' : ''} ${isActive ? 'active' : ''}`}
                  style={isCollapsed ? { padding: '12px' } : { padding: '14px 16px', gap: '14px' }}
                  onClick={closeMobile}
                  title={isCollapsed ? link.name : ''}
                >
                  {link.icon}
                  {!isCollapsed && <span>{link.name}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="sidebar-footer border-t mt-auto" style={{ padding: '24px 20px' }}>
          <button onClick={handleLogout} className={`btn btn-outline w-full d-flex align-center justify-center ${isCollapsed ? 'p-sm' : 'gap-sm p-sm'} text-danger border-danger hover-bg-danger`} title={isCollapsed ? 'Logout' : ''}>
            <LogOut size={16} /> {!isCollapsed && "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

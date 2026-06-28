import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, Check, Trash2, Search, Filter, Calendar, Info, ShieldAlert, ArrowRight, Eye, RefreshCw, XCircle } from 'lucide-react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const NotificationCenter = () => {
  const { notifications, fetchNotifications } = useAuth();
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [sortOrder, setSortOrder] = useState('newest'); // newest, oldest
  const [search, setSearch] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();

  const handleMarkAsRead = async (id, link) => {
    try {
      await api.put(`/notifications/${id}/read`);
      await fetchNotifications();
      if (link) navigate(link);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      try {
        await api.delete('/notifications/clear-all');
        fetchNotifications();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchNotifications();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const clearFilters = () => {
    setFilter('all');
    setSearch('');
    setSortOrder('newest');
  };

  const filteredNotifications = notifications?.filter(n => {
    if (filter === 'unread' && n.isRead) return false;
    if (filter === 'read' && !n.isRead) return false;
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.message.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  const getRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const getNotificationIcon = (type) => {
    switch(type) {
      case 'booking': return <Calendar size={20} className="text-primary" />;
      case 'salon': return <Bell size={20} className="text-success" />;
      case 'system': return <ShieldAlert size={20} className="text-warning" />;
      default: return <Info size={20} className="text-info" />;
    }
  };

  return (
    <div className="container py-lg">
      <div className="d-flex justify-between align-center mb-md flex-wrap gap-md">
        <h1 className="text-xl m-0 d-flex align-center gap-sm">
          <Bell className="text-primary" /> Notification Center
        </h1>
        <div className="d-flex gap-sm flex-wrap">
          <button onClick={handleMarkAllRead} className="btn btn-outline btn-sm">
            <Check size={16} /> Mark All Read
          </button>
          <button onClick={handleClearAll} className="btn btn-outline btn-sm text-danger border-danger">
            <Trash2 size={16} /> Clear All
          </button>
        </div>
      </div>

      <div className="card mb-lg p-sm bg-surface shadow-sm d-flex flex-column flex-md-row gap-sm align-center border" style={{ borderRadius: 'var(--radius-xl)' }}>
        {/* Search Input */}
        <div className="flex-1 w-full" style={{ position: 'relative' }}>
          <Search size={18} className="text-muted" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          <input 
            type="text" 
            placeholder="Search notifications..." 
            className="input w-full m-0 bg-transparent border-none font-medium" 
            style={{ paddingLeft: '44px', height: '48px', fontSize: '0.95rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Separator on desktop */}
        <div className="d-none d-md-block h-full" style={{ width: '1px', backgroundColor: 'var(--color-border)', height: '32px' }}></div>

        {/* Filters and Actions */}
        <div className="d-flex align-center justify-between justify-md-end w-full w-md-auto gap-sm shrink-0 px-xs">
          <div className="d-flex align-center gap-xs bg-background p-xs border rounded-md transition hover-bg-surface">
            <Filter size={16} className="text-muted ml-xs" />
            <select className="input m-0 border-none bg-transparent font-medium text-main" style={{ height: '36px', padding: '0 8px', fontSize: '0.9rem', cursor: 'pointer' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>

          <div className="d-flex align-center gap-xs bg-background p-xs border rounded-md transition hover-bg-surface">
            <select className="input m-0 border-none bg-transparent font-medium text-main" style={{ height: '36px', padding: '0 8px', fontSize: '0.9rem', cursor: 'pointer' }} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <button onClick={handleRefresh} className="btn-icon bg-background border rounded-md text-muted hover-text-primary transition shadow-sm d-flex align-center justify-center" style={{ width: '44px', height: '44px' }} title="Refresh">
            <RefreshCw size={18} className={isRefreshing ? 'logo-icon-spin' : ''} />
          </button>
          
          {(search || filter !== 'all' || sortOrder !== 'newest') && (
            <button onClick={clearFilters} className="btn-icon bg-danger-light text-danger border border-danger rounded-md shadow-sm d-flex align-center justify-center transition hover-bg-danger hover-text-white" style={{ width: '44px', height: '44px' }} title="Clear Filters">
              <XCircle size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="card p-0">
        {filteredNotifications?.length > 0 ? (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {filteredNotifications.map(notif => (
              <li 
                key={notif._id} 
                className={`p-md border-b d-flex gap-md transition hover-bg-surface ${!notif.isRead ? 'bg-primary-light' : 'bg-background'}`}
                style={{ 
                  borderLeft: !notif.isRead ? '4px solid var(--color-primary)' : '4px solid transparent',
                  cursor: notif.link ? 'pointer' : 'default'
                }}
                onClick={() => notif.link && handleMarkAsRead(notif._id, notif.link)}
              >
                <div className="shrink-0 mt-xs p-xs bg-surface rounded-full d-flex align-center justify-center border shadow-sm">
                  {getNotificationIcon(notif.type || 'system')}
                </div>
                
                <div className="flex-1">
                  <div className="d-flex justify-between align-start gap-md mb-xs">
                    <div className="d-flex align-center gap-sm">
                      <h4 className="m-0 text-md font-semibold text-main">{notif.title}</h4>
                      {!notif.isRead && <span className="badge badge-primary text-xs px-xs py-0">New</span>}
                    </div>
                    <small className="text-muted shrink-0 font-medium" style={{ fontSize: '0.8rem' }}>
                      {getRelativeTime(notif.createdAt)}
                    </small>
                  </div>
                  <p className="text-muted m-0 text-sm mb-md line-height-relaxed">{notif.message}</p>
                  
                  <div className="d-flex gap-sm align-center">
                    {notif.link && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleMarkAsRead(notif._id, notif.link); }}
                        className="btn btn-sm btn-primary d-flex align-center gap-xs px-sm"
                      >
                        <Eye size={14} /> View Details
                      </button>
                    )}
                    
                    {!notif.isRead && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleMarkAsRead(notif._id); }}
                        className="btn btn-sm btn-outline text-primary border-primary hover-bg-primary hover-text-white d-flex align-center gap-xs px-sm"
                      >
                        <Check size={14} /> Mark as Read
                      </button>
                    )}
                    
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(notif._id); }}
                      className="btn btn-sm btn-outline text-danger border-danger hover-bg-danger d-flex align-center gap-xs px-sm ml-auto"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-xl">
            <Bell size={48} className="text-muted mb-md opacity-50" />
            <h3 className="text-lg text-muted">No notifications found</h3>
            <p className="text-muted text-sm">You're all caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationCenter;

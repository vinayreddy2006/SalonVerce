import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/ui/Spinner';
import { Building2, Calendar, CheckCircle, Clock, Plus, IndianRupee, Store, Bell, BarChart3, ChevronRight } from 'lucide-react';
import './Dashboard.css';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [salons, setSalons] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [salonsRes, bookingsRes] = await Promise.all([
          api.get('/salons/me'),
          api.get('/bookings')
        ]);
        setSalons(salonsRes.data.data);
        setBookings(bookingsRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchData();
      const interval = setInterval(fetchData, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  if (loading) return <Spinner />;

  // Calculate stats
  const totalBookings = bookings.length;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  
  const todaysBookings = bookings.filter(b => {
    const bDate = new Date(b.date);
    return bDate >= startOfToday && bDate <= endOfToday;
  }).length;

  const pendingRequests = bookings.filter(b => b.status === 'Pending').length;
  const completedAppointments = bookings.filter(b => b.status === 'Completed').length;
  
  const totalRevenue = bookings
    .filter(b => b.status === 'Completed')
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  return (
    <div className="page-container container">
      {/* 6. Dashboard Header with breadcrumbs and greeting */}
      <div className="dashboard-header mb-xl d-flex justify-between align-center border-b pb-md">
        <div>
          <div className="text-muted text-sm d-flex align-center gap-xs mb-xs">
            <Link to="/dashboard/owner" className="hover-text-primary">Dashboard</Link>
            <ChevronRight size={14} /> <span>Overview</span>
          </div>
          <h1 className="mb-xs">Business Overview</h1>
          <p className="text-muted">Welcome back, {user?.name}</p>
        </div>
      </div>

      {salons.length === 0 && (
        <div className="card text-center mb-xl p-3xl bg-primary-light text-white" style={{ borderRadius: 'var(--radius-lg)' }}>
          <Building2 size={48} className="mb-md mx-auto" />
          <h2 className="mb-sm text-white">You haven't registered a salon yet.</h2>
          <p className="mb-lg opacity-90">Start by registering your salon to receive bookings and manage your business.</p>
          <Link to="/dashboard/owner/salon/new" className="btn btn-surface text-primary font-bold d-inline-flex align-center justify-center gap-sm" style={{ backgroundColor: 'white' }}>
            <Plus size={20} /> Register Your Salon
          </Link>
        </div>
      )}

      <h2 className="mb-md">Quick Actions</h2>
      <div className="dashboard-grid mb-xl" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--space-md)' }}>
        <Link to="/dashboard/owner/salon/new" className="card hover-shadow d-flex flex-column align-center justify-center p-lg text-center transition">
          <div className="avatar bg-primary-light text-primary mb-sm d-flex align-center justify-center" style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(249, 115, 22, 0.1)' }}>
            <Plus size={24} />
          </div>
          <span className="font-semibold text-main">Add Salon</span>
        </Link>
        <Link to="/dashboard/owner/salons" className="card hover-shadow d-flex flex-column align-center justify-center p-lg text-center transition">
          <div className="avatar mb-sm d-flex align-center justify-center" style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb' }}>
            <Store size={24} />
          </div>
          <span className="font-semibold text-main">Manage Salons</span>
        </Link>
        <Link to="/dashboard/owner/bookings" className="card hover-shadow d-flex flex-column align-center justify-center p-lg text-center transition">
          <div className="avatar mb-sm d-flex align-center justify-center" style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <Calendar size={24} />
          </div>
          <span className="font-semibold text-main">View Bookings</span>
        </Link>
        <Link to="/notifications" className="card hover-shadow d-flex flex-column align-center justify-center p-lg text-center transition">
          <div className="avatar mb-sm d-flex align-center justify-center" style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <Bell size={24} />
          </div>
          <span className="font-semibold text-main">Notifications</span>
        </Link>
        <div className="card hover-shadow d-flex flex-column align-center justify-center p-lg text-center transition" style={{ cursor: 'pointer' }} onClick={() => alert('Analytics coming soon!')}>
          <div className="avatar mb-sm d-flex align-center justify-center" style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
            <BarChart3 size={24} />
          </div>
          <span className="font-semibold text-main">Analytics</span>
        </div>
      </div>

      <h2 className="mb-md">Statistics Overview</h2>
      <div className="dashboard-grid mb-xl" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <div className="card dashboard-stats p-lg d-flex flex-column justify-between h-100">
          <div className="d-flex align-center justify-between mb-md">
            <span className="text-muted font-medium">Total Bookings</span>
            <div className="p-xs rounded bg-surface border"><Calendar size={18} className="text-primary"/></div>
          </div>
          <div className="stat-value text-3xl font-bold">{totalBookings}</div>
        </div>
        <div className="card dashboard-stats p-lg d-flex flex-column justify-between h-100">
          <div className="d-flex align-center justify-between mb-md">
            <span className="text-muted font-medium">Today's Bookings</span>
            <div className="p-xs rounded bg-surface border"><Clock size={18} className="text-primary"/></div>
          </div>
          <div className="stat-value text-3xl font-bold">{todaysBookings}</div>
        </div>
        <div className="card dashboard-stats p-lg d-flex flex-column justify-between h-100">
          <div className="d-flex align-center justify-between mb-md">
            <span className="text-muted font-medium text-warning">Pending Requests</span>
            <div className="p-xs rounded" style={{ background: 'rgba(245, 158, 11, 0.1)' }}><Clock size={18} className="text-warning"/></div>
          </div>
          <div className="stat-value text-3xl font-bold">{pendingRequests}</div>
        </div>
        <div className="card dashboard-stats p-lg d-flex flex-column justify-between h-100">
          <div className="d-flex align-center justify-between mb-md">
            <span className="text-muted font-medium">Total Revenue</span>
            <div className="p-xs rounded" style={{ background: 'rgba(16, 185, 129, 0.1)' }}><IndianRupee size={18} className="text-success"/></div>
          </div>
          <div className="stat-value text-3xl font-bold">₹{totalRevenue}</div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;

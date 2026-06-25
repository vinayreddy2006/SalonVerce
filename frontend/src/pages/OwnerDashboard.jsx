import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/ui/Spinner';
import { Building2, Calendar, CheckCircle, Clock, Plus, IndianRupee } from 'lucide-react';
import './Dashboard.css';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [salons, setSalons] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    if (user) {
      fetchData();
      
      // Auto-refresh for live demo synchronization
      const interval = setInterval(fetchData, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await api.put(`/bookings/${bookingId}`, { status: newStatus });
      fetchData(); // Refresh to get updated stats
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Spinner />;

  // Empty State: No salons registered
  if (salons.length === 0) {
    return (
      <div className="page-container container py-3xl d-flex justify-center align-center">
        <div className="card text-center" style={{ maxWidth: '500px', width: '100%' }}>
          <Building2 size={48} className="text-muted mb-md mx-auto" />
          <h2 className="mb-sm">You haven't registered a salon yet.</h2>
          <p className="text-muted mb-lg">Start by registering your salon to receive bookings and manage your business.</p>
          <Link to="/dashboard/owner/salon/new" className="btn btn-primary btn-lg d-flex align-center justify-center gap-sm">
            <Plus size={20} /> Register Your Salon
          </Link>
        </div>
      </div>
    );
  }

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
  
  // Calculate Revenue (Only for completed bookings)
  const totalRevenue = bookings
    .filter(b => b.status === 'Completed')
    .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

  return (
    <div className="page-container container">
      <div className="dashboard-header mb-xl d-flex justify-between align-center">
        <div>
          <h1>Partner Dashboard</h1>
          <p className="text-muted">Welcome back, {user?.name}</p>
        </div>
        <Link to="/dashboard/owner/salon/new" className="btn btn-primary d-flex align-center gap-xs">
          <Plus size={16} /> Add Another Salon
        </Link>
      </div>

      <div className="mb-xl">
        <h2 className="mb-md">My Salons</h2>
        <div className="grid-stats">
          {salons.map(salon => (
            <div key={salon._id} className="card d-flex justify-between align-center">
              <div>
                <h3 className="mb-xs">{salon.name}</h3>
                <p className="text-muted text-sm">{salon.address?.city}</p>
                {salon.status === 'approved' && (
                  <div className="mt-sm">
                    <Link to={`/dashboard/owner/salon/${salon._id}/services`} className="text-primary text-sm font-medium hover-underline">Manage Services</Link>
                  </div>
                )}
              </div>
              <span className={`status-badge status-${salon.status}`}>
                {salon.status === 'pending' ? 'Under Review' : salon.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {salons.some(s => s.status === 'approved') && (
        <>
          <h2 className="mb-md">Business Overview</h2>
          <div className="dashboard-grid mb-xl" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <div className="card dashboard-stats">
              <div className="text-muted text-sm d-flex align-center gap-xs mb-xs"><Calendar size={16}/> Total Bookings</div>
              <div className="stat-value">{totalBookings}</div>
            </div>
            <div className="card dashboard-stats">
              <div className="text-muted text-sm d-flex align-center gap-xs mb-xs"><Clock size={16}/> Today's Bookings</div>
              <div className="stat-value">{todaysBookings}</div>
            </div>
            <div className="card dashboard-stats">
              <div className="text-muted text-sm d-flex align-center gap-xs mb-xs text-warning"><Clock size={16}/> Pending Requests</div>
              <div className="stat-value">{pendingRequests}</div>
            </div>
            <div className="card dashboard-stats">
              <div className="text-muted text-sm d-flex align-center gap-xs mb-xs text-success"><CheckCircle size={16}/> Completed</div>
              <div className="stat-value">{completedAppointments}</div>
            </div>
            <div className="card dashboard-stats">
              <div className="text-muted text-sm d-flex align-center gap-xs mb-xs"><IndianRupee size={16}/> Total Revenue</div>
              <div className="stat-value">₹{totalRevenue}</div>
            </div>
          </div>

          <div className="card">
            <h2 className="mb-md">Manage Bookings</h2>
            {bookings.length > 0 ? (
              <div className="table-responsive">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Date & Time</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(booking => (
                      <tr key={booking._id}>
                        <td>
                          <strong>{booking.user?.name}</strong><br/>
                          <span className="text-muted text-sm">{booking.user?.phone || booking.user?.email}</span>
                        </td>
                        <td>{booking.service?.name}</td>
                        <td>{new Date(booking.date).toLocaleDateString()} <br/> {booking.timeSlot}</td>
                        <td>₹{booking.totalAmount || booking.service?.price}</td>
                        <td>
                          <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td>
                          {booking.status === 'Pending' && (
                            <div className="d-flex gap-xs">
                              <button className="btn btn-sm btn-primary" onClick={() => handleStatusChange(booking._id, 'Confirmed')}>Accept</button>
                              <button className="btn btn-sm btn-outline text-danger" onClick={() => handleStatusChange(booking._id, 'Rejected')}>Reject</button>
                            </div>
                          )}
                          {booking.status === 'Confirmed' && (
                            <button className="btn btn-sm btn-outline text-primary" onClick={() => handleStatusChange(booking._id, 'In Progress')}>Mark In Progress</button>
                          )}
                          {booking.status === 'In Progress' && (
                            <button className="btn btn-sm btn-primary" onClick={() => handleStatusChange(booking._id, 'Completed')}>Mark Completed</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted">No bookings found.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default OwnerDashboard;

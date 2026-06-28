import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/ui/Spinner';
import { Calendar, CheckCircle, Clock, ChevronRight, Ban, PlayCircle } from 'lucide-react';
import './Dashboard.css';

const OwnerBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings');
      setBookings(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookings();
      const interval = setInterval(fetchBookings, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await api.put(`/bookings/${bookingId}`, { status: newStatus });
      fetchBookings();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Spinner />;

  const upcomingBookings = bookings.filter(b => ['Pending', 'Confirmed', 'In Progress'].includes(b.status));
  const historyBookings = bookings.filter(b => ['Completed', 'Cancelled', 'Rejected'].includes(b.status));

  const displayBookings = activeTab === 'upcoming' ? upcomingBookings : historyBookings;

  return (
    <div className="page-container container">
      <div className="dashboard-header mb-xl d-flex justify-between align-center border-b pb-md">
        <div>
          <div className="text-muted text-sm d-flex align-center gap-xs mb-xs">
            <Link to="/dashboard/owner" className="hover-text-primary">Dashboard</Link>
            <ChevronRight size={14} /> <span>Bookings</span>
          </div>
          <h1 className="mb-xs">Manage Bookings</h1>
          <p className="text-muted">View and manage appointments across all your salons</p>
        </div>
      </div>

      <div className="dashboard-tabs d-flex gap-sm mb-lg border-b pb-sm">
        <button 
          className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >Active & Upcoming</button>
        <button 
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >History & Cancelled</button>
      </div>

      <div className="card p-0 overflow-hidden">
        {displayBookings.length > 0 ? (
          <div className="table-responsive">
            <table className="dashboard-table m-0">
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
                {displayBookings.map(booking => (
                  <tr key={booking._id} className="hover-bg-surface transition">
                    <td>
                      <div className="d-flex align-center gap-sm">
                        <div className="avatar bg-primary-light text-primary font-bold d-flex align-center justify-center shrink-0" style={{ width: 36, height: 36, borderRadius: '50%' }}>
                           {booking.user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong className="d-block line-clamp-1">{booking.user?.name}</strong>
                          <span className="text-muted text-xs line-clamp-1">{booking.user?.phone || booking.user?.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="font-medium line-clamp-1">{booking.service?.name}</div>
                      <div className="text-xs text-muted line-clamp-1">{booking.salon?.name}</div>
                    </td>
                    <td>
                      <div className="d-flex align-center gap-xs"><Calendar size={14} className="text-muted"/> {new Date(booking.date).toLocaleDateString()}</div>
                      <div className="text-xs text-muted mt-xs d-flex align-center gap-xs"><Clock size={14}/> {booking.timeSlot}</div>
                    </td>
                    <td className="font-semibold text-success">
                      ₹{booking.totalAmount || booking.service?.price}
                    </td>
                    <td>
                      <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td>
                      {booking.status === 'Pending' && (
                        <div className="d-flex gap-xs">
                          <button className="btn btn-sm btn-primary d-flex align-center gap-xs px-sm" onClick={() => handleStatusChange(booking._id, 'Confirmed')}>
                            <CheckCircle size={14} /> Accept
                          </button>
                          <button className="btn btn-sm btn-outline text-danger border-danger hover-bg-danger d-flex align-center gap-xs px-sm" onClick={() => handleStatusChange(booking._id, 'Rejected')}>
                            <Ban size={14} /> Reject
                          </button>
                        </div>
                      )}
                      {booking.status === 'Confirmed' && (
                        <button className="btn btn-sm btn-outline text-primary border-primary hover-bg-primary hover-text-white d-flex align-center gap-xs" onClick={() => handleStatusChange(booking._id, 'In Progress')}>
                           <PlayCircle size={14} /> Mark In Progress
                        </button>
                      )}
                      {booking.status === 'In Progress' && (
                        <button className="btn btn-sm btn-primary d-flex align-center gap-xs" onClick={() => handleStatusChange(booking._id, 'Completed')}>
                          <CheckCircle size={14} /> Mark Completed
                        </button>
                      )}
                      {['Completed', 'Cancelled', 'Rejected'].includes(booking.status) && (
                        <span className="text-muted text-sm">No actions</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-3xl text-center">
             <Calendar size={48} className="text-muted mb-md mx-auto" />
             <h3 className="mb-sm">No bookings found</h3>
             <p className="text-muted mb-0">There are no {activeTab === 'upcoming' ? 'active' : 'past'} bookings to display.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerBookings;

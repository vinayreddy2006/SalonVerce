import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Spinner from '../components/ui/Spinner';
import './Dashboard.css';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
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
    
    fetchBookings();
    
    // Auto-refresh for live demo synchronization
    const interval = setInterval(fetchBookings, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      setBookings(bookings.map(b => b._id === bookingId ? { ...b, status: 'Cancelled' } : b));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Spinner />;

  const upcomingBookings = bookings.filter(b => ['Pending', 'Confirmed', 'In Progress'].includes(b.status));
  const historyBookings = bookings.filter(b => ['Completed', 'Cancelled', 'Rejected'].includes(b.status));

  return (
    <div className="page-container container">
      <div className="dashboard-header mb-xl">
        <h1>Welcome, {user?.name}</h1>
        <p className="text-muted">Manage your salon appointments</p>
      </div>

      <div className="dashboard-tabs d-flex gap-sm mb-lg border-b pb-sm">
        <button 
          className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >Upcoming Bookings</button>
        <button 
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >Booking History</button>
      </div>

      <div className="dashboard-content">
        <div className="card">
          <h2 className="mb-md">{activeTab === 'upcoming' ? 'Upcoming Appointments' : 'Past Appointments'}</h2>
          
          {(activeTab === 'upcoming' ? upcomingBookings : historyBookings).length > 0 ? (
            <div className="table-responsive">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Salon</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    {activeTab === 'upcoming' && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {(activeTab === 'upcoming' ? upcomingBookings : historyBookings).map(booking => (
                    <tr key={booking._id}>
                      <td>{booking.salon?.name}</td>
                      <td>{booking.service?.name}</td>
                      <td>{new Date(booking.date).toLocaleDateString()}</td>
                      <td>{booking.timeSlot}</td>
                      <td>
                        <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </td>
                      {activeTab === 'upcoming' && (
                        <td>
                          {['Pending', 'Confirmed'].includes(booking.status) && (
                            <button 
                              className="btn btn-outline btn-sm text-danger"
                              onClick={() => handleCancel(booking._id)}
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted">
              {activeTab === 'upcoming' ? 'You have no upcoming bookings.' : 'You have no past bookings.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;

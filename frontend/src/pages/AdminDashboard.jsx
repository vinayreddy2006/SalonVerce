import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Users, Building2, Calendar, CheckCircle, XCircle, Slash, Activity } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [salons, setSalons] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New states for UX improvements
  const [toastMessage, setToastMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    type: '', // 'approved' or 'rejected'
    salonId: null,
    salonName: ''
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, salonsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/salons'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data.data);
      setSalons(salonsRes.data.data);
      setUsers(usersRes.data.data);
    } catch (error) {
      console.error('Error fetching admin data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Auto-refresh for live demo synchronization
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSalonStatus = async () => {
    if (!confirmDialog.salonId) return;
    
    setActionLoading(true);
    try {
      await api.put(`/admin/salons/${confirmDialog.salonId}/status`, { status: confirmDialog.type });
      
      // Update local state for immediate feedback
      setSalons(prev => prev.map(s => s._id === confirmDialog.salonId ? { ...s, status: confirmDialog.type } : s));
      
      // Update stats optimistically
      setStats(prev => ({
        ...prev,
        pendingSalons: confirmDialog.type === 'approved' ? prev.pendingSalons - 1 : prev.pendingSalons,
        approvedSalons: confirmDialog.type === 'approved' ? prev.approvedSalons + 1 : prev.approvedSalons
      }));

      // Show toast
      showToast(confirmDialog.type === 'approved' ? 'Salon approved successfully.' : 'Salon request rejected.');
      
      // Close dialog
      setConfirmDialog({ isOpen: false, type: '', salonId: null, salonName: '' });
    } catch (error) {
      console.error('Error updating salon', error);
      showToast('Failed to update salon status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSalon = async (salonId) => {
    if (window.confirm('Are you absolutely sure you want to delete this salon? This action cannot be undone.')) {
      try {
        await api.delete(`/salons/${salonId}`);
        fetchDashboardData();
        showToast('Salon deleted successfully.');
      } catch (error) {
        console.error('Error deleting salon', error);
        showToast('Failed to delete salon.');
      }
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const openConfirmDialog = (salonId, salonName, type) => {
    setConfirmDialog({ isOpen: true, type, salonId, salonName });
  };

  const toggleUserBlock = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/block`);
      fetchDashboardData();
    } catch (error) {
      console.error('Error blocking user', error);
    }
  };

  if (loading) {
    return <div className="container py-3xl text-center">Loading Admin Dashboard...</div>;
  }

  return (
    <div className="admin-dashboard container py-xl">
      <div className="dashboard-header mb-xl d-flex justify-between align-center">
        <div>
          <h1 className="mb-xs">Admin Dashboard</h1>
          <p className="text-muted">Welcome back, {user?.name}</p>
        </div>
      </div>

      <div className="dashboard-tabs d-flex gap-sm mb-lg border-b pb-sm">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >Overview</button>
        <button 
          className={`tab-btn ${activeTab === 'salons' ? 'active' : ''}`}
          onClick={() => setActiveTab('salons')}
        >Salon Requests {stats?.pendingSalons > 0 && <span className="badge">{stats.pendingSalons}</span>}</button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >User Management</button>
      </div>

      {activeTab === 'overview' && stats && (
        <div className="admin-overview grid-stats">
          <div className="card stat-card d-flex align-center gap-md">
            <div className="stat-icon-box bg-blue"><Users size={24}/></div>
            <div>
              <p className="text-muted text-sm">Total Users</p>
              <h3>{stats.totalUsers + stats.totalOwners}</h3>
            </div>
          </div>
          <div className="card stat-card d-flex align-center gap-md">
            <div className="stat-icon-box bg-purple"><Building2 size={24}/></div>
            <div>
              <p className="text-muted text-sm">Total Salons</p>
              <h3>{stats.totalSalons}</h3>
            </div>
          </div>
          <div className="card stat-card d-flex align-center gap-md">
            <div className="stat-icon-box bg-orange"><Activity size={24}/></div>
            <div>
              <p className="text-muted text-sm">Pending Approval</p>
              <h3>{stats.pendingSalons}</h3>
            </div>
          </div>
          <div className="card stat-card d-flex align-center gap-md">
            <div className="stat-icon-box bg-green"><Calendar size={24}/></div>
            <div>
              <p className="text-muted text-sm">Bookings Today</p>
              <h3>{stats.bookingsToday}</h3>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'salons' && (
        <div className="salon-management">
          
          {/* Pending Requests Section */}
          <div className="mb-xl">
            <h2 className="mb-md d-flex align-center gap-sm">
              <Activity size={24} className="text-warning" /> 
              Pending Requests {stats?.pendingSalons > 0 && `(${stats.pendingSalons})`}
            </h2>
            
            {salons.filter(s => s.status === 'pending').length === 0 ? (
              <p className="text-muted">No pending requests.</p>
            ) : (
              <div className="d-flex flex-column gap-md">
                {salons.filter(s => s.status === 'pending').map(salon => (
                  <div key={salon._id} className="card request-card">
                    <div className="d-flex justify-between align-start">
                      <div>
                        <h3>{salon.name}</h3>
                        <p className="text-muted mt-xs">{salon.description}</p>
                      </div>
                      <span className="status-badge status-pending">Under Review</span>
                    </div>
                    
                    <div className="detail-grid">
                      <div className="detail-item">
                        <p>Owner Name</p>
                        <p>{salon.owner?.name}</p>
                      </div>
                      <div className="detail-item">
                        <p>Contact Email</p>
                        <p>{salon.owner?.email}</p>
                      </div>
                      <div className="detail-item">
                        <p>Phone Number</p>
                        <p>{salon.phone || 'N/A'}</p>
                      </div>
                      <div className="detail-item">
                        <p>Location</p>
                        <p>{salon.address?.street}, {salon.address?.city}</p>
                      </div>
                      <div className="detail-item">
                        <p>Submitted Date</p>
                        <p>{new Date(salon.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="detail-item">
                        <p>Requested Services</p>
                        <p className="text-muted text-sm italic">Services can be added post-approval</p>
                      </div>
                    </div>

                    <div className="d-flex justify-end gap-md pt-sm border-t">
                      <button 
                        onClick={() => openConfirmDialog(salon._id, salon.name, 'rejected')} 
                        className="btn btn-reject d-flex align-center gap-xs"
                      >
                        <XCircle size={18} /> Reject
                      </button>
                      <button 
                        onClick={() => openConfirmDialog(salon._id, salon.name, 'approved')} 
                        className="btn btn-approve d-flex align-center gap-xs"
                      >
                        <CheckCircle size={18} /> Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Approved Salons Section */}
          <div className="mb-xl">
            <h2 className="mb-md d-flex align-center gap-sm">
              <CheckCircle size={24} className="text-success" /> 
              Approved Salons
            </h2>
            <div className="card p-0">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Salon Name</th>
                    <th>Owner</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {salons.filter(s => s.status === 'approved').map(salon => (
                    <tr key={salon._id}>
                      <td className="font-medium">{salon.name}</td>
                      <td>{salon.owner?.name}</td>
                      <td>{salon.address?.city}</td>
                      <td>
                        <div className="d-flex gap-xs">
                          <button 
                            onClick={() => openConfirmDialog(salon._id, salon.name, 'rejected')} 
                            className="btn-icon text-warning" 
                            title="Suspend/Revoke Approval"
                          >
                            Suspend
                          </button>
                          <a href={`/dashboard/owner/salon/${salon._id}/edit`} className="btn-icon text-primary" title="Edit Salon">
                            Edit
                          </a>
                          <button 
                            onClick={() => handleDeleteSalon(salon._id)} 
                            className="btn-icon text-danger" 
                            title="Delete Salon"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Rejected Salons Section */}
          {salons.filter(s => s.status === 'rejected').length > 0 && (
            <div className="mb-xl">
              <h2 className="mb-md d-flex align-center gap-sm">
                <XCircle size={24} className="text-danger" /> 
                Rejected Requests
              </h2>
              <div className="card p-0">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Salon Name</th>
                      <th>Owner</th>
                      <th>Location</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salons.filter(s => s.status === 'rejected').map(salon => (
                      <tr key={salon._id}>
                        <td className="font-medium">{salon.name}</td>
                        <td>{salon.owner?.name}</td>
                        <td>{salon.address?.city}</td>
                        <td>
                          <button 
                            onClick={() => openConfirmDialog(salon._id, salon.name, 'approved')} 
                            className="btn-icon text-success" 
                            title="Approve"
                          >
                            Approve
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {activeTab === 'users' && (
        <div className="card p-0">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td className="font-medium">{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className="role-badge">{u.role}</span></td>
                  <td>
                    {u.isBlocked ? <span className="text-danger font-medium">Blocked</span> : <span className="text-success font-medium">Active</span>}
                  </td>
                  <td>
                    {u.role !== 'admin' && (
                      <button onClick={() => toggleUserBlock(u._id)} className={`btn-outline ${u.isBlocked ? 'text-success' : 'text-danger'}`} style={{padding: '4px 12px', fontSize: '0.85rem'}}>
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmDialog.isOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <h3>{confirmDialog.type === 'approved' ? 'Approve Salon?' : 'Reject Salon?'}</h3>
            <p>
              {confirmDialog.type === 'approved' 
                ? `Are you sure you want to approve ${confirmDialog.salonName}? Once approved, it will become publicly visible and customers will be able to book appointments.` 
                : `Are you sure you want to reject the salon request for ${confirmDialog.salonName}?`}
            </p>
            <div className="d-flex justify-end gap-sm">
              <button 
                className="btn btn-outline" 
                onClick={() => setConfirmDialog({ isOpen: false, type: '', salonId: null, salonName: '' })}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button 
                className={`btn ${confirmDialog.type === 'approved' ? 'btn-approve' : 'btn-reject'}`} 
                onClick={handleSalonStatus}
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : (confirmDialog.type === 'approved' ? 'Approve' : 'Reject')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="admin-toast">
          {toastMessage}
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;

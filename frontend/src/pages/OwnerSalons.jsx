import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/ui/Spinner';
import { Building2, Plus, Edit, Trash2, PowerOff, Power, Star, MapPin, Scissors, Calendar, ChevronRight } from 'lucide-react';
import './Dashboard.css';

const OwnerSalons = () => {
  const { user } = useAuth();
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await api.get('/salons/me');
      setSalons(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleDeleteSalon = async (salonId) => {
    if (window.confirm('Are you absolutely sure you want to delete this salon? This action cannot be undone.')) {
      try {
        await api.delete(`/salons/${salonId}`);
        fetchData();
      } catch (err) {
        console.error(err);
        alert('Failed to delete salon');
      }
    }
  };

  const handleToggleSalonActive = async (salon) => {
    try {
      await api.put(`/salons/${salon._id}`, { isActive: !salon.isActive });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-container container">
      <div className="dashboard-header mb-xl d-flex justify-between align-center border-b pb-md">
        <div>
          <div className="text-muted text-sm d-flex align-center gap-xs mb-xs">
            <Link to="/dashboard/owner" className="hover-text-primary">Dashboard</Link>
            <ChevronRight size={14} /> <span>My Salons</span>
          </div>
          <h1 className="mb-xs">Manage Salons</h1>
          <p className="text-muted">View and manage all your registered businesses</p>
        </div>
        <Link to="/dashboard/owner/salon/new" className="btn btn-primary d-flex align-center gap-xs">
          <Plus size={16} /> Add New Salon
        </Link>
      </div>

      {salons.length === 0 ? (
        <div className="card text-center py-3xl border-dashed">
          <Building2 size={48} className="text-muted mb-md mx-auto" />
          <h2 className="mb-sm">No salons found</h2>
          <p className="text-muted mb-lg">You haven't registered any salons yet.</p>
          <Link to="/dashboard/owner/salon/new" className="btn btn-primary">
            Register Your First Salon
          </Link>
        </div>
      ) : (
        <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-lg)' }}>
          {salons.map(salon => (
            <div key={salon._id} className={`card p-0 overflow-hidden hover-shadow transition d-flex flex-column ${!salon.isActive ? 'opacity-75' : ''}`} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              
              {/* Cover Image */}
              <div style={{ height: '160px', width: '100%', backgroundColor: 'var(--color-border)', position: 'relative' }}>
                {salon.images && salon.images[0] ? (
                  <img src={salon.images[0]} alt={salon.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="w-100 h-100 d-flex align-center justify-center text-muted bg-surface"><Building2 size={40} /></div>
                )}
                <div style={{ position: 'absolute', top: 12, right: 12 }}>
                  <span className={`status-badge shadow-sm status-${salon.status}`}>
                    {salon.status === 'pending' ? 'Under Review' : salon.status}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-md d-flex flex-column flex-1">
                <div className="d-flex justify-between align-start mb-xs">
                  <h3 className="m-0 text-lg line-clamp-1" title={salon.name}>{salon.name}</h3>
                  <div className="d-flex align-center gap-xs text-warning font-semibold text-sm bg-warning-light p-xs rounded ml-sm shrink-0">
                    <Star size={14} fill="currentColor" /> {salon.averageRating || 0}
                  </div>
                </div>
                
                <p className="text-muted text-sm d-flex align-center gap-xs mb-md truncate">
                  <MapPin size={14} className="flex-shrink-0" />
                  <span className="truncate">{salon.address?.street}, {salon.address?.city}</span>
                </p>

                {/* Stats row */}
                <div className="d-flex justify-between bg-background rounded p-sm mb-md">
                   <div className="text-center flex-1">
                     <div className="text-xs text-muted mb-xs">Services</div>
                     <div className="font-semibold d-flex align-center justify-center gap-xs"><Scissors size={14} className="text-primary"/> {salon.services?.length || 0}</div>
                   </div>
                   <div style={{ width: 1, backgroundColor: 'var(--color-border)' }}></div>
                   <div className="text-center flex-1">
                     <div className="text-xs text-muted mb-xs">Reviews</div>
                     <div className="font-semibold">{salon.totalReviews || 0}</div>
                   </div>
                </div>

                {!salon.isActive && salon.status === 'approved' && (
                  <div className="text-danger text-sm mb-sm font-medium p-sm bg-danger-light rounded text-center">Currently Disabled</div>
                )}

                {/* Actions */}
                <div className="mt-auto pt-md border-t d-flex flex-wrap gap-xs justify-between">
                  {salon.status === 'approved' && (
                    <Link to={`/dashboard/owner/salon/${salon._id}/services`} className="btn btn-outline btn-sm flex-1 text-center font-medium">
                      Services
                    </Link>
                  )}
                  
                  {salon.status === 'approved' && (
                    <button 
                      className="btn btn-outline btn-sm flex-1 d-flex align-center justify-center gap-xs font-medium"
                      onClick={() => handleToggleSalonActive(salon)}
                    >
                      {salon.isActive ? <PowerOff size={14} /> : <Power size={14} />}
                      {salon.isActive ? 'Disable' : 'Enable'}
                    </button>
                  )}
                  
                  <Link to={`/dashboard/owner/salon/${salon._id}/edit`} className="btn btn-outline btn-sm d-flex align-center justify-center gap-xs px-sm" title="Edit">
                    <Edit size={16} />
                  </Link>
                  
                  <button 
                    className="btn btn-outline btn-sm text-danger border-danger hover-bg-danger d-flex align-center justify-center gap-xs px-sm"
                    onClick={() => handleDeleteSalon(salon._id)}
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerSalons;

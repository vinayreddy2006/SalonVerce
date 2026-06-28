import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/ui/Spinner';
import { Trash2, Plus, Edit, EyeOff, Eye, CheckCircle } from 'lucide-react';

const ManageServices = () => {
  const { id } = useParams(); // Salon ID
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    category: 'Hair'
  });

  const fetchServices = async () => {
    try {
      const res = await api.get(`/salons/${id}/services`);
      setServices(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, formData);
      } else {
        await api.post(`/salons/${id}/services`, formData);
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({ name: '', description: '', price: '', duration: '', category: 'Hair' });
      fetchServices();
    } catch (err) {
      console.error(err);
      alert(editingId ? 'Failed to update service' : 'Failed to add service');
    }
  };

  const handleEdit = (service) => {
    setFormData({
      name: service.name,
      description: service.description,
      price: service.price,
      duration: service.duration,
      category: service.category
    });
    setEditingId(service._id);
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleToggleStatus = async (service) => {
    try {
      await api.put(`/services/${service._id}`, { isActive: !service.isActive });
      fetchServices();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    try {
      await api.delete(`/services/${serviceId}`);
      fetchServices();
    } catch (err) {
      console.error(err);
      alert('Failed to delete service');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-container container py-xl">
      <div className="d-flex justify-between align-center mb-lg">
        <div>
          <h1>Manage Services</h1>
          <p className="text-muted">Add or remove services for your salon.</p>
        </div>
        <div className="d-flex gap-sm">
          <button className="btn btn-outline" onClick={() => navigate('/dashboard/owner')}>Back to Dashboard</button>
          <button className="btn btn-primary d-flex align-center gap-xs" onClick={() => {
            setShowForm(!showForm);
            if(editingId) {
              setEditingId(null);
              setFormData({ name: '', description: '', price: '', duration: '', category: 'Hair' });
            }
          }}>
            <Plus size={16} /> {showForm && !editingId ? 'Cancel' : 'Add Service'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card mb-xl border-primary">
          <h3 className="mb-md">{editingId ? 'Edit Service' : 'Add New Service'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="dashboard-grid mb-md">
              <div className="form-group">
                <label className="form-label">Service Name</label>
                <input type="text" className="form-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                  <option value="Hair">Hair</option>
                  <option value="Makeup">Makeup</option>
                  <option value="Skincare">Skincare</option>
                  <option value="Spa">Spa</option>
                  <option value="Nails">Nails</option>
                  <option value="Massage">Massage</option>
                  <option value="Grooming">Grooming</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input type="number" className="form-input" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Duration (mins)</label>
                <input type="number" className="form-input" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} required />
              </div>
            </div>
            <div className="form-group mb-md">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows="2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required></textarea>
            </div>
            <div className="d-flex gap-sm">
              <button type="submit" className="btn btn-primary">{editingId ? 'Update Service' : 'Save Service'}</button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData({ name: '', description: '', price: '', duration: '', category: 'Hair' });
                }}>Cancel</button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="card">
        {services.length > 0 ? (
          <div className="table-responsive">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Duration</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map(service => (
                  <tr key={service._id} className={!service.isActive ? 'opacity-75' : ''}>
                    <td className="font-medium">{service.name}</td>
                    <td>{service.category}</td>
                    <td>{service.duration} mins</td>
                    <td>₹{service.price}</td>
                    <td>
                      {service.isActive ? (
                        <span className="status-badge status-approved d-flex align-center gap-xs" style={{ width: 'fit-content' }}>
                          <CheckCircle size={12} /> Active
                        </span>
                      ) : (
                        <span className="status-badge status-rejected d-flex align-center gap-xs" style={{ width: 'fit-content' }}>
                          <EyeOff size={12} /> Hidden
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-xs">
                        <button className="btn-icon text-primary" onClick={() => handleEdit(service)} title="Edit Service">
                          <Edit size={18} />
                        </button>
                        <button className="btn-icon text-warning" onClick={() => handleToggleStatus(service)} title={service.isActive ? "Hide Service" : "Enable Service"}>
                          {service.isActive ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                        <button className="btn-icon text-danger" onClick={() => handleDelete(service._id)} title="Delete Service">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted text-center py-lg">No services added yet.</p>
        )}
      </div>
    </div>
  );
};

export default ManageServices;

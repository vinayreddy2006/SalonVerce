import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/ui/Spinner';
import { Trash2, Plus, Edit } from 'lucide-react';

const ManageServices = () => {
  const { id } = useParams(); // Salon ID
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showForm, setShowForm] = useState(false);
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
      await api.post(`/salons/${id}/services`, formData);
      setShowForm(false);
      setFormData({ name: '', description: '', price: '', duration: '', category: 'Hair' });
      fetchServices();
    } catch (err) {
      console.error(err);
      alert('Failed to add service');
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
          <button className="btn btn-primary d-flex align-center gap-xs" onClick={() => setShowForm(!showForm)}>
            <Plus size={16} /> Add Service
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card mb-xl">
          <h3 className="mb-md">Add New Service</h3>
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
            <button type="submit" className="btn btn-primary">Save Service</button>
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map(service => (
                  <tr key={service._id}>
                    <td className="font-medium">{service.name}</td>
                    <td>{service.category}</td>
                    <td>{service.duration} mins</td>
                    <td>₹{service.price}</td>
                    <td>
                      <button className="btn-icon text-danger" onClick={() => handleDelete(service._id)} title="Delete Service">
                        <Trash2 size={18} />
                      </button>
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

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './Auth.css'; // Reuse form styles

const AddSalon = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [images, setImages] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipcode: ''
    },
    phone: '',
    email: '',
    openingHours: {
      monday: { open: '09:00', close: '20:00' },
      tuesday: { open: '09:00', close: '20:00' },
      wednesday: { open: '09:00', close: '20:00' },
      thursday: { open: '09:00', close: '20:00' },
      friday: { open: '09:00', close: '20:00' },
      saturday: { open: '10:00', close: '20:00' },
      sunday: { open: '10:00', close: '18:00' }
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        address: { ...formData.address, [field]: value }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleTimeChange = (day, type, value) => {
    setFormData({
      ...formData,
      openingHours: {
        ...formData.openingHours,
        [day]: { ...formData.openingHours[day], [type]: value }
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formDataObj = new FormData();
      formDataObj.append('name', formData.name);
      formDataObj.append('description', formData.description);
      formDataObj.append('phone', formData.phone);
      formDataObj.append('email', formData.email);
      formDataObj.append('address', JSON.stringify(formData.address));
      formDataObj.append('openingHours', JSON.stringify(formData.openingHours));
      
      Array.from(images).forEach((file) => {
        formDataObj.append('images', file);
      });

      await api.post('/salons', formDataObj, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/dashboard/owner');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to register salon');
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  return (
    <div className="page-container container py-xl">
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 className="mb-md text-center">Register Your Salon</h1>
        <p className="text-center text-muted mb-xl">Provide details about your business to get listed on SalonVerse.</p>
        
        {error && <div className="error-message mb-md">{error}</div>}

        <form onSubmit={handleSubmit}>
          <h3 className="mb-sm">Basic Information</h3>
          <div className="form-group">
            <label className="form-label">Salon Name *</label>
            <input type="text" name="name" className="form-input" required value={formData.name} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea name="description" className="form-input" rows="4" required value={formData.description} onChange={handleChange}></textarea>
          </div>

          <h3 className="mb-sm mt-lg">Contact Information</h3>
          <div className="dashboard-grid mb-md">
            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input type="text" name="phone" className="form-input" required value={formData.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Business Email *</label>
              <input type="email" name="email" className="form-input" required value={formData.email} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group mb-xl">
            <label className="form-label">Salon Images (Max 5)</label>
            <input 
              type="file" 
              multiple 
              accept="image/*" 
              className="form-input" 
              onChange={(e) => setImages(e.target.files)} 
            />
            <p className="text-muted text-xs mt-xs">Upload gallery images to showcase your salon.</p>
          </div>

          <h3 className="mb-sm mt-lg">Address</h3>
          <div className="form-group">
            <label className="form-label">Street Address *</label>
            <input type="text" name="address.street" className="form-input" required value={formData.address.street} onChange={handleChange} />
          </div>
          <div className="dashboard-grid mb-md" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <div className="form-group">
              <label className="form-label">City *</label>
              <input type="text" name="address.city" className="form-input" required value={formData.address.city} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input type="text" name="address.state" className="form-input" value={formData.address.state} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">PIN Code</label>
              <input type="text" name="address.zipcode" className="form-input" value={formData.address.zipcode} onChange={handleChange} />
            </div>
          </div>

          <h3 className="mb-sm mt-lg">Business Hours</h3>
          <div className="mb-xl">
            {days.map(day => (
              <div key={day} className="d-flex align-center gap-md mb-xs">
                <div style={{ width: '100px', textTransform: 'capitalize' }}>{day}</div>
                <input 
                  type="time" 
                  className="form-input" 
                  value={formData.openingHours[day].open}
                  onChange={(e) => handleTimeChange(day, 'open', e.target.value)}
                />
                <span>to</span>
                <input 
                  type="time" 
                  className="form-input" 
                  value={formData.openingHours[day].close}
                  onChange={(e) => handleTimeChange(day, 'close', e.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="d-flex justify-end gap-sm mt-xl pt-lg border-t">
            <button type="button" className="btn btn-outline" onClick={() => navigate('/dashboard/owner')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSalon;

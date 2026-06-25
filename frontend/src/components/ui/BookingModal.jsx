import { useState } from 'react';
import { X } from 'lucide-react';
import api from '../../utils/api';
import './BookingModal.css';

const BookingModal = ({ isOpen, onClose, salon, service, onBookingComplete }) => {
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post(`/salons/${salon._id}/bookings`, {
        service: service._id,
        date,
        timeSlot
      });
      onBookingComplete();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay d-flex justify-center align-center">
      <div className="modal-content card">
        <div className="d-flex justify-between align-center mb-md">
          <h3 className="mb-0">Book Appointment</h3>
          <button className="btn-close" onClick={onClose}><X size={20} /></button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="booking-summary mb-md">
          <p><strong>Salon:</strong> {salon.name}</p>
          <p><strong>Service:</strong> {service.name}</p>
          <p><strong>Price:</strong> ${service.price}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Date</label>
            <input 
              type="date" 
              className="form-input" 
              required
              min={new Date().toISOString().split('T')[0]}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Select Time Slot</label>
            <select 
              className="form-input" 
              required
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
            >
              <option value="" disabled>Select a time</option>
              <option value="10:00 AM">10:00 AM</option>
              <option value="11:00 AM">11:00 AM</option>
              <option value="12:00 PM">12:00 PM</option>
              <option value="01:00 PM">01:00 PM</option>
              <option value="02:00 PM">02:00 PM</option>
              <option value="03:00 PM">03:00 PM</option>
              <option value="04:00 PM">04:00 PM</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary w-100 mt-sm" disabled={loading}>
            {loading ? 'Confirming...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;

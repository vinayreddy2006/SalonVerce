import { Link } from 'react-router-dom';
import { Star, MapPin } from 'lucide-react';
import './SalonCard.css';

const SalonCard = ({ salon }) => {
  return (
    <div className="card salon-card">
      <div className="salon-card-image">
        <img 
          src={salon.images[0] || 'https://images.unsplash.com/photo-1521590838726-1e1d4d0397ee?q=80&w=600&auto=format&fit=crop'} 
          alt={salon.name} 
        />
      </div>
      <div className="salon-card-content">
        <div className="d-flex justify-between align-center mb-sm">
          <h3 className="salon-card-title">{salon.name}</h3>
          <div className="salon-card-rating d-flex align-center gap-xs">
            <Star size={16} className="star-icon" fill="currentColor" />
            <span className="font-medium">{salon.averageRating || 'New'}</span>
          </div>
        </div>
        
        <p className="salon-card-location d-flex align-center gap-xs mb-md text-muted">
          <MapPin size={16} />
          {salon.address?.city}, {salon.address?.street}
        </p>

        <p className="salon-card-desc mb-md">
          {salon.description?.substring(0, 80)}...
        </p>

        <Link to={`/salons/${salon._id}`} className="btn btn-primary w-100">
          View & Book
        </Link>
      </div>
    </div>
  );
};

export default SalonCard;

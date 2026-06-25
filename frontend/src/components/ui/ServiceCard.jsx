import { Clock } from 'lucide-react';
import './ServiceCard.css';

const ServiceCard = ({ service, onBook }) => {
  return (
    <div className="card service-card d-flex justify-between align-center">
      <div className="service-info">
        <h4 className="font-semibold">{service.name}</h4>
        <p className="text-muted text-sm mb-xs">{service.category}</p>
        <p className="service-desc">{service.description}</p>
        <div className="d-flex align-center gap-xs text-muted mt-sm">
          <Clock size={16} />
          <span>{service.duration} min</span>
        </div>
      </div>
      
      <div className="service-action text-right d-flex flex-column align-center gap-sm">
        <div className="service-price font-bold">${service.price}</div>
        <button className="btn btn-outline" onClick={() => onBook(service)}>
          Book
        </button>
      </div>
    </div>
  );
};

export default ServiceCard;

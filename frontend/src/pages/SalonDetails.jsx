import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/ui/Spinner';
import ServiceCard from '../components/ui/ServiceCard';
import ReviewCard from '../components/ui/ReviewCard';
import BookingModal from '../components/ui/BookingModal';
import { MapPin, Star, Sparkles } from 'lucide-react';
import './SalonDetails.css';

const SalonDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Booking State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // AI Summary State
  const [aiSummary, setAiSummary] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    const fetchSalon = async () => {
      try {
        const res = await api.get(`/salons/${id}`);
        setSalon(res.data.data);
      } catch (error) {
        console.error('Error fetching salon details', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSalon();
  }, [id]);

  const handleBook = (service) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedService(service);
    setIsModalOpen(true);
  };

  const handleBookingComplete = () => {
    setIsModalOpen(false);
    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 3000);
  };

  const getAiSummary = async () => {
    setLoadingAi(true);
    try {
      const res = await api.get(`/ai/summarize/${id}`);
      setAiSummary(res.data.data);
    } catch (error) {
      setAiSummary('Failed to generate summary.');
    } finally {
      setLoadingAi(false);
    }
  };

  if (loading) return <Spinner />;
  if (!salon) return <div className="container py-xl text-center">Salon not found</div>;

  return (
    <div className="page-container container">
      {bookingSuccess && (
        <div className="success-message text-center">
          Booking Confirmed! You can view it in your dashboard.
        </div>
      )}

      {/* Gallery / Hero */}
      <div className="salon-hero mb-xl">
        <div 
          className="hero-main-img" 
          style={{ 
            backgroundImage: `url(${salon.images?.[0]})`, 
            height: '400px', 
            backgroundSize: 'cover', 
            backgroundPosition: 'center', 
            borderRadius: '1rem', 
            marginBottom: '1rem' 
          }}
        ></div>
        {salon.images?.length > 1 && (
          <div className="hero-thumbnails d-flex gap-sm overflow-x-auto pb-sm">
            {salon.images.slice(1).map((img, idx) => (
              <img 
                key={idx} 
                src={img} 
                alt={`${salon.name} Gallery ${idx + 1}`} 
                style={{ height: '100px', width: '150px', objectFit: 'cover', borderRadius: '0.5rem', flexShrink: 0 }} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="salon-info-header d-flex justify-between align-center flex-wrap mb-lg gap-md">
        <div>
          <h1 className="mb-xs">{salon.name}</h1>
          <p className="text-muted d-flex align-center gap-xs">
            <MapPin size={18} />
            {salon.address?.street}, {salon.address?.city}
          </p>
        </div>
        <div className="salon-rating card text-center">
          <div className="d-flex align-center justify-center gap-xs text-warning mb-xs">
            <Star size={24} fill="currentColor" />
            <span className="font-bold text-xl">{salon.averageRating || 0}</span>
          </div>
          <span className="text-muted text-sm">{salon.totalReviews} Reviews</span>
        </div>
      </div>

      <p className="salon-description mb-xl text-lg">{salon.description}</p>

      {/* Content Grid */}
      <div className="salon-content-grid">
        
        {/* Services List */}
        <div className="salon-services">
          <h2 className="mb-md">Services</h2>
          {salon.services && salon.services.length > 0 ? (
            salon.services.map(service => (
              <ServiceCard 
                key={service._id} 
                service={service} 
                onBook={handleBook} 
              />
            ))
          ) : (
            <p className="text-muted">No services available right now.</p>
          )}
        </div>

        {/* Sidebar: AI Summary & Reviews */}
        <div className="salon-sidebar">
          
          <div className="card ai-summary-card mb-lg">
            <div className="d-flex align-center gap-sm mb-md">
              <Sparkles className="ai-icon" />
              <h3 className="mb-0">AI Review Summary</h3>
            </div>
            
            {aiSummary ? (
              <p className="text-sm">{aiSummary}</p>
            ) : salon.aiSummary ? (
               <p className="text-sm">{salon.aiSummary}</p>
            ) : (
              <button 
                className="btn btn-outline btn-sm w-100" 
                onClick={getAiSummary}
                disabled={loadingAi}
              >
                {loadingAi ? 'Generating...' : 'Generate Summary'}
              </button>
            )}
          </div>

          <div className="salon-reviews">
            <h3 className="mb-md">Reviews</h3>
            {salon.reviews && salon.reviews.length > 0 ? (
              salon.reviews.slice(0, 5).map(review => (
                <ReviewCard key={review._id} review={review} />
              ))
            ) : (
              <p className="text-muted">No reviews yet.</p>
            )}
          </div>
        </div>

      </div>

      {isModalOpen && selectedService && (
        <BookingModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          salon={salon}
          service={selectedService}
          onBookingComplete={handleBookingComplete}
        />
      )}
    </div>
  );
};

export default SalonDetails;

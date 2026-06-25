import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Sparkles, Star, CalendarCheck, ShieldCheck, Scissors, Smartphone, TrendingUp, Users } from 'lucide-react';
import api from '../utils/api';
import SalonCard from '../components/ui/SalonCard';
import './Home.css';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [featuredSalons, setFeaturedSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        // Fetch top 4 salons (in a real app this might be sorted by rating)
        const res = await api.get('/salons');
        const sorted = res.data.data.sort((a, b) => b.averageRating - a.averageRating).slice(0, 4);
        setFeaturedSalons(sorted);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm) {
      // In a real app we might pass this via state or query params
      navigate('/salons', { state: { search: searchTerm } });
    } else {
      navigate('/salons');
    }
  };

  const categories = [
    { name: 'Haircuts', icon: '💇‍♀️', desc: 'Latest styles for men & women' },
    { name: 'Bridal Makeup', icon: '💄', desc: 'Look stunning on your big day' },
    { name: 'Facials & Skincare', icon: '✨', desc: 'Glowing skin therapies' },
    { name: 'Spa & Massage', icon: '💆‍♀️', desc: 'Relax and rejuvenate' }
  ];

  const testimonials = [
    { name: 'Sneha Verma', text: 'Booking a salon was never this easy. The AI recommended a perfect hairstyle for my face shape!', rating: 5, time: '2 weeks ago' },
    { name: 'Rahul Reddy', text: 'I love how clean the UI is. Found a great barber in Jubilee Hills in under a minute.', rating: 5, time: '1 month ago' },
    { name: 'Priya Sharma', text: 'The review summaries saved me so much time. SalonVerse is my go-to app for beauty services now.', rating: 4, time: '3 days ago' },
  ];

  return (
    <div className="home-page">
      
      {/* 1. Hero Section */}
      <section className="hero-section d-flex align-center">
        <div className="container hero-container text-center">
          <span className="hero-badge mb-sm d-inline-flex align-center gap-xs">
            <Sparkles size={16} /> AI-Powered Beauty Platform
          </span>
          <h1 className="hero-title mb-md">Discover & Book <br /> Premium Salons</h1>
          <p className="hero-subtitle mb-lg">
            Experience the best beauty services in Hyderabad. Instant bookings, verified reviews, and intelligent recommendations.
          </p>
          
          <form className="hero-search-box d-flex" onSubmit={handleSearch}>
            <div className="search-input-group d-flex align-center flex-grow">
              <Search className="search-icon text-muted" size={20} />
              <input 
                type="text" 
                placeholder="Search salons, services, or locations..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary search-btn">Search</button>
          </form>
        </div>
      </section>

      {/* 2. Popular Categories */}
      <section className="categories-section container mt-3xl">
        <div className="d-flex justify-between align-center mb-lg">
          <h2>Popular Categories</h2>
          <Link to="/salons" className="text-primary font-medium">View all categories &rarr;</Link>
        </div>
        <div className="categories-grid">
          {categories.map((cat, idx) => (
            <div key={idx} className="category-card card text-center cursor-pointer" onClick={() => navigate('/salons')}>
              <div className="category-icon mb-sm">{cat.icon}</div>
              <h3 className="mb-xs font-semibold">{cat.name}</h3>
              <p className="text-muted text-sm">{cat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Featured Salons */}
      <section className="featured-section container mt-3xl">
        <div className="d-flex justify-between align-center mb-lg">
          <h2>Top Rated in Hyderabad</h2>
          <Link to="/salons" className="text-primary font-medium">Explore all &rarr;</Link>
        </div>
        <div className="salons-grid">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="card loading-skeleton-card">
                <div className="skeleton-img mb-sm"></div>
                <div className="skeleton-text mb-xs"></div>
                <div className="skeleton-text short"></div>
              </div>
            ))
          ) : (
            featuredSalons.map(salon => (
              <SalonCard key={salon._id} salon={salon} />
            ))
          )}
        </div>
      </section>

      {/* 4. AI Showcase & Why Choose Us */}
      <section className="why-choose-section mt-3xl bg-surface py-3xl border-y">
        <div className="container">
          <div className="text-center mb-xl">
            <h2 className="mb-sm">Why SalonVerse?</h2>
            <p className="text-muted max-w-lg mx-auto">We combine premium salon experiences with cutting-edge AI technology to make beauty simple.</p>
          </div>
          
          <div className="features-grid">
            <div className="feature-item text-center">
              <div className="feature-icon-wrapper mx-auto mb-md">
                <CalendarCheck size={32} />
              </div>
              <h3 className="mb-sm font-semibold">Instant Booking</h3>
              <p className="text-muted">No phone calls required. See available slots and book your appointment instantly.</p>
            </div>
            
            <div className="feature-item text-center">
              <div className="feature-icon-wrapper mx-auto mb-md">
                <ShieldCheck size={32} />
              </div>
              <h3 className="mb-sm font-semibold">Verified Reviews</h3>
              <p className="text-muted">Only customers who have completed an appointment can leave reviews. 100% genuine.</p>
            </div>

            <div className="feature-item text-center">
              <div className="feature-icon-wrapper mx-auto mb-md ai-glow">
                <Sparkles size={32} />
              </div>
              <h3 className="mb-sm font-semibold">Gemini AI Assistant</h3>
              <p className="text-muted">Chat with our AI to get hairstyle ideas, skincare tips, or let it summarize salon reviews for you.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Statistics Section */}
      <section className="stats-section container mt-3xl mb-3xl">
        <div className="stats-grid card">
          <div className="stat-box text-center">
            <div className="stat-icon mb-sm"><Scissors size={28} /></div>
            <h3 className="stat-number">50+</h3>
            <p className="text-muted">Premium Salons</p>
          </div>
          <div className="stat-box text-center">
            <div className="stat-icon mb-sm"><Users size={28} /></div>
            <h3 className="stat-number">10k+</h3>
            <p className="text-muted">Happy Customers</p>
          </div>
          <div className="stat-box text-center">
            <div className="stat-icon mb-sm"><TrendingUp size={28} /></div>
            <h3 className="stat-number">25k+</h3>
            <p className="text-muted">Bookings Completed</p>
          </div>
          <div className="stat-box text-center">
            <div className="stat-icon mb-sm"><Star size={28} /></div>
            <h3 className="stat-number">4.8</h3>
            <p className="text-muted">Average Rating</p>
          </div>
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="testimonials-section container mb-3xl">
        <h2 className="text-center mb-xl">What Our Customers Say</h2>
        <div className="testimonials-grid">
          {testimonials.map((test, idx) => (
            <div key={idx} className="testimonial-card card">
              <div className="d-flex text-warning mb-sm">
                {[...Array(test.rating)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
              </div>
              <p className="testimonial-text mb-md font-medium">"{test.text}"</p>
              <div className="testimonial-author d-flex justify-between align-center mt-auto border-t pt-sm">
                <span className="font-semibold">{test.name}</span>
                <span className="text-muted text-sm">{test.time}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Download App Banner (UI Only) */}
      <section className="app-banner-section container mb-3xl">
        <div className="app-banner card d-flex align-center justify-between flex-wrap gap-lg">
          <div className="app-banner-content max-w-lg">
            <h2 className="mb-md">Get the SalonVerse Experience on your Phone</h2>
            <p className="text-muted mb-lg">Book appointments, chat with AI, and manage your beauty schedule on the go. Available for iOS and Android.</p>
            <div className="d-flex gap-md flex-wrap">
              <button className="btn btn-secondary d-flex align-center gap-sm">
                 App Store
              </button>
              <button className="btn btn-secondary d-flex align-center gap-sm">
                 Google Play
              </button>
            </div>
          </div>
          <div className="app-banner-mockup d-flex align-center justify-center">
             <Smartphone size={150} className="text-primary opacity-20" />
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;

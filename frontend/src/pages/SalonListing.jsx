import { useState, useEffect } from 'react';
import api from '../utils/api';
import SalonCard from '../components/ui/SalonCard';
import Spinner from '../components/ui/Spinner';
import { Search, Filter } from 'lucide-react';
import './SalonListing.css';

const SalonListing = () => {
  const [salonsData, setSalonsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    const fetchSalons = async () => {
      try {
        const res = await api.get('/salons');
        setSalonsData(res.data.data);
      } catch (error) {
        console.error('Error fetching salons', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSalons();
  }, []);

  const filteredSalons = salonsData.filter(salon => 
    salon.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    salon.address?.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Spinner />;

  return (
    <div className="page-container container">
      <div className="listing-header d-flex justify-between align-center mb-xl">
        <h1>Discover Salons</h1>
        
        <div className="search-bar d-flex align-center gap-sm">
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="form-input search-input" 
              placeholder="Search by name or city..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-outline d-flex align-center gap-xs">
            <Filter size={18} /> Filters
          </button>
        </div>
      </div>

      <div className="salon-grid">
        {filteredSalons.length > 0 ? (
          filteredSalons.map(salon => (
            <SalonCard key={salon._id} salon={salon} />
          ))
        ) : (
          <div className="no-results text-center py-xl col-span-full">
            <h3 className="text-muted">No salons found matching your search.</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalonListing;

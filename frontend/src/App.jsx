import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import SalonListing from './pages/SalonListing';
import SalonDetails from './pages/SalonDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import AiAssistant from './pages/AiAssistant';
import CustomerDashboard from './pages/CustomerDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import AddSalon from './pages/AddSalon';
import EditSalon from './pages/EditSalon';
import ManageServices from './pages/ManageServices';
import NotificationCenter from './pages/NotificationCenter';
import AdminDashboard from './pages/AdminDashboard';
import OwnerSalons from './pages/OwnerSalons';
import OwnerBookings from './pages/OwnerBookings';
import Sidebar from './components/layout/Sidebar';
import { Menu } from 'lucide-react';
import { useState, useEffect } from 'react';
import './App.css';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-container container py-3xl text-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (role && user?.role !== role && user?.role !== 'admin') {
    if (role === 'owner' && user?.role === 'customer') {
      return (
        <div className="page-container container py-3xl text-center">
          <h2 className="text-danger mb-sm">Access Denied</h2>
          <p className="text-muted">You must be a Salon Owner to access this page. Please create a Partner account to register a salon.</p>
        </div>
      );
    }
    return <Navigate to="/" />;
  }
  return children;
};

const AppLayout = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(() => {
    return localStorage.getItem('sidebarCollapsed') === 'true';
  });

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const toggleDesktopSidebar = () => {
    const newState = !isDesktopCollapsed;
    setIsDesktopCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', newState);
  };

  return (
    <div className={`app-container ${user ? 'has-sidebar' : ''}`} style={user ? { display: 'flex', flexDirection: 'row', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--color-background)' } : {}}>
      {user && <Sidebar isMobileOpen={isSidebarOpen} closeMobile={() => setIsSidebarOpen(false)} isCollapsed={isDesktopCollapsed} toggleCollapse={toggleDesktopSidebar} />}
      
      <div className={user ? 'dashboard-body-wrapper' : ''} style={user ? { display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' } : { width: '100%' }}>
        <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className={`main-content ${user ? 'dashboard-main' : ''}`} style={user ? { flex: 1, overflowY: 'auto' } : {}}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/salons" element={<SalonListing />} />
              <Route path="/salons/:id" element={<SalonDetails />} />
              <Route path="/ai-assistant" element={<AiAssistant />} />
              <Route path="/dashboard/customer" element={
                <ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>
              } />
              <Route path="/notifications" element={
                <ProtectedRoute>
                  <NotificationCenter />
                </ProtectedRoute>
              } />
              <Route path="/dashboard/owner" element={
                <ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>
              } />
              <Route path="/dashboard/owner/salons" element={
                <ProtectedRoute role="owner"><OwnerSalons /></ProtectedRoute>
              } />
              <Route path="/dashboard/owner/bookings" element={
                <ProtectedRoute role="owner"><OwnerBookings /></ProtectedRoute>
              } />
              <Route path="/dashboard/owner/salon/new" element={
                <ProtectedRoute role="owner"><AddSalon /></ProtectedRoute>
              } />
              <Route path="/dashboard/owner/salon/:id/edit" element={
                <ProtectedRoute role="owner"><EditSalon /></ProtectedRoute>
              } />
              <Route path="/dashboard/owner/salon/:id/services" element={
                <ProtectedRoute role="owner"><ManageServices /></ProtectedRoute>
              } />
              <Route path="/dashboard/admin" element={
                <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
              } />
            </Routes>
        </main>
      </div>
      {!user && <Footer />}
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppLayout />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

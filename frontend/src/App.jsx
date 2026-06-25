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
import ManageServices from './pages/ManageServices';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-container container py-3xl text-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (role && user?.role !== role) {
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

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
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
              <Route path="/dashboard/owner" element={
                <ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>
              } />
              <Route path="/dashboard/owner/salon/new" element={
                <ProtectedRoute role="owner"><AddSalon /></ProtectedRoute>
              } />
              <Route path="/dashboard/owner/salon/:id/services" element={
                <ProtectedRoute role="owner"><ManageServices /></ProtectedRoute>
              } />
              <Route path="/dashboard/admin" element={
                <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

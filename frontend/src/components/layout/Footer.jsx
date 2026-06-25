import { Link } from 'react-router-dom';
import {
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaLinkedin
} from "react-icons/fa";
import { Scissors } from "lucide-react";
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-brand">
          <Link to="/" className="d-flex align-center gap-sm">
            <Scissors className="logo-icon" size={24} />
            <span className="font-bold text-xl">SalonVerse</span>
          </Link>
          <p className="mt-sm text-muted">
            Discover, Book & Experience the Best Salons in Hyderabad.
          </p>
        </div>
        
        <div className="footer-links">
          <h4 className="font-semibold mb-sm">Quick Links</h4>
          <Link to="/salons">Browse Salons</Link>
          <Link to="/ai-assistant">AI Beauty Assistant</Link>
          <Link to="/register">Join as Partner</Link>
        </div>

        <div className="footer-contact">
          <h4 className="font-semibold mb-sm">Contact Us</h4>
          <p>Email: support@salonverse.com</p>
          <p>Phone: +91 98765 43210</p>
          <div className="social-icons d-flex gap-sm mt-sm">
            <a href="#" className="social-link"><FaInstagram size={20} /></a>
            <a href="#" className="social-link"><FaTwitter size={20} /></a>
            <a href="#" className="social-link"><FaFacebook size={20} /></a>
          </div>
        </div>
      </div>
      <div className="footer-bottom text-center">
        <p>&copy; {new Date().getFullYear()} SalonVerse. Built for AI Startup Buildathon 2026.</p>
      </div>
    </footer>
  );
};

export default Footer;

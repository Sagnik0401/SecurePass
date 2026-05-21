import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="logo-icon">🔐</span>
          <span className="brand-name">SecurePass</span>
        </div>
        
        <div className="navbar-links">
          <button
            onClick={() => navigate('/')}
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
          >
            Generator
          </button>
          
          <button
            onClick={() => navigate('/login')}
            className={`nav-link ${isActive('/login') ? 'active' : ''}`}
          >
            Login
          </button>
          
          {user && (
            <button
              onClick={() => navigate('/secure-folder')}
              className={`nav-link ${isActive('/secure-folder') ? 'active' : ''}`}
            >
              Secure Folder
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

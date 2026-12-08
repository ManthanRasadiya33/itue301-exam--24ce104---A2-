import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? '/my-parcels' : '/'} className="navbar-brand">
        Swift<span>Parcel</span>
      </Link>

      <div className="navbar-links">
        {token ? (
          <>
            <Link to="/book" className="nav-link">
              Book Parcel
            </Link>
            <Link to="/my-parcels" className="nav-link">
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className="nav-link">
                Agent Panel
              </Link>
            )}
            <div className="nav-user">
              <span>{customer?.name || 'User'}</span>
              <span className="role-pill">{role}</span>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <Link to="/" className="nav-link">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default NavBar;

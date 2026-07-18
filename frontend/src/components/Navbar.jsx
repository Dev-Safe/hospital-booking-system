import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const authed = Boolean(localStorage.getItem('hbs_token'));

  function logout() {
    localStorage.removeItem('hbs_token');
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/doctors" className="brand">Smart Hospital Booking</Link>
      <div className="nav-links">
        {authed ? (
          <>
            <Link to="/doctors">Doctors</Link>
            <Link to="/appointments">My Appointments</Link>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

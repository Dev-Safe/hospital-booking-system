import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import DoctorList from './pages/DoctorList.jsx';
import BookAppointment from './pages/BookAppointment.jsx';
import MyAppointments from './pages/MyAppointments.jsx';

function isAuthenticated() {
  return Boolean(localStorage.getItem('hbs_token'));
}

function PrivateRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/doctors" element={<PrivateRoute><DoctorList /></PrivateRoute>} />
          <Route path="/book/:doctorId" element={<PrivateRoute><BookAppointment /></PrivateRoute>} />
          <Route path="/appointments" element={<PrivateRoute><MyAppointments /></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/doctors" replace />} />
        </Routes>
      </main>
    </>
  );
}

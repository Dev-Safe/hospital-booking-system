import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../services/api.js';

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await register({ ...form, role: 'patient' });
      localStorage.setItem('hbs_token', data.token);
      navigate('/doctors');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  }

  return (
    <div className="card">
      <h2>Create a Patient Account</h2>
      <form onSubmit={handleSubmit}>
        <label>Full Name</label>
        <input value={form.fullName} onChange={update('fullName')} required />
        <label>Email</label>
        <input type="email" value={form.email} onChange={update('email')} required />
        <label>Password</label>
        <input type="password" value={form.password} onChange={update('password')} required minLength={8} />
        {error && <p className="error">{error}</p>}
        <button type="submit">Register</button>
      </form>
    </div>
  );
}

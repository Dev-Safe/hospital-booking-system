import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoctorSlots, bookAppointment } from '../services/api.js';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [department, setDepartment] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');

  async function fetchSlots(e) {
    e.preventDefault();
    const { data } = await getDoctorSlots(doctorId, date);
    setSlots(data.availableSlots);
  }

  async function book(slotISO) {
    try {
      await bookAppointment({
        doctorId,
        department,
        scheduledAt: slotISO,
        reasonForVisit: reason
      });
      setMessage('Appointment booked successfully!');
      setTimeout(() => navigate('/appointments'), 1200);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Booking failed');
    }
  }

  return (
    <div className="card">
      <h2>Book an Appointment</h2>
      <form onSubmit={fetchSlots}>
        <label>Department</label>
        <input value={department} onChange={(e) => setDepartment(e.target.value)} required />
        <label>Reason for visit</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)} />
        <label>Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <button type="submit">Find Available Slots</button>
      </form>
      {message && <p>{message}</p>}
      <div className="slot-grid">
        {slots.map((s) => (
          <button key={s} className="slot" onClick={() => book(s)}>
            {new Date(s).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </button>
        ))}
        {slots.length === 0 && date && <p>No open slots for this date — try another day.</p>}
      </div>
    </div>
  );
}

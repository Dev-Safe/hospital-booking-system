import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listDoctors } from '../services/api.js';

export default function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [department, setDepartment] = useState('');

  useEffect(() => {
    listDoctors(department || undefined).then((res) => setDoctors(res.data)).catch(() => setDoctors([]));
  }, [department]);

  return (
    <div>
      <h2>Available Doctors</h2>
      <input
        placeholder="Filter by department (e.g. Cardiology)"
        value={department}
        onChange={(e) => setDepartment(e.target.value)}
      />
      <div className="grid">
        {doctors.map((doc) => (
          <div className="card" key={doc.id}>
            <h3>{doc.fullName}</h3>
            <p>{doc.specialty} — {doc.department}</p>
            <Link to={`/book/${doc.id}`}>Book Appointment</Link>
          </div>
        ))}
        {doctors.length === 0 && <p>No doctors found.</p>}
      </div>
    </div>
  );
}

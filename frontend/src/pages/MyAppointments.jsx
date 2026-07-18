import React, { useEffect, useState } from 'react';
import { myAppointments, cancelAppointment } from '../services/api.js';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);

  function load() {
    myAppointments().then((res) => setAppointments(res.data)).catch(() => setAppointments([]));
  }

  useEffect(load, []);

  async function handleCancel(id) {
    await cancelAppointment(id);
    load();
  }

  return (
    <div>
      <h2>My Appointments</h2>
      <table>
        <thead>
          <tr><th>Department</th><th>When</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id}>
              <td>{a.department}</td>
              <td>{new Date(a.scheduledAt).toLocaleString()}</td>
              <td>{a.status}</td>
              <td>
                {a.status !== 'cancelled' && (
                  <button onClick={() => handleCancel(a.id)}>Cancel</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {appointments.length === 0 && <p>No appointments yet.</p>}
    </div>
  );
}

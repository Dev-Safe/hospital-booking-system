const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/models/Appointment');
jest.mock('../src/services/slotEngine');

const Appointment = require('../src/models/Appointment');
const { isSlotFree } = require('../src/services/slotEngine');
const app = require('../src/server');

function tokenFor(role = 'patient') {
  return jwt.sign(
    { id: 'user-1', email: 'p@example.com', role },
    process.env.JWT_SECRET || 'dev_secret_change_me',
    { expiresIn: '1h' }
  );
}

describe('POST /api/appointments', () => {
  afterEach(() => jest.clearAllMocks());

  it('rejects unauthenticated requests', async () => {
    const res = await request(app).post('/api/appointments').send({});
    expect(res.statusCode).toBe(401);
  });

  it('rejects a doctor attempting to book on behalf of a patient (role check)', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenFor('doctor')}`)
      .send({
        doctorId: '11111111-1111-1111-1111-111111111111',
        department: 'Cardiology',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      });
    expect(res.statusCode).toBe(403);
  });

  it('rejects booking a slot that is already taken', async () => {
    isSlotFree.mockResolvedValue(false);
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenFor('patient')}`)
      .send({
        doctorId: '11111111-1111-1111-1111-111111111111',
        department: 'Cardiology',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      });
    expect(res.statusCode).toBe(409);
  });

  it('books an appointment successfully when the slot is free', async () => {
    isSlotFree.mockResolvedValue(true);
    Appointment.create.mockResolvedValue({
      id: 'appt-1',
      status: 'pending',
      department: 'Cardiology'
    });

    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenFor('patient')}`)
      .send({
        doctorId: '11111111-1111-1111-1111-111111111111',
        department: 'Cardiology',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('pending');
  });
});

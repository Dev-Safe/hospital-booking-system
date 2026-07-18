const request = require('supertest');

// Mock the DB layer so integration tests can run without a live Postgres instance
// in CI environments that don't provision one; the Jenkins pipeline additionally
// runs these against a real Dockerised Postgres service container (see Jenkinsfile).
const User = require('../src/models/User');
jest.spyOn(User, 'findOne').mockImplementation(() => Promise.resolve(null));
jest.spyOn(User, 'create').mockImplementation(() => Promise.resolve({}));
const app = require('../src/server');

describe('POST /api/auth/register', () => {
  afterEach(() => jest.clearAllMocks());

  it('rejects registration with an invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ fullName: 'Jane Doe', email: 'not-an-email', password: 'password123' });

    expect(res.statusCode).toBe(400);
  });

  it('rejects registration with a short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ fullName: 'Jane Doe', email: 'jane@example.com', password: '123' });

    expect(res.statusCode).toBe(400);
  });

  it('creates a new user and returns a JWT when input is valid', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      id: 'uuid-1',
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      role: 'patient'
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ fullName: 'Jane Doe', email: 'jane@example.com', password: 'password123' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('jane@example.com');
  });

  it('rejects registration when the email is already taken', async () => {
    User.findOne.mockResolvedValue({ id: 'existing-user' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ fullName: 'Jane Doe', email: 'jane@example.com', password: 'password123' });

    expect(res.statusCode).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  afterEach(() => jest.clearAllMocks());

  it('rejects login with wrong credentials', async () => {
    User.findOne.mockResolvedValue(null);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nouser@example.com', password: 'password123' });

    expect(res.statusCode).toBe(401);
  });
});

describe('GET /health', () => {
  it('returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

// Set mock env vars for Supabase
process.env.SUPABASE_URL = 'https://mock.supabase.co';
process.env.SUPABASE_ANON_KEY = 'mock-key';

// Mock Supabase auth
jest.mock('../../../src/config/auth');
const { verifySupabaseToken } = require('../../../src/config/auth');

// Mock the database
jest.mock('../../../src/config/database');
const pool = require('../../../src/config/database');

const request = require('supertest');
const app = require('../../../src/app');

describe('Inputs API', () => {
  let token = 'mock-supabase-token';

  beforeAll(async () => {
    // Mock the verifySupabaseToken to return a mock user
    verifySupabaseToken.mockResolvedValue({
      id: 'user-id',
      email: 'test@example.com',
      app_metadata: { role: 'admin' },
      user_metadata: {}
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/inputs', () => {
    it('should return 200 and empty array when no inputs exist', async () => {
      pool.query.mockResolvedValue({ rows: [] });
      const response = await request(app)
        .get('/api/inputs')
        .set('Authorization', `Bearer ${token}`);
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toEqual([]);
    });
  });

  describe('POST /api/inputs', () => {
    it('should create a new input and return 201', async () => {
      const mockRow = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        normalized_name: 'Test Flour',
        unit: 'kg',
        created_at: new Date(),
        updated_at: new Date()
      };
      pool.query.mockResolvedValue({ rows: [mockRow] });
      const newInput = {
        normalized_name: 'Test Flour',
        unit: 'kg'
      };
      const response = await request(app)
        .post('/api/inputs')
        .set('Authorization', `Bearer ${token}`)
        .send(newInput);
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.normalized_name).toBe(newInput.normalized_name);
      expect(response.body.unit).toBe(newInput.unit);
    });

    it('should return 400 for invalid data', async () => {
      // No mock needed, validation happens before query
      const response = await request(app)
        .post('/api/inputs')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 409 for duplicate normalized_name', async () => {
      const error = new Error('duplicate key value violates unique constraint');
      error.code = '23505';
      pool.query.mockRejectedValue(error);
      const duplicateInput = {
        normalized_name: 'Test Flour',
        unit: 'g'
      };
      const response = await request(app)
        .post('/api/inputs')
        .set('Authorization', `Bearer ${token}`)
        .send(duplicateInput);
      expect(response.status).toBe(409);
    });
  });

  describe('GET /api/inputs/:id', () => {
    it('should return 404 for non-existent input', async () => {
      pool.query.mockResolvedValue({ rows: [] });
      const response = await request(app)
        .get('/api/inputs/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${token}`);
      expect(response.status).toBe(404);
    });
  });
});
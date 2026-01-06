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

describe('Products API', () => {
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

  describe('GET /api/products', () => {
    it('should return 200 and empty array when no products exist', async () => {
      pool.query.mockResolvedValue({ rows: [] });
      const response = await request(app)
        .get('/api/products')
        .set('Authorization', `Bearer ${token}`);
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toEqual([]);
    });
  });

  describe('POST /api/products', () => {
    it('should create a new product and return 201', async () => {
      const mockRow = {
        id: '123e4567-e89b-12d3-a456-426614174001',
        name: 'Test Product',
        category: 'Test Category',
        created_at: new Date(),
        updated_at: new Date()
      };
      pool.query.mockResolvedValue({ rows: [mockRow] });
      const newProduct = {
        name: 'Test Product',
        category: 'Test Category'
      };
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send(newProduct);
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(newProduct.name);
    });
  });
});
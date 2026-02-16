const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/config/database');

let token;
let boardId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  // Create test user
  await request(app)
    .post('/api/auth/signup')
    .send({
      name: 'Board Test User',
      email: 'boardtest@example.com',
      password: 'password123'
    });

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'boardtest@example.com',
      password: 'password123'
    });

  token = loginRes.body.data.token;
});

afterAll(async () => {
  await sequelize.close();
});

describe('Board API', () => {
  describe('POST /api/boards', () => {
    it('should create a board', async () => {
      const res = await request(app)
        .post('/api/boards')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Board',
          description: 'A test board'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.board.title).toBe('Test Board');
      boardId = res.body.data.board.id;
    });
  });

  describe('GET /api/boards', () => {
    it('should return user boards', async () => {
      const res = await request(app)
        .get('/api/boards')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/boards/:id', () => {
    it('should return board details', async () => {
      const res = await request(app)
        .get(`/api/boards/${boardId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.board.id).toBe(boardId);
    });
  });

  describe('PUT /api/boards/:id', () => {
    it('should update a board', async () => {
      const res = await request(app)
        .put(`/api/boards/${boardId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated Board Title' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.board.title).toBe('Updated Board Title');
    });
  });
});
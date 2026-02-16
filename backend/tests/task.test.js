const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/config/database');

let token;
let boardId;
let listId;
let taskId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  await request(app)
    .post('/api/auth/signup')
    .send({
      name: 'Task Test User',
      email: 'tasktest@example.com',
      password: 'password123'
    });

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'tasktest@example.com',
      password: 'password123'
    });

  token = loginRes.body.data.token;

  // Create a board
  const boardRes = await request(app)
    .post('/api/boards')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Task Test Board' });

  boardId = boardRes.body.data.board.id;

  // Create a list
  const listRes = await request(app)
    .post('/api/lists')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Test List', board_id: boardId });

  listId = listRes.body.data.list.id;
});

afterAll(async () => {
  await sequelize.close();
});

describe('Task API', () => {
  describe('POST /api/tasks', () => {
    it('should create a task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Task',
          description: 'A test task',
          list_id: listId,
          board_id: boardId,
          priority: 'high'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.task.title).toBe('Test Task');
      taskId = res.body.data.task.id;
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('should return task details', async () => {
      const res = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.task.id).toBe(taskId);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update a task', async () => {
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated Task', priority: 'urgent' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.task.title).toBe('Updated Task');
      expect(res.body.data.task.priority).toBe('urgent');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete a task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
    });
  });
});
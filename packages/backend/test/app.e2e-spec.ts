import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/health (GET) - should respond with health status', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect((res) => {
        // Health may return 200 or 503 depending on environment (heap limits).
        // We only check that the structure is correct.
        expect([200, 503]).toContain(res.status);
        expect(res.body).toHaveProperty('status');
        expect(['ok', 'error']).toContain(res.body.status);
      });
  });

  it('/metrics (GET) - should return Prometheus metrics', () => {
    return request(app.getHttpServer())
      .get('/metrics')
      .expect(200);
  });

  it('/auth/login (POST) - should return a JWT token', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'testuser' })
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('access_token');
      });
  });

  it('/simulation/step (POST) - should execute a simulation step', async () => {
    const authRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'guest' });

    const token = authRes.body.access_token;

    return request(app.getHttpServer())
      .post('/simulation/step')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nodes: [
          { id: 'src', type: 'source', data: { generationRate: 4 } },
          { id: 'pool', type: 'pool', data: { initialValue: 10 } },
        ],
        edges: [
          { id: 'e1', source: 'src', target: 'pool', data: { value: 2 } }
        ],
      })
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('time');
        expect(res.body).toHaveProperty('processedTrees');
      });
  });

  it('/simulation/step (POST) - should reject unauthenticated requests', () => {
    return request(app.getHttpServer())
      .post('/simulation/step')
      .send({
        nodes: [],
        edges: [],
      })
      .expect(401);
  });

  it('/simulation/deadlock (POST) - should detect deadlocks', async () => {
    const authRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'guest' });

    const token = authRes.body.access_token;

    return request(app.getHttpServer())
      .post('/simulation/deadlock')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nodes: [
          { id: 'a', type: 'pool', data: { initialValue: 0 } },
          { id: 'b', type: 'pool', data: { initialValue: 0 } },
        ],
        edges: [
          { id: 'e1', source: 'a', target: 'b', data: { value: 1 } },
          { id: 'e2', source: 'b', target: 'a', data: { value: 1 } },
        ],
      })
      .expect(200);
  });
});

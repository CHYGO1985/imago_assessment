import request from 'supertest';
import express, { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import validateSearchMediaOnES from '../media.validation';

describe('validateSearchMediaOnES middleware', () => {
  let app: express.Application;

  beforeAll(() => {
    app = express();
    app.get('/test', validateSearchMediaOnES, (req: Request, res: Response) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      return res.status(200).json({});
    });
  });

  it('passes when no query params are provided', async () => {
    const response = await request(app).get('/test');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({});
  });

  it('accepts valid query string', async () => {
    const response = await request(app).get('/test').query({ query: 'foo' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({});
  });

  it('accepts valid page and size integers', async () => {
    const response = await request(app)
      .get('/test')
      .query({ page: '3', size: '50' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({});
  });

  it('rejects non-integer page', async () => {
    const response = await request(app).get('/test').query({ page: '0' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'page', msg: 'Invalid value' }),
      ]),
    );
  });

  it('rejects size below 1', async () => {
    const response = await request(app).get('/test').query({ size: '0' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'size', msg: 'Invalid value' }),
      ]),
    );
  });

  it('rejects size above 100', async () => {
    const response = await request(app).get('/test').query({ size: '101' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'size', msg: 'Invalid value' }),
      ]),
    );
  });

  it('rejects non-string query parameter when present (array)', async () => {
    // sending query[]=1 makes express interpret query as an array
    const response = await request(app).get('/test?query[]=1&query[]=2');
    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: 'query', msg: 'Invalid value' }),
      ]),
    );
  });
});

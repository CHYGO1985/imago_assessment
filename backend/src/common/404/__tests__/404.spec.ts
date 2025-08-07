import request from 'supertest';
import express, { Express } from 'express';
import httpStatus from 'http-status';
import http404Router from '../404.router';

describe('Http 404 Router', () => {
  let app: Express;

  beforeAll(() => {
    app = express();
    app.use(http404Router);
  });

  const notFoundMessage = httpStatus[httpStatus.NOT_FOUND];

  const cases: Array<[string, string]> = [
    ['GET', '/does/not/exist'],
    ['POST', '/foo'],
    ['PUT', '/bar/baz'],
    ['DELETE', '/anything'],
    ['PATCH', '/who/knows'],
  ];

  it.each(cases)('responds 404 for %s %s', async (method, path) => {
    const req = (request(app) as any)[method.toLowerCase()](path);
    const res = await req;
    expect(res.status).toBe(httpStatus.NOT_FOUND);
    if (method !== 'HEAD') {
      expect(res.body).toBe(notFoundMessage);
    }
  });
});

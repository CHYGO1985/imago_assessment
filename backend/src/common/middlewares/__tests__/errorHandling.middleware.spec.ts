import express, { Application } from 'express';
import request from 'supertest';
import httpStatus from 'http-status';

import AppError from 'common/utils/appError';
import errorHandler from 'common/utils/errorHandler';
import errorHandling from 'common/middlewares/errorHandling.middleware';

jest.mock('common/utils/errorHandler', () => ({
  handleError: jest.fn(),
  isTrustedError: jest.fn(),
}));

describe('errorHandling middleware', () => {
  let app: Application;

  beforeEach(() => {
    jest.clearAllMocks();
    app = express();

    app.get('/trusted', () => {
      throw new AppError(400, 'Bad Request');
    });
    app.get('/untrusted', () => {
      throw new Error('Something went wrong');
    });

    app.use(errorHandling);
  });

  it('should handle trusted AppError with its httpCode and message', async () => {
    // Simulate errorHandler recognizing trusted errors
    (errorHandler.isTrustedError as jest.Mock).mockReturnValue(true);

    const res = await request(app).get('/trusted');

    expect(errorHandler.handleError).toHaveBeenCalledWith(expect.any(AppError));
    expect(errorHandler.isTrustedError).toHaveBeenCalledWith(
      expect.any(AppError),
    );

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Bad Request' });
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  it('should handle untrusted Error as 500 Internal Server Error', async () => {
    // Simulate errorHandler marking it untrusted
    (errorHandler.isTrustedError as jest.Mock).mockReturnValue(false);

    const res = await request(app).get('/untrusted');

    expect(errorHandler.handleError).toHaveBeenCalledWith(expect.any(Error));
    expect(errorHandler.isTrustedError).toHaveBeenCalledWith(expect.any(Error));

    expect(res.status).toBe(httpStatus.INTERNAL_SERVER_ERROR);
    expect(res.body).toEqual({
      error: httpStatus[httpStatus.INTERNAL_SERVER_ERROR],
    });
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});

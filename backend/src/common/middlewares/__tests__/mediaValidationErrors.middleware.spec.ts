import { Request, Response, NextFunction } from 'express';
import httpStatus from 'http-status';
import { validationResult } from 'express-validator';
import AppError from 'common/utils/appError';
import handleMediaValidationErrors from 'common/middlewares/mediaValidationErrors.middleware';

jest.mock('express-validator');

describe('handleMediaValidationErrors middleware', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    req = {} as Request;
    res = {} as Response;
    next = jest.fn() as jest.MockedFunction<NextFunction>;
    (validationResult as unknown as jest.Mock).mockReset();
  });

  it('should call next() without arguments when there are no validation errors', () => {
    // Mock validationResult to return isEmpty() = true
    (validationResult as unknown as jest.Mock).mockReturnValue({
      isEmpty: () => true,
      array: () => [],
    });

    handleMediaValidationErrors(req as Request, res as Response, next);

    expect(validationResult).toHaveBeenCalledWith(req);
    expect(next).toHaveBeenCalledWith();
  });

  it('should call next(err) with AppError when there are validation errors', () => {
    const fakeErrors = [
      { type: 'body', msg: 'Must include media url' },
      { type: 'file', msg: 'Unsupported file type' },
    ];
    (validationResult as unknown as jest.Mock).mockReturnValue({
      isEmpty: () => false,
      array: () => fakeErrors,
    });

    handleMediaValidationErrors(req as Request, res as Response, next);

    expect(validationResult).toHaveBeenCalledWith(req);
    expect(next).toHaveBeenCalledTimes(1);
    const passedError = (next as jest.Mock).mock.calls[0][0];

    expect(passedError).toBeInstanceOf(AppError);
    expect(passedError.httpCode).toBe(httpStatus.BAD_REQUEST);
    expect(passedError.message).toBe(
      'Validation failed: body: Must include media url; file: Unsupported file type',
    );
  });
});

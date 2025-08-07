import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import httpStatus from 'http-status';
import AppError from '../utils/appError';

const handleMediaValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const msgs = errors.array().map((err) => `${err.type}: ${err.msg}`);
    return next(
      new AppError(
        httpStatus.BAD_REQUEST,
        `Validation failed: ${msgs.join('; ')}`,
      ),
    );
  }
  return next();
};

export default handleMediaValidationErrors;

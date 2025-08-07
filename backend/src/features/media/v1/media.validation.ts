import { query } from 'express-validator';

const validateSearchMediaOnES = [
  query('query').optional().isString(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('size').optional().isInt({ min: 1, max: 100 }).toInt(),
];

export default validateSearchMediaOnES;

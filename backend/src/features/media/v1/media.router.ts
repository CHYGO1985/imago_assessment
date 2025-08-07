import { Router } from 'express';
import mediaSearchHandler from './media.controller';
import validateSearchMedia from './media.validation';
import handleMediaValidationErrors from '../../../common/middlewares/mediaValidationErrors.middleware';

const router = Router();

router.get(
  '/search',
  validateSearchMedia,
  handleMediaValidationErrors,
  mediaSearchHandler,
);

export default router;

import { Router } from 'express';

import V1MediaRouter from './features/media/v1/media.router';

const router: Router = Router();
router.use('/v1/media', V1MediaRouter);

export default router;

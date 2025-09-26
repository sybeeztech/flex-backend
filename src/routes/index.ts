import { Router } from 'express';
import reviewsRouter from './reviews';
import propertiesRouter from './properties';

const router = Router();

router.use('/reviews', reviewsRouter);
router.use('/properties', propertiesRouter);

router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;
import { Router } from 'express';
import { PropertiesController } from '../controllers/propertiesController';

const router = Router();
const propertiesController = new PropertiesController();

router.get('/', propertiesController.getProperties);
router.get('/:id', propertiesController.getPropertyById);
router.get('/:id/metrics', propertiesController.getPropertyMetrics);

export default router;
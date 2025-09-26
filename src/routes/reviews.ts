// routes/reviews.ts
import { Router } from 'express';
import { ReviewsController } from '../controllers/reviewsController';

const router = Router();
const reviewsController = new ReviewsController();

// Existing routes
router.get('/', reviewsController.getReviews);
router.get('/summary', reviewsController.getReviewsSummary);
router.get('/:id', reviewsController.getReviewById);
router.patch('/:id/approval', reviewsController.updateReviewApproval);

// New Google reviews routes - FIXED: using the correct method name
router.post('/properties/:propertyId/sync-google', reviewsController.syncGoogleReviews);
router.get('/properties/:propertyId/google', reviewsController.getGoogleReviewsForProperty);

export default router;
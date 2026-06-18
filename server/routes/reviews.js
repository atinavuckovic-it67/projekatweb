import express from 'express';
import { protect, admin } from '../middleware/auth.js';
import { getProductReviews, addReview, deleteReview } from '../controllers/reviewController.js';

const router = express.Router();

router.get('/:productId', getProductReviews);
router.post('/:productId', protect, addReview);
router.delete('/:id', protect, admin, deleteReview);

export default router;

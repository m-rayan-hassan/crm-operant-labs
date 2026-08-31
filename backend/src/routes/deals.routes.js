import express from 'express';
import { getDeals, createDeal, updateDeal, updateDealStage, deleteDeal } from '../controllers/deals.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();
router.use(protect);

router.get('/', getDeals);
router.post('/', createDeal);
router.put('/:id', updateDeal);
router.patch('/:id/stage', updateDealStage);
router.delete('/:id', deleteDeal);

export default router;

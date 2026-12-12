import { Router } from 'express'
import {
  createOrder,
  myOrders,
  sellerOrders,
  updateOrderStatus,
} from '../controllers/orderController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/', requireAuth, createOrder)
router.get('/mine', requireAuth, myOrders)
router.get('/seller', requireAuth, sellerOrders)
router.patch('/:id/status', requireAuth, updateOrderStatus)

export default router

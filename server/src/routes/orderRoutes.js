const express = require('express');
const { orderController } = require('../controllers');
const { verifyToken, restrictTo } = require('../middleware');

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// إحصائيات الطلبات
router.get('/stats', orderController.getOrderStats);

// CRUD
router
  .route('/')
  .get(orderController.getAllOrders)
  .post(restrictTo('admin'), orderController.createOrder);

router
  .route('/:id')
  .get(orderController.getOrder)
  .patch(restrictTo('admin'), orderController.updateOrder)
  .delete(restrictTo('admin'), orderController.deleteOrder);

// تحديث حالة الطلب
router.patch(
  '/:id/status',
  restrictTo('admin'),
  orderController.updateOrderStatus
);

// تحديث حالة الدفع
router.patch(
  '/:id/payment-status',
  restrictTo('admin'),
  orderController.updatePaymentStatus
);

// تحديث معلومات التتبع
router.patch(
  '/:id/tracking',
  restrictTo('admin'),
  orderController.updateTracking
);

module.exports = router;

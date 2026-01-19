const express = require('express');
const { customerController } = require('../controllers');
const { verifyToken, restrictTo } = require('../middleware');

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// إحصائيات العملاء
router.get('/stats', customerController.getCustomerStats);

// CRUD
router
  .route('/')
  .get(customerController.getAllCustomers)
  .post(restrictTo('admin'), customerController.createCustomer);

router
  .route('/:id')
  .get(customerController.getCustomer)
  .patch(restrictTo('admin'), customerController.updateCustomer)
  .delete(restrictTo('admin'), customerController.deleteCustomer);

module.exports = router;

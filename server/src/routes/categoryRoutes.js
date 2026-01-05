const express = require('express');
const { categoryController } = require('../controllers');
const { verifyToken, restrictTo } = require('../middleware');

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// CRUD
router
  .route('/')
  .get(categoryController.getAllCategories)
  .post(restrictTo('admin'), categoryController.createCategory);

router
  .route('/:id')
  .get(categoryController.getCategory)
  .patch(restrictTo('admin'), categoryController.updateCategory)
  .delete(restrictTo('admin'), categoryController.deleteCategory);

// تفعيل/إلغاء تفعيل
router.patch(
  '/:id/toggle-active',
  restrictTo('admin'),
  categoryController.toggleActive
);

module.exports = router;

const express = require('express');
const { productController } = require('../controllers');
const { verifyToken, restrictTo } = require('../middleware');

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// الحصول على المنتجات منخفضة المخزون
router.get('/low-stock', productController.getLowStockProducts);

// إحصائيات المنتجات
router.get('/stats', productController.getProductStats);

// تحديث مجموعة منتجات متعددة
router.patch('/bulk-collection', restrictTo('admin'), productController.bulkUpdateCollection);

// تحديث تصنيف منتجات متعددة
router.patch('/bulk-category', restrictTo('admin'), productController.bulkUpdateCategory);

// بيانات المخزون
router.get('/inventory', restrictTo('admin'), productController.getInventory);

// CRUD العام
router
  .route('/')
  .get(productController.getAllProducts)
  .post(restrictTo('admin'), productController.createProduct);

router
  .route('/:id')
  .get(productController.getProduct)
  .patch(restrictTo('admin'), productController.updateProduct)
  .delete(restrictTo('admin'), productController.deleteProduct);

// تحديث المخزون
router.patch(
  '/:id/stock',
  restrictTo('admin'),
  productController.updateStock
);

// تفعيل/إلغاء تفعيل
router.patch(
  '/:id/toggle-active',
  restrictTo('admin'),
  productController.toggleActive
);

module.exports = router;

const express = require('express');
const { collectionController } = require('../controllers');
const { verifyToken, restrictTo } = require('../middleware');

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// CRUD
router
  .route('/')
  .get(collectionController.getAllCollections)
  .post(restrictTo('admin'), collectionController.createCollection);

router
  .route('/:id')
  .get(collectionController.getCollection)
  .patch(restrictTo('admin'), collectionController.updateCollection)
  .delete(restrictTo('admin'), collectionController.deleteCollection);

// تفعيل/إلغاء تفعيل
router.patch(
  '/:id/toggle-active',
  restrictTo('admin'),
  collectionController.toggleActive
);

// مميز/غير مميز
router.patch(
  '/:id/toggle-featured',
  restrictTo('admin'),
  collectionController.toggleFeatured
);

module.exports = router;

const express = require('express');
const { userController } = require('../controllers');
const { verifyToken, restrictTo } = require('../middleware');

const router = express.Router();

// جميع المسارات محمية ومخصصة للمدير فقط
router.use(verifyToken, restrictTo('admin'));

// إحصائيات المستخدمين
router.get('/stats', userController.getUserStats);

// CRUD
router
  .route('/')
  .get(userController.getAllUsers)
  .post(userController.createUser);

router
  .route('/:id')
  .get(userController.getUser)
  .patch(userController.updateUser)
  .delete(userController.deleteUser);

// تفعيل/إلغاء تفعيل
router.patch('/:id/toggle-active', userController.toggleActive);

// تغيير الصلاحية
router.patch('/:id/change-role', userController.changeRole);

module.exports = router;

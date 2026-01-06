const express = require('express');
const { dashboardController } = require('../controllers');
const { verifyToken, restrictTo } = require('../middleware');

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// إحصائيات لوحة التحكم الكاملة (متاحة لجميع المستخدمين)
router.get('/stats', dashboardController.getDashboardStats);

// إحصائيات سريعة
router.get('/quick-stats', dashboardController.getQuickStats);

module.exports = router;

const express = require('express');
const { authController } = require('../controllers');
const { verifyToken, authLimiter } = require('../middleware');

const router = express.Router();

// تسجيل مستخدم جديد (للعملاء)
router.post('/register', authLimiter, authController.register);

// تسجيل الدخول (مع Rate Limiting)
router.post('/login', authLimiter, authController.login);

// تسجيل الخروج
router.post('/logout', authController.logout);

// المسارات المحمية (تتطلب تسجيل الدخول)
router.use(verifyToken);

// الحصول على معلومات المستخدم الحالي
router.get('/me', authController.getMe);

// تحديث كلمة المرور
router.patch('/update-password', authController.updatePassword);

// تحديث الملف الشخصي
router.patch('/update-profile', authController.updateProfile);

module.exports = router;

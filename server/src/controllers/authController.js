const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');
const { AppError, catchAsync } = require('../utils');

/**
 * Generate JWT token
 */
const signToken = (id) => {
  return jwt.sign({ id }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

/**
 * Send token response with cookie
 */
const createSendToken = (user, statusCode, res, message) => {
  const token = signToken(user._id);

  const cookieOptions = {
    expires: new Date(
      Date.now() + config.jwt.cookieExpiresIn * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: config.server.nodeEnv === 'production',
    sameSite: 'lax',
  };

  res.cookie('jwt', token, cookieOptions);

  // Remove password from output
  const userResponse = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };

  res.status(statusCode).json({
    status: 'success',
    message,
    token,
    data: {
      user: userResponse,
    },
  });
};

/**
 * @route   POST /api/auth/register
 * @desc    تسجيل مستخدم جديد (للعملاء فقط)
 * @access  Public
 */
exports.register = catchAsync(async (req, res, next) => {
  console.log('📝 Register Request Body:', req.body);
  
  const { name, email, password, confirmPassword } = req.body;

  // 1) التحقق من البيانات المطلوبة
  if (!name || !email || !password || !confirmPassword) {
    console.log('❌ Missing fields');
    return next(new AppError('الرجاء إدخال جميع الحقول المطلوبة', 400));
  }

  // 2) التحقق من تطابق كلمة المرور
  if (password !== confirmPassword) {
    console.log('❌ Passwords do not match');
    return next(new AppError('كلمة المرور وتأكيد كلمة المرور غير متطابقين', 400));
  }

  // 3) التحقق من طول كلمة المرور
  if (password.length < 8) {
    console.log('❌ Password too short');
    return next(new AppError('كلمة المرور يجب أن تكون 8 أحرف على الأقل', 400));
  }

  // 4) التحقق من عدم وجود المستخدم مسبقاً
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    console.log('❌ User already exists');
    return next(new AppError('البريد الإلكتروني مستخدم بالفعل', 400));
  }

  console.log('✅ All validations passed, creating user...');

  // 5) إنشاء المستخدم (role سيكون user تلقائياً)
  const user = await User.create({
    name,
    email,
    password,
    role: 'user', // دائماً user للتسجيل العام
  });

  console.log('✅ User created successfully:', user._id);

  // 6) إرسال رمز التوثيق
  createSendToken(user, 201, res, 'تم إنشاء الحساب بنجاح');
});

/**
 * @route   POST /api/auth/login
 * @desc    تسجيل دخول المستخدم (User أو Admin)
 * @access  Public
 */
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // 1) التحقق من وجود البريد الإلكتروني وكلمة المرور
  if (!email || !password) {
    return next(new AppError('الرجاء إدخال البريد الإلكتروني وكلمة المرور', 400));
  }

  // 2) التحقق من وجود المستخدم وصحة كلمة المرور
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('البريد الإلكتروني أو كلمة المرور غير صحيحة', 401));
  }

  // 3) التحقق من أن الحساب نشط
  if (!user.isActive) {
    return next(new AppError('تم تعطيل حسابك. الرجاء التواصل مع الدعم الفني', 403));
  }

  // 4) إرسال رمز التوثيق
  createSendToken(user, 200, res, 'تم تسجيل الدخول بنجاح');
});

/**
 * @route   POST /api/auth/logout
 * @desc    تسجيل خروج المستخدم
 * @access  Private
 */
exports.logout = catchAsync(async (req, res, next) => {
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    status: 'success',
    message: 'تم تسجيل الخروج بنجاح',
  });
});

/**
 * @route   GET /api/auth/me
 * @desc    الحصول على معلومات المستخدم الحالي
 * @access  Private
 */
exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    status: 'success',
    data: {
      user,
    },
  });
});

/**
 * @route   PATCH /api/auth/update-password
 * @desc    تحديث كلمة المرور
 * @access  Private
 */
exports.updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  // 1) التحقق من البيانات المدخلة
  if (!currentPassword || !newPassword || !confirmPassword) {
    return next(new AppError('الرجاء إدخال جميع الحقول المطلوبة', 400));
  }

  if (newPassword !== confirmPassword) {
    return next(new AppError('كلمة المرور الجديدة وتأكيد كلمة المرور غير متطابقين', 400));
  }

  if (newPassword.length < 8) {
    return next(new AppError('كلمة المرور يجب أن تكون 8 أحرف على الأقل', 400));
  }

  // 2) الحصول على المستخدم
  const user = await User.findById(req.user.id).select('+password');

  // 3) التحقق من كلمة المرور الحالية
  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('كلمة المرور الحالية غير صحيحة', 401));
  }

  // 4) تحديث كلمة المرور
  user.password = newPassword;
  await user.save();

  // 5) إرسال رمز توثيق جديد
  createSendToken(user, 200, res, 'تم تحديث كلمة المرور بنجاح');
});

/**
 * @route   PATCH /api/auth/update-profile
 * @desc    تحديث معلومات الملف الشخصي
 * @access  Private
 */
exports.updateProfile = catchAsync(async (req, res, next) => {
  const { name, email, avatar } = req.body;

  // 1) التحقق من عدم محاولة تحديث كلمة المرور
  if (req.body.password || req.body.role) {
    return next(new AppError('لا يمكن تحديث كلمة المرور أو الصلاحية من هنا', 400));
  }

  // 2) تحديث البيانات
  const updateData = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (avatar) updateData.avatar = avatar;

  const updatedUser = await User.findByIdAndUpdate(req.user.id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث الملف الشخصي بنجاح',
    data: {
      user: updatedUser,
    },
  });
});

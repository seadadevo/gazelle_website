const { User } = require('../models');
const { AppError, catchAsync, APIFeatures, filterObj } = require('../utils');

/**
 * @route   GET /api/users
 * @desc    الحصول على جميع المستخدمين
 * @access  Private (Admin)
 */
exports.getAllUsers = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(User.find(), req.query)
    .filter()
    .search(['name', 'email'])
    .sort()
    .limitFields()
    .paginate();

  const users = await features.query;
  const totalUsers = await User.countDocuments();

  res.status(200).json({
    status: 'success',
    results: users.length,
    pagination: features.getPaginationInfo(totalUsers),
    data: {
      users,
    },
  });
});

/**
 * @route   GET /api/users/:id
 * @desc    الحصول على مستخدم واحد
 * @access  Private (Admin)
 */
exports.getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new AppError('المستخدم غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user,
    },
  });
});

/**
 * @route   POST /api/users
 * @desc    إنشاء مستخدم جديد
 * @access  Private (Admin)
 */
exports.createUser = catchAsync(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return next(new AppError('الرجاء إدخال جميع الحقول المطلوبة', 400));
  }

  // التحقق من الصلاحية
  if (role && !['user', 'admin'].includes(role)) {
    return next(new AppError('الصلاحية يجب أن تكون user أو admin', 400));
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'user',
  });

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء المستخدم بنجاح',
    data: {
      user,
    },
  });
});

/**
 * @route   PATCH /api/users/:id
 * @desc    تحديث مستخدم
 * @access  Private (Admin)
 */
exports.updateUser = catchAsync(async (req, res, next) => {
  // عدم السماح بتحديث كلمة المرور من هنا
  if (req.body.password) {
    return next(new AppError('لا يمكن تحديث كلمة المرور من هنا', 400));
  }

  const filteredBody = filterObj(req.body, 'name', 'email', 'role', 'isActive', 'avatar');

  const user = await User.findByIdAndUpdate(req.params.id, filteredBody, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    return next(new AppError('المستخدم غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث المستخدم بنجاح',
    data: {
      user,
    },
  });
});

/**
 * @route   DELETE /api/users/:id
 * @desc    حذف مستخدم
 * @access  Private (Admin)
 */
exports.deleteUser = catchAsync(async (req, res, next) => {
  // منع حذف المستخدم نفسه
  if (req.params.id === req.user.id) {
    return next(new AppError('لا يمكنك حذف حسابك الخاص', 400));
  }

  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return next(new AppError('المستخدم غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم حذف المستخدم بنجاح',
    data: null,
  });
});

/**
 * @route   PATCH /api/users/:id/toggle-active
 * @desc    تفعيل/إلغاء تفعيل مستخدم
 * @access  Private (Admin)
 */
exports.toggleActive = catchAsync(async (req, res, next) => {
  // منع تعطيل المستخدم نفسه
  if (req.params.id === req.user.id) {
    return next(new AppError('لا يمكنك تعطيل حسابك الخاص', 400));
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new AppError('المستخدم غير موجود', 404));
  }

  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    status: 'success',
    message: `تم ${user.isActive ? 'تفعيل' : 'إلغاء تفعيل'} المستخدم بنجاح`,
    data: {
      user,
    },
  });
});

/**
 * @route   PATCH /api/users/:id/change-role
 * @desc    تغيير صلاحية مستخدم
 * @access  Private (Admin)
 */
exports.changeRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;

  if (!role || !['user', 'admin'].includes(role)) {
    return next(new AppError('الرجاء تحديد صلاحية صحيحة (user, admin)', 400));
  }

  // منع تغيير صلاحية المستخدم نفسه
  if (req.params.id === req.user.id) {
    return next(new AppError('لا يمكنك تغيير صلاحيتك الخاصة', 400));
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  );

  if (!user) {
    return next(new AppError('المستخدم غير موجود', 404));
  }

  const roleArabic = {
    user: 'مستخدم',
    admin: 'مدير',
  };

  res.status(200).json({
    status: 'success',
    message: `تم تغيير صلاحية المستخدم إلى: ${roleArabic[role]}`,
    data: {
      user,
    },
  });
});

/**
 * @route   GET /api/users/stats
 * @desc    إحصائيات المستخدمين
 * @access  Private (Admin)
 */
exports.getUserStats = catchAsync(async (req, res, next) => {
  const [total, active, inactive, byRole] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          role: '$_id',
          roleArabic: {
            $switch: {
              branches: [
                { case: { $eq: ['$_id', 'admin'] }, then: '\u0645\u062F\u064A\u0631' },
                { case: { $eq: ['$_id', 'user'] }, then: '\u0645\u0633\u062A\u062E\u062F\u0645' },
              ],
              default: '$_id',
            },
          },
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      total,
      active,
      inactive,
      byRole,
    },
  });
});

const { Category } = require('../models');
const { AppError, catchAsync, APIFeatures } = require('../utils');

/**
 * @route   GET /api/categories
 * @desc    الحصول على جميع التصنيفات
 * @access  Private
 */
exports.getAllCategories = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Category.find().populate('subcategories'),
    req.query
  )
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const categories = await features.query;
  const totalCategories = await Category.countDocuments();

  res.status(200).json({
    status: 'success',
    results: categories.length,
    pagination: features.getPaginationInfo(totalCategories),
    data: {
      categories,
    },
  });
});

/**
 * @route   GET /api/categories/:id
 * @desc    الحصول على تصنيف واحد
 * @access  Private
 */
exports.getCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id)
    .populate('subcategories')
    .populate('parent', 'name slug')
    .populate('productCount');

  if (!category) {
    return next(new AppError('التصنيف غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      category,
    },
  });
});

/**
 * @route   POST /api/categories
 * @desc    إنشاء تصنيف جديد
 * @access  Private (Admin, Editor)
 */
exports.createCategory = catchAsync(async (req, res, next) => {
  const category = await Category.create(req.body);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء التصنيف بنجاح',
    data: {
      category,
    },
  });
});

/**
 * @route   PATCH /api/categories/:id
 * @desc    تحديث تصنيف
 * @access  Private (Admin, Editor)
 */
exports.updateCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    return next(new AppError('التصنيف غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث التصنيف بنجاح',
    data: {
      category,
    },
  });
});

/**
 * @route   DELETE /api/categories/:id
 * @desc    حذف تصنيف
 * @access  Private (Admin)
 */
exports.deleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findByIdAndDelete(req.params.id);

  if (!category) {
    return next(new AppError('التصنيف غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم حذف التصنيف بنجاح',
    data: null,
  });
});

/**
 * @route   PATCH /api/categories/:id/toggle-active
 * @desc    تفعيل/إلغاء تفعيل التصنيف
 * @access  Private (Admin, Editor)
 */
exports.toggleActive = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError('التصنيف غير موجود', 404));
  }

  category.isActive = !category.isActive;
  await category.save();

  res.status(200).json({
    status: 'success',
    message: `تم ${category.isActive ? 'تفعيل' : 'إلغاء تفعيل'} التصنيف بنجاح`,
    data: {
      category,
    },
  });
});

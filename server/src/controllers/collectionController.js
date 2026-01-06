const { Collection } = require('../models');
const { AppError, catchAsync, APIFeatures } = require('../utils');

/**
 * @route   GET /api/collections
 * @desc    الحصول على جميع المجموعات
 * @access  Private
 */
exports.getAllCollections = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Collection.find().populate('productCount'),
    req.query
  )
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const collections = await features.query;
  const totalCollections = await Collection.countDocuments();

  res.status(200).json({
    status: 'success',
    results: collections.length,
    pagination: features.getPaginationInfo(totalCollections),
    data: {
      collections,
    },
  });
});

/**
 * @route   GET /api/collections/:id
 * @desc    الحصول على مجموعة واحدة
 * @access  Private
 */
exports.getCollection = catchAsync(async (req, res, next) => {
  const collection = await Collection.findById(req.params.id)
    .populate('productCount');

  if (!collection) {
    return next(new AppError('المجموعة غير موجودة', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      collection,
    },
  });
});

/**
 * @route   POST /api/collections
 * @desc    إنشاء مجموعة جديدة
 * @access  Private (Admin, Editor)
 */
exports.createCollection = catchAsync(async (req, res, next) => {
  const collection = await Collection.create(req.body);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء المجموعة بنجاح',
    data: {
      collection,
    },
  });
});

/**
 * @route   PATCH /api/collections/:id
 * @desc    تحديث مجموعة
 * @access  Private (Admin, Editor)
 */
exports.updateCollection = catchAsync(async (req, res, next) => {
  const collection = await Collection.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!collection) {
    return next(new AppError('المجموعة غير موجودة', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث المجموعة بنجاح',
    data: {
      collection,
    },
  });
});

/**
 * @route   DELETE /api/collections/:id
 * @desc    حذف مجموعة
 * @access  Private (Admin)
 */
exports.deleteCollection = catchAsync(async (req, res, next) => {
  const collection = await Collection.findByIdAndDelete(req.params.id);

  if (!collection) {
    return next(new AppError('المجموعة غير موجودة', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم حذف المجموعة بنجاح',
    data: null,
  });
});

/**
 * @route   PATCH /api/collections/:id/toggle-active
 * @desc    تفعيل/إلغاء تفعيل المجموعة
 * @access  Private (Admin, Editor)
 */
exports.toggleActive = catchAsync(async (req, res, next) => {
  const collection = await Collection.findById(req.params.id);

  if (!collection) {
    return next(new AppError('المجموعة غير موجودة', 404));
  }

  collection.isActive = !collection.isActive;
  await collection.save();

  res.status(200).json({
    status: 'success',
    message: `تم ${collection.isActive ? 'تفعيل' : 'إلغاء تفعيل'} المجموعة بنجاح`,
    data: {
      collection,
    },
  });
});

/**
 * @route   PATCH /api/collections/:id/toggle-featured
 * @desc    إضافة/إزالة المجموعة من المميزة
 * @access  Private (Admin, Editor)
 */
exports.toggleFeatured = catchAsync(async (req, res, next) => {
  const collection = await Collection.findById(req.params.id);

  if (!collection) {
    return next(new AppError('المجموعة غير موجودة', 404));
  }

  collection.isFeatured = !collection.isFeatured;
  await collection.save();

  res.status(200).json({
    status: 'success',
    message: `تم ${collection.isFeatured ? 'إضافة' : 'إزالة'} المجموعة ${collection.isFeatured ? 'إلى' : 'من'} المميزة بنجاح`,
    data: {
      collection,
    },
  });
});

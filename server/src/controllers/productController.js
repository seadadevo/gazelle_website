const { Product } = require('../models');
const { AppError, catchAsync, APIFeatures } = require('../utils');

/**
 * @route   GET /api/products
 * @desc    الحصول على جميع المنتجات مع الفلترة والترتيب
 * @access  Private
 */
exports.getAllProducts = catchAsync(async (req, res, next) => {
  // بناء الاستعلام
  const features = new APIFeatures(
    Product.find().populate('category', 'name slug').populate('collection', 'name slug'),
    req.query
  )
    .filter()
    .search(['title', 'description'])
    .sort()
    .limitFields()
    .paginate();

  // تنفيذ الاستعلام
  const products = await features.query;
  const totalProducts = await Product.countDocuments();

  res.status(200).json({
    status: 'success',
    results: products.length,
    pagination: features.getPaginationInfo(totalProducts),
    data: {
      products,
    },
  });
});

/**
 * @route   GET /api/products/:id
 * @desc    الحصول على منتج واحد
 * @access  Private
 */
exports.getProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug description')
    .populate('collection', 'name slug description');

  if (!product) {
    return next(new AppError('المنتج غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      product,
    },
  });
});

/**
 * @route   POST /api/products
 * @desc    إنشاء منتج جديد
 * @access  Private (Admin, Editor)
 */
exports.createProduct = catchAsync(async (req, res, next) => {
  const product = await Product.create(req.body);

  await product.populate([
    { path: 'category', select: 'name slug' },
    { path: 'collection', select: 'name slug' },
  ]);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء المنتج بنجاح',
    data: {
      product,
    },
  });
});

/**
 * @route   PATCH /api/products/:id
 * @desc    تحديث منتج
 * @access  Private (Admin, Editor)
 */
exports.updateProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('category', 'name slug')
    .populate('collection', 'name slug');

  if (!product) {
    return next(new AppError('المنتج غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث المنتج بنجاح',
    data: {
      product,
    },
  });
});

/**
 * @route   DELETE /api/products/:id
 * @desc    حذف منتج
 * @access  Private (Admin)
 */
exports.deleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return next(new AppError('المنتج غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم حذف المنتج بنجاح',
    data: null,
  });
});

/**
 * @route   PATCH /api/products/:id/stock
 * @desc    تحديث مخزون المنتج
 * @access  Private (Admin, Editor)
 */
exports.updateStock = catchAsync(async (req, res, next) => {
  const { stockQuantity, sizes, colors } = req.body;

  const updateData = {};
  if (stockQuantity !== undefined) updateData.stockQuantity = stockQuantity;
  if (sizes) updateData.sizes = sizes;
  if (colors) updateData.colors = colors;

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  );

  if (!product) {
    return next(new AppError('المنتج غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث المخزون بنجاح',
    data: {
      product,
    },
  });
});

/**
 * @route   GET /api/products/low-stock
 * @desc    الحصول على المنتجات منخفضة المخزون
 * @access  Private
 */
exports.getLowStockProducts = catchAsync(async (req, res, next) => {
  const limit = parseInt(req.query.limit) || 50;

  const products = await Product.getLowStockProducts(limit);

  res.status(200).json({
    status: 'success',
    results: products.length,
    data: {
      products,
    },
  });
});

/**
 * @route   PATCH /api/products/:id/toggle-active
 * @desc    تفعيل/إلغاء تفعيل المنتج
 * @access  Private (Admin, Editor)
 */
exports.toggleActive = catchAsync(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new AppError('المنتج غير موجود', 404));
  }

  product.isActive = !product.isActive;
  await product.save();

  res.status(200).json({
    status: 'success',
    message: `تم ${product.isActive ? 'تفعيل' : 'إلغاء تفعيل'} المنتج بنجاح`,
    data: {
      product,
    },
  });
});

/**
 * @route   GET /api/products/stats
 * @desc    إحصائيات المنتجات
 * @access  Private
 */
exports.getProductStats = catchAsync(async (req, res, next) => {
  const [total, active, inactive, lowStock, outOfStock, featured] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Product.countDocuments({ isActive: false }),
    Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] },
    }),
    Product.countDocuments({ stockQuantity: 0 }),
    Product.countDocuments({ isFeatured: true }),
  ]);

  const productsByCategory = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    {
      $project: {
        _id: 0,
        categoryId: '$_id',
        categoryName: '$category.name',
        count: 1,
      },
    },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      total,
      active,
      inactive,
      lowStock,
      outOfStock,
      featured,
      productsByCategory,
    },
  });
});

/**
 * @route   PATCH /api/products/bulk-collection
 * @desc    إضافة منتجات متعددة إلى مجموعة
 * @access  Private (Admin)
 */
exports.bulkUpdateCollection = catchAsync(async (req, res, next) => {
  const { productIds, collectionId } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    return next(new AppError('الرجاء تحديد المنتجات', 400));
  }

  // collectionId can be null to remove products from collection
  const result = await Product.updateMany(
    { _id: { $in: productIds } },
    { $set: { collection: collectionId || null } }
  );

  res.status(200).json({
    status: 'success',
    message: `تم تحديث ${result.modifiedCount} منتج بنجاح`,
    data: {
      modifiedCount: result.modifiedCount,
    },
  });
});

/**
 * @route   PATCH /api/products/bulk-category
 * @desc    إضافة منتجات متعددة إلى تصنيف
 * @access  Private (Admin)
 */
exports.bulkUpdateCategory = catchAsync(async (req, res, next) => {
  const { productIds, categoryId } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    return next(new AppError('الرجاء تحديد المنتجات', 400));
  }

  if (!categoryId) {
    return next(new AppError('الرجاء تحديد التصنيف', 400));
  }

  const result = await Product.updateMany(
    { _id: { $in: productIds } },
    { $set: { category: categoryId } }
  );

  res.status(200).json({
    status: 'success',
    message: `تم تحديث ${result.modifiedCount} منتج بنجاح`,
    data: {
      modifiedCount: result.modifiedCount,
    },
  });
});

/**
 * @route   GET /api/products/inventory
 * @desc    الحصول على بيانات المخزون للصفحة
 * @access  Private (Admin)
 */
exports.getInventory = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Product.find()
      .populate('category', 'name slug')
      .select('title images sizes colors stockQuantity lowStockThreshold isActive updatedAt'),
    req.query
  )
    .filter()
    .search(['title'])
    .sort()
    .paginate();

  const products = await features.query;
  const totalProducts = await Product.countDocuments();

  // Get inventory statistics
  const [stats] = await Product.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalProducts: { $sum: 1 },
              totalStock: { $sum: '$stockQuantity' },
              outOfStock: {
                $sum: { $cond: [{ $eq: ['$stockQuantity', 0] }, 1, 0] }
              },
              lowStock: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $gt: ['$stockQuantity', 0] },
                        { $lte: ['$stockQuantity', '$lowStockThreshold'] }
                      ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          }
        ]
      }
    }
  ]);

  const inventoryStats = stats.totals[0] || {
    totalProducts: 0,
    totalStock: 0,
    outOfStock: 0,
    lowStock: 0
  };

  res.status(200).json({
    status: 'success',
    results: products.length,
    pagination: features.getPaginationInfo(totalProducts),
    stats: inventoryStats,
    data: {
      products,
    },
  });
});

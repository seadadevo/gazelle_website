const { Order, Product } = require('../models');
const { AppError, catchAsync, APIFeatures } = require('../utils');

/**
 * @route   GET /api/orders
 * @desc    الحصول على جميع الطلبات
 * @access  Private
 */
exports.getAllOrders = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Order.find()
      .populate('customer', 'firstName lastName email phone')
      .populate('items.product', 'title images'),
    req.query
  )
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const orders = await features.query;
  const totalOrders = await Order.countDocuments();

  res.status(200).json({
    status: 'success',
    results: orders.length,
    pagination: features.getPaginationInfo(totalOrders),
    data: {
      orders,
    },
  });
});

/**
 * @route   GET /api/orders/:id
 * @desc    الحصول على طلب واحد
 * @access  Private
 */
exports.getOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'firstName lastName email phone')
    .populate('items.product', 'title images price')
    .populate('statusHistory.updatedBy', 'name email');

  if (!order) {
    return next(new AppError('الطلب غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      order,
    },
  });
});

/**
 * @route   POST /api/orders
 * @desc    إنشاء طلب جديد
 * @access  Private (Admin, Editor)
 */
exports.createOrder = catchAsync(async (req, res, next) => {
  const order = await Order.create(req.body);

  await order.populate([
    { path: 'customer', select: 'firstName lastName email' },
    { path: 'items.product', select: 'title images' },
  ]);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء الطلب بنجاح',
    data: {
      order,
    },
  });
});

/**
 * @route   PATCH /api/orders/:id
 * @desc    تحديث طلب
 * @access  Private (Admin, Editor)
 */
exports.updateOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('customer', 'firstName lastName email')
    .populate('items.product', 'title images');

  if (!order) {
    return next(new AppError('الطلب غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث الطلب بنجاح',
    data: {
      order,
    },
  });
});

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    تحديث حالة الطلب
 * @access  Private (Admin, Editor)
 */
exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const { orderStatus, note } = req.body;

  if (!orderStatus) {
    return next(new AppError('الرجاء تحديد حالة الطلب', 400));
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError('الطلب غير موجود', 404));
  }

  // إضافة السجل إلى تاريخ الحالات
  order.statusHistory.push({
    status: orderStatus,
    timestamp: new Date(),
    note: note || '',
    updatedBy: req.user._id,
  });

  order.orderStatus = orderStatus;

  // إذا تم توصيل الطلب، نضيف تاريخ التوصيل
  if (orderStatus === 'delivered') {
    order.deliveredAt = new Date();
  }

  await order.save();

  await order.populate([
    { path: 'customer', select: 'firstName lastName email' },
    { path: 'statusHistory.updatedBy', select: 'name email' },
  ]);

  // الحصول على النص العربي للحالة
  const statusArabic = {
    pending: 'قيد الانتظار',
    confirmed: 'مؤكد',
    processing: 'قيد المعالجة',
    shipped: 'تم الشحن',
    out_for_delivery: 'في الطريق',
    delivered: 'تم التوصيل',
    cancelled: 'ملغي',
    returned: 'مرتجع',
    refunded: 'مسترد',
  };

  res.status(200).json({
    status: 'success',
    message: `تم تحديث حالة الطلب إلى: ${statusArabic[orderStatus]}`,
    data: {
      order,
    },
  });
});

/**
 * @route   PATCH /api/orders/:id/payment-status
 * @desc    تحديث حالة الدفع
 * @access  Private (Admin)
 */
exports.updatePaymentStatus = catchAsync(async (req, res, next) => {
  const { paymentStatus, transactionId } = req.body;

  if (!paymentStatus) {
    return next(new AppError('الرجاء تحديد حالة الدفع', 400));
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError('الطلب غير موجود', 404));
  }

  order.paymentStatus = paymentStatus;

  if (transactionId) {
    order.paymentDetails.transactionId = transactionId;
    order.paymentDetails.paymentDate = new Date();
  }

  await order.save();

  const statusArabic = {
    pending: 'قيد الانتظار',
    paid: 'مدفوع',
    failed: 'فشل',
    refunded: 'مسترد',
    partially_refunded: 'مسترد جزئياً',
  };

  res.status(200).json({
    status: 'success',
    message: `تم تحديث حالة الدفع إلى: ${statusArabic[paymentStatus]}`,
    data: {
      order,
    },
  });
});

/**
 * @route   PATCH /api/orders/:id/tracking
 * @desc    تحديث معلومات التتبع
 * @access  Private (Admin, Editor)
 */
exports.updateTracking = catchAsync(async (req, res, next) => {
  const { trackingNumber, shippingCarrier, estimatedDelivery } = req.body;

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      trackingNumber,
      shippingCarrier,
      estimatedDelivery,
    },
    { new: true, runValidators: true }
  );

  if (!order) {
    return next(new AppError('الطلب غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث معلومات التتبع بنجاح',
    data: {
      order,
    },
  });
});

/**
 * @route   DELETE /api/orders/:id
 * @desc    حذف طلب
 * @access  Private (Admin)
 */
exports.deleteOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findByIdAndDelete(req.params.id);

  if (!order) {
    return next(new AppError('الطلب غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم حذف الطلب بنجاح',
    data: null,
  });
});

/**
 * @route   GET /api/orders/stats
 * @desc    إحصائيات الطلبات
 * @access  Private
 */
exports.getOrderStats = catchAsync(async (req, res, next) => {
  const stats = await Order.aggregate([
    {
      $facet: {
        byStatus: [
          {
            $group: {
              _id: '$orderStatus',
              count: { $sum: 1 },
              totalAmount: { $sum: '$totalAmount' },
            },
          },
          { $sort: { count: -1 } },
        ],
        byPaymentStatus: [
          {
            $group: {
              _id: '$paymentStatus',
              count: { $sum: 1 },
              totalAmount: { $sum: '$totalAmount' },
            },
          },
          { $sort: { count: -1 } },
        ],
        overall: [
          {
            $group: {
              _id: null,
              totalOrders: { $sum: 1 },
              totalRevenue: { $sum: '$totalAmount' },
              averageOrderValue: { $avg: '$totalAmount' },
            },
          },
        ],
      },
    },
  ]);

  res.status(200).json({
    status: 'success',
    data: stats[0],
  });
});

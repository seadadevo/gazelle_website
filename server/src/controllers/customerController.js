const { Customer } = require('../models');
const { AppError, catchAsync, APIFeatures } = require('../utils');

/**
 * @route   GET /api/customers
 * @desc    الحصول على جميع العملاء
 * @access  Private
 */
exports.getAllCustomers = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(Customer.find(), req.query)
    .filter()
    .search(['firstName', 'lastName', 'email'])
    .sort()
    .limitFields()
    .paginate();

  const customers = await features.query;
  const totalCustomers = await Customer.countDocuments();

  res.status(200).json({
    status: 'success',
    results: customers.length,
    pagination: features.getPaginationInfo(totalCustomers),
    data: {
      customers,
    },
  });
});

/**
 * @route   GET /api/customers/:id
 * @desc    الحصول على عميل واحد
 * @access  Private
 */
exports.getCustomer = catchAsync(async (req, res, next) => {
  const customer = await Customer.findById(req.params.id);

  if (!customer) {
    return next(new AppError('العميل غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      customer,
    },
  });
});

/**
 * @route   POST /api/customers
 * @desc    إنشاء عميل جديد
 * @access  Private (Admin, Editor)
 */
exports.createCustomer = catchAsync(async (req, res, next) => {
  const customer = await Customer.create(req.body);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء العميل بنجاح',
    data: {
      customer,
    },
  });
});

/**
 * @route   PATCH /api/customers/:id
 * @desc    تحديث عميل
 * @access  Private (Admin, Editor)
 */
exports.updateCustomer = catchAsync(async (req, res, next) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!customer) {
    return next(new AppError('العميل غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث العميل بنجاح',
    data: {
      customer,
    },
  });
});

/**
 * @route   DELETE /api/customers/:id
 * @desc    حذف عميل
 * @access  Private (Admin)
 */
exports.deleteCustomer = catchAsync(async (req, res, next) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);

  if (!customer) {
    return next(new AppError('العميل غير موجود', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'تم حذف العميل بنجاح',
    data: null,
  });
});

/**
 * @route   GET /api/customers/stats
 * @desc    إحصائيات العملاء
 * @access  Private
 */
exports.getCustomerStats = catchAsync(async (req, res, next) => {
  const [total, active, inactive, topCustomers] = await Promise.all([
    Customer.countDocuments(),
    Customer.countDocuments({ isActive: true }),
    Customer.countDocuments({ isActive: false }),
    Customer.find({ isActive: true })
      .sort({ totalSpent: -1 })
      .limit(10)
      .select('firstName lastName email totalOrders totalSpent'),
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      total,
      active,
      inactive,
      topCustomers,
    },
  });
});

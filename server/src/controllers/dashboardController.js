const { Product, Order, Customer, Category, Collection } = require('../models');
const { catchAsync, getMonthName } = require('../utils');

/**
 * @route   GET /api/dashboard/stats
 * @desc    الحصول على إحصائيات لوحة التحكم
 * @access  Private (Admin, Editor, Viewer)
 */
exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const today = new Date();
  const startOfToday = new Date(today.setHours(0, 0, 0, 0));
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59);

  // 1) البطاقات الإحصائية الرئيسية (KPIs)
  const [
    totalProducts,
    totalOrders,
    totalRevenue,
    totalCustomers,
    lowStockProducts,
    todayOrders,
    monthOrders,
    lastMonthOrders,
    monthRevenue,
    lastMonthRevenue,
  ] = await Promise.all([
    // إجمالي المنتجات
    Product.countDocuments({ isActive: true }),
    
    // إجمالي الطلبات
    Order.countDocuments(),
    
    // إجمالي الإيرادات
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]).then(result => result[0]?.total || 0),
    
    // إجمالي العملاء
    Customer.countDocuments(),
    
    // المنتجات منخفضة المخزون
    Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] },
    }),
    
    // طلبات اليوم
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    
    // طلبات هذا الشهر
    Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
    
    // طلبات الشهر الماضي
    Order.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    }),
    
    // إيرادات هذا الشهر
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth },
          paymentStatus: 'paid',
        },
      },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]).then(result => result[0]?.total || 0),
    
    // إيرادات الشهر الماضي
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
          paymentStatus: 'paid',
        },
      },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]).then(result => result[0]?.total || 0),
  ]);

  // حساب نسب التغيير
  const ordersGrowth = lastMonthOrders > 0
    ? (((monthOrders - lastMonthOrders) / lastMonthOrders) * 100).toFixed(1)
    : monthOrders > 0 ? 100 : 0;

  const revenueGrowth = lastMonthRevenue > 0
    ? (((monthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100).toFixed(1)
    : monthRevenue > 0 ? 100 : 0;

  // 2) الطلبات خلال آخر 6 أشهر
  const ordersPerMonth = await Order.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
        },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        monthName: {
          $let: {
            vars: {
              monthsArabic: [
                'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
              ]
            },
            in: { $arrayElemAt: ['$$monthsArabic', { $subtract: ['$_id.month', 1] }] }
          }
        },
        count: 1,
      },
    },
  ]);

  // 3) الإيرادات خلال آخر 6 أشهر
  const revenuePerMonth = await Order.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
        },
        paymentStatus: 'paid',
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        revenue: { $sum: '$totalAmount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        monthName: {
          $let: {
            vars: {
              monthsArabic: [
                'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
              ]
            },
            in: { $arrayElemAt: ['$$monthsArabic', { $subtract: ['$_id.month', 1] }] }
          }
        },
        revenue: { $round: ['$revenue', 2] },
      },
    },
  ]);

  // 4) المنتجات الأكثر مبيعاً
  const topSellingProducts = await Product.find({ isActive: true })
    .sort({ soldCount: -1 })
    .limit(10)
    .populate('category', 'name')
    .select('title soldCount price discountPrice images stockQuantity');

  // 5) الطلبات حسب الحالة
  const ordersByStatus = await Order.aggregate([
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' },
      },
    },
    {
      $project: {
        _id: 0,
        status: '$_id',
        statusArabic: {
          $switch: {
            branches: [
              { case: { $eq: ['$_id', 'pending'] }, then: 'قيد الانتظار' },
              { case: { $eq: ['$_id', 'confirmed'] }, then: 'مؤكد' },
              { case: { $eq: ['$_id', 'processing'] }, then: 'قيد المعالجة' },
              { case: { $eq: ['$_id', 'shipped'] }, then: 'تم الشحن' },
              { case: { $eq: ['$_id', 'out_for_delivery'] }, then: 'في الطريق' },
              { case: { $eq: ['$_id', 'delivered'] }, then: 'تم التوصيل' },
              { case: { $eq: ['$_id', 'cancelled'] }, then: 'ملغي' },
              { case: { $eq: ['$_id', 'returned'] }, then: 'مرتجع' },
              { case: { $eq: ['$_id', 'refunded'] }, then: 'مسترد' },
            ],
            default: '$_id'
          }
        },
        count: 1,
        totalAmount: { $round: ['$totalAmount', 2] },
      },
    },
    { $sort: { count: -1 } },
  ]);

  // 6) المنتجات منخفضة المخزون (التفاصيل)
  const lowStockProductsList = await Product.find({
    isActive: true,
    $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] },
  })
    .sort({ stockQuantity: 1 })
    .limit(10)
    .populate('category', 'name')
    .select('title sku stockQuantity lowStockThreshold price images');

  // 7) آخر الطلبات
  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('customer', 'firstName lastName email')
    .select('orderNumber totalAmount orderStatus paymentStatus createdAt itemsCount');

  // 8) إحصائيات إضافية
  const [activeProducts, outOfStockProducts, featuredProducts, newArrivals] = await Promise.all([
    Product.countDocuments({ isActive: true, stockQuantity: { $gt: 0 } }),
    Product.countDocuments({ isActive: true, stockQuantity: 0 }),
    Product.countDocuments({ isActive: true, isFeatured: true }),
    Product.countDocuments({ isActive: true, isNewArrival: true }),
  ]);

  // إرسال النتيجة
  res.status(200).json({
    status: 'success',
    data: {
      kpis: {
        products: {
          total: totalProducts,
          active: activeProducts,
          outOfStock: outOfStockProducts,
          lowStock: lowStockProducts,
          featured: featuredProducts,
          newArrivals,
        },
        orders: {
          total: totalOrders,
          today: todayOrders,
          thisMonth: monthOrders,
          lastMonth: lastMonthOrders,
          growth: parseFloat(ordersGrowth),
        },
        revenue: {
          total: parseFloat(totalRevenue.toFixed(2)),
          thisMonth: parseFloat(monthRevenue.toFixed(2)),
          lastMonth: parseFloat(lastMonthRevenue.toFixed(2)),
          growth: parseFloat(revenueGrowth),
        },
        customers: {
          total: totalCustomers,
        },
      },
      charts: {
        ordersPerMonth,
        revenuePerMonth,
        ordersByStatus,
      },
      lists: {
        topSellingProducts,
        lowStockProducts: lowStockProductsList,
        recentOrders,
      },
    },
  });
});

/**
 * @route   GET /api/dashboard/quick-stats
 * @desc    الحصول على إحصائيات سريعة
 * @access  Private
 */
exports.getQuickStats = catchAsync(async (req, res, next) => {
  const today = new Date();
  const startOfToday = new Date(today.setHours(0, 0, 0, 0));

  const [todayOrders, pendingOrders, lowStockCount, totalRevenue] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    Order.countDocuments({ orderStatus: 'pending' }),
    Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] },
    }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]).then(result => result[0]?.total || 0),
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      todayOrders,
      pendingOrders,
      lowStockCount,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    },
  });
});

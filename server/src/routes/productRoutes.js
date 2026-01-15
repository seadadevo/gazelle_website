const express = require("express");
const { productController } = require("../controllers");
const { verifyToken, restrictTo } = require("../middleware");

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// الحصول على المنتجات منخفضة المخزون
router.get("/low-stock", productController.getLowStockProducts);

// إحصائيات المنتجات
router.get("/stats", productController.getProductStats);

// فلترة متقدمة باستخدام Aggregation Pipeline
router.get("/filter-advanced", productController.getProductsAdvancedFilter);

// الحصول على الفلاتر المتاحة (ألوان، مقاسات، نطاق السعر)
router.get("/available-filters", productController.getAvailableFilters);

// تحديث مجموعة منتجات متعددة
router.patch(
  "/bulk-collection",
  restrictTo("admin"),
  productController.bulkUpdateCollection
);

// تحديث تصنيف منتجات متعددة
router.patch(
  "/bulk-category",
  restrictTo("admin"),
  productController.bulkUpdateCategory
);

// بيانات المخزون
router.get("/inventory", restrictTo("admin"), productController.getInventory);

// البحث حسب اللون
router.get("/by-color/:color", productController.getProductsByColor);

// البحث حسب المقاس
router.get("/by-size/:size", productController.getProductsBySize);

// البحث بواسطة SKU الـ variant
router.get("/variant/:sku", productController.getProductByVariantSku);

// CRUD العام
router
  .route("/")
  .get(productController.getAllProducts)
  .post(restrictTo("admin"), productController.createProduct);

router
  .route("/:id")
  .get(productController.getProduct)
  .patch(restrictTo("admin"), productController.updateProduct)
  .delete(restrictTo("admin"), productController.deleteProduct);

// تحديث المخزون
router.patch("/:id/stock", restrictTo("admin"), productController.updateStock);

// تحديث مخزون variant محدد
router.patch(
  "/:id/variants/:variantId/stock",
  restrictTo("admin"),
  productController.updateVariantStock
);

// إضافة variant جديد
router.post("/:id/variants", restrictTo("admin"), productController.addVariant);

// حذف variant
router.delete(
  "/:id/variants/:variantId",
  restrictTo("admin"),
  productController.removeVariant
);

// تفعيل/إلغاء تفعيل
router.patch(
  "/:id/toggle-active",
  restrictTo("admin"),
  productController.toggleActive
);

module.exports = router;

const express = require("express");
const { categoryController } = require("../controllers");
const { verifyToken, restrictTo } = require("../middleware");

const router = express.Router();

// جميع المسارات محمية
router.use(verifyToken);

// Special routes (must be before /:id routes)
router.get("/tree", categoryController.getCategoryTree);
router.get("/roots", categoryController.getRootCategories);
router.get("/slug/:slug", categoryController.getCategoryBySlug);

// CRUD
router
  .route("/")
  .get(categoryController.getAllCategories)
  .post(restrictTo("admin"), categoryController.createCategory);

router
  .route("/:id")
  .get(categoryController.getCategory)
  .patch(restrictTo("admin"), categoryController.updateCategory)
  .delete(restrictTo("admin"), categoryController.deleteCategory);

// Category descendants
router.get("/:id/descendants", categoryController.getCategoryDescendants);

// Category path/breadcrumb
router.get("/:id/path", categoryController.getCategoryPath);

// Move category to new parent
router.patch("/:id/move", restrictTo("admin"), categoryController.moveCategory);

// تفعيل/إلغاء تفعيل
router.patch(
  "/:id/toggle-active",
  restrictTo("admin"),
  categoryController.toggleActive
);

// Bulk toggle active for category and all descendants
router.patch(
  "/:id/bulk-toggle-active",
  restrictTo("admin"),
  categoryController.bulkToggleActive
);

module.exports = router;

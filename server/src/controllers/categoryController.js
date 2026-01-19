const { Category } = require("../models");
const { AppError, catchAsync, APIFeatures } = require("../utils");

/**
 * @route   GET /api/categories
 * @desc    Get all categories (flat list with populated parent)
 * @access  Private
 */
exports.getAllCategories = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Category.find()
      .populate("parent", "name slug")
      .populate("subcategories", "name slug isActive"),
    req.query
  )
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const categories = await features.query;
  const totalCategories = await Category.countDocuments();

  res.status(200).json({
    status: "success",
    results: categories.length,
    pagination: features.getPaginationInfo(totalCategories),
    data: {
      categories,
    },
  });
});

/**
 * @route   GET /api/categories/tree
 * @desc    Get categories as a hierarchical tree structure
 * @access  Private
 */
exports.getCategoryTree = catchAsync(async (req, res, next) => {
  // Get all categories sorted by depth and sortOrder
  const categories = await Category.find()
    .sort({ depth: 1, sortOrder: 1 })
    .lean();

  // Build tree structure
  const categoryMap = new Map();
  const tree = [];

  // First pass: create a map of all categories
  categories.forEach((cat) => {
    categoryMap.set(cat._id.toString(), { ...cat, children: [] });
  });

  // Second pass: build the tree
  categories.forEach((cat) => {
    const category = categoryMap.get(cat._id.toString());
    if (cat.parent) {
      const parent = categoryMap.get(cat.parent.toString());
      if (parent) {
        parent.children.push(category);
      }
    } else {
      tree.push(category);
    }
  });

  res.status(200).json({
    status: "success",
    results: tree.length,
    data: {
      categories: tree,
    },
  });
});

/**
 * @route   GET /api/categories/roots
 * @desc    Get only root categories (no parent)
 * @access  Private
 */
exports.getRootCategories = catchAsync(async (req, res, next) => {
  const categories = await Category.find({ parent: null })
    .populate("subcategories", "name slug isActive")
    .sort({ sortOrder: 1 });

  res.status(200).json({
    status: "success",
    results: categories.length,
    data: {
      categories,
    },
  });
});

/**
 * @route   GET /api/categories/:id
 * @desc    Get a single category with breadcrumbs
 * @access  Private
 */
exports.getCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id)
    .populate("subcategories", "name slug isActive sortOrder")
    .populate("parent", "name slug")
    .populate("productCount");

  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      category,
      breadcrumbs: category.getBreadcrumbs(),
      fullPath: category.getFullPath(),
    },
  });
});

/**
 * @route   GET /api/categories/:id/descendants
 * @desc    Get all descendants of a category
 * @access  Private
 */
exports.getCategoryDescendants = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  const descendants = await Category.getDescendants(req.params.id);

  res.status(200).json({
    status: "success",
    results: descendants.length,
    data: {
      category: {
        _id: category._id,
        name: category.name,
        slug: category.slug,
      },
      descendants,
    },
  });
});

/**
 * @route   GET /api/categories/slug/:slug
 * @desc    Get a category by slug with breadcrumbs
 * @access  Public
 */
exports.getCategoryBySlug = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug })
    .populate("subcategories", "name slug isActive sortOrder")
    .populate("parent", "name slug")
    .populate("productCount");

  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      category,
      breadcrumbs: category.getBreadcrumbs(),
      fullPath: category.getFullPath(),
    },
  });
});

/**
 * @route   POST /api/categories
 * @desc    Create a new category with proper ancestor chain
 * @access  Private (Admin, Editor)
 */
exports.createCategory = catchAsync(async (req, res, next) => {
  const { name, description, image, parent, isActive, sortOrder } = req.body;

  // Build ancestors array if parent is provided
  let ancestors = [];
  let depth = 0;

  if (parent) {
    try {
      const ancestorData = await Category.buildAncestors(parent);
      ancestors = ancestorData.ancestors;
      depth = ancestorData.depth;
    } catch (error) {
      return next(new AppError("التصنيف الأب غير موجود", 404));
    }
  }

  const category = await Category.create({
    name,
    description,
    image,
    parent: parent || null,
    ancestors,
    depth,
    isActive: isActive !== undefined ? isActive : true,
    sortOrder: sortOrder || 0,
  });

  res.status(201).json({
    status: "success",
    message: "تم إنشاء التصنيف بنجاح",
    data: {
      category,
    },
  });
});

/**
 * @route   PATCH /api/categories/:id
 * @desc    Update a category (handles parent change with ancestor updates)
 * @access  Private (Admin, Editor)
 */
exports.updateCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, image, parent, isActive, sortOrder } = req.body;

  // Find the current category
  const category = await Category.findById(id);
  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  // Check if parent is being changed
  const currentParentId = category.parent ? category.parent.toString() : null;
  const newParentId =
    parent === "" || parent === undefined ? currentParentId : parent;
  const isParentChanging =
    (newParentId === null && currentParentId !== null) ||
    (newParentId !== null && currentParentId === null) ||
    (newParentId !== null &&
      currentParentId !== null &&
      newParentId.toString() !== currentParentId);

  // If parent is changing, validate and update ancestors
  if (isParentChanging) {
    // Validate: prevent circular reference
    if (newParentId) {
      const wouldBeCircular = await Category.wouldCreateCircularReference(
        id,
        newParentId
      );
      if (wouldBeCircular) {
        return next(
          new AppError(
            "لا يمكن تعيين هذا التصنيف كتصنيف أب - سيؤدي ذلك إلى مرجع دائري",
            400
          )
        );
      }
    }

    // Build new ancestors
    let newAncestors = [];
    let newDepth = 0;

    if (newParentId) {
      try {
        const ancestorData = await Category.buildAncestors(newParentId);
        newAncestors = ancestorData.ancestors;
        newDepth = ancestorData.depth;
      } catch (error) {
        return next(new AppError("التصنيف الأب غير موجود", 404));
      }
    }

    // Update the category
    category.parent = newParentId;
    category.ancestors = newAncestors;
    category.depth = newDepth;

    // Update other fields if provided
    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (isActive !== undefined) category.isActive = isActive;
    if (sortOrder !== undefined) category.sortOrder = sortOrder;

    await category.save();

    // Recursively update all descendants' ancestors
    await Category.updateDescendantsAncestors(id, newAncestors, newDepth);
  } else {
    // Parent not changing, just update other fields
    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (isActive !== undefined) category.isActive = isActive;
    if (sortOrder !== undefined) category.sortOrder = sortOrder;

    await category.save();

    // If name changed, update this category's info in all descendants' ancestors
    if (name !== undefined && name !== category.name) {
      await Category.updateMany(
        { "ancestors._id": category._id },
        {
          $set: {
            "ancestors.$[elem].name": category.name,
            "ancestors.$[elem].slug": category.slug,
          },
        },
        {
          arrayFilters: [{ "elem._id": category._id }],
        }
      );
    }
  }

  // Fetch updated category with populated fields
  const updatedCategory = await Category.findById(id)
    .populate("parent", "name slug")
    .populate("subcategories", "name slug isActive");

  res.status(200).json({
    status: "success",
    message: "تم تحديث التصنيف بنجاح",
    data: {
      category: updatedCategory,
    },
  });
});

/**
 * @route   PATCH /api/categories/:id/move
 * @desc    Move a category to a new parent
 * @access  Private (Admin, Editor)
 */
exports.moveCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { newParentId } = req.body;

  const category = await Category.findById(id);
  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  // Validate: prevent circular reference
  if (newParentId) {
    const wouldBeCircular = await Category.wouldCreateCircularReference(
      id,
      newParentId
    );
    if (wouldBeCircular) {
      return next(
        new AppError(
          "لا يمكن نقل التصنيف إلى هذا الموقع - سيؤدي ذلك إلى مرجع دائري",
          400
        )
      );
    }
  }

  // Build new ancestors
  let newAncestors = [];
  let newDepth = 0;

  if (newParentId) {
    try {
      const ancestorData = await Category.buildAncestors(newParentId);
      newAncestors = ancestorData.ancestors;
      newDepth = ancestorData.depth;
    } catch (error) {
      return next(new AppError("التصنيف الأب الجديد غير موجود", 404));
    }
  }

  // Update the category
  category.parent = newParentId || null;
  category.ancestors = newAncestors;
  category.depth = newDepth;
  await category.save();

  // Recursively update all descendants
  await Category.updateDescendantsAncestors(id, newAncestors, newDepth);

  const updatedCategory = await Category.findById(id)
    .populate("parent", "name slug")
    .populate("subcategories", "name slug isActive");

  res.status(200).json({
    status: "success",
    message: "تم نقل التصنيف بنجاح",
    data: {
      category: updatedCategory,
    },
  });
});

/**
 * @route   DELETE /api/categories/:id
 * @desc    Delete a category (with options for handling children)
 * @access  Private (Admin)
 */
exports.deleteCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { deleteChildren = false } = req.query;

  const category = await Category.findById(id);
  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  // Get all descendants
  const descendants = await Category.getDescendants(id);

  if (descendants.length > 0) {
    if (deleteChildren === "true" || deleteChildren === true) {
      // Delete all descendants
      await Category.deleteMany({ "ancestors._id": id });
    } else {
      // Move children to the deleted category's parent
      const parentId = category.parent;
      let newAncestors = [];
      let newDepth = 0;

      if (parentId) {
        const ancestorData = await Category.buildAncestors(parentId);
        newAncestors = ancestorData.ancestors;
        newDepth = ancestorData.depth;
      }

      // Update direct children
      const directChildren = await Category.find({ parent: id });
      for (const child of directChildren) {
        child.parent = parentId;
        child.ancestors = newAncestors;
        child.depth = newDepth;
        await child.save();

        // Update descendants of this child
        await Category.updateDescendantsAncestors(
          child._id,
          newAncestors,
          newDepth
        );
      }
    }
  }

  // Delete the category
  await Category.findByIdAndDelete(id);

  res.status(200).json({
    status: "success",
    message: "تم حذف التصنيف بنجاح",
    data: null,
  });
});

/**
 * @route   PATCH /api/categories/:id/toggle-active
 * @desc    Toggle category active status
 * @access  Private (Admin, Editor)
 */
exports.toggleActive = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  category.isActive = !category.isActive;
  await category.save();

  res.status(200).json({
    status: "success",
    message: `تم ${category.isActive ? "تفعيل" : "إلغاء تفعيل"} التصنيف بنجاح`,
    data: {
      category,
    },
  });
});

/**
 * @route   PATCH /api/categories/bulk-toggle-active
 * @desc    Toggle active status for a category and all its descendants
 * @access  Private (Admin)
 */
exports.bulkToggleActive = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { isActive } = req.body;

  const category = await Category.findById(id);
  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  // Update the category
  category.isActive = isActive;
  await category.save();

  // Update all descendants
  await Category.updateMany({ "ancestors._id": id }, { isActive });

  const updatedCount = await Category.countDocuments({
    $or: [{ _id: id }, { "ancestors._id": id }],
    isActive,
  });

  res.status(200).json({
    status: "success",
    message: `تم ${isActive ? "تفعيل" : "إلغاء تفعيل"} ${updatedCount} تصنيف`,
    data: {
      updatedCount,
    },
  });
});

/**
 * @route   GET /api/categories/:id/path
 * @desc    Get the full path/breadcrumb for a category
 * @access  Public
 */
exports.getCategoryPath = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return next(new AppError("التصنيف غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      breadcrumbs: category.getBreadcrumbs(),
      fullPath: category.getFullPath(),
      depth: category.depth,
    },
  });
});

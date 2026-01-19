const mongoose = require("mongoose");

/**
 * Ancestor Schema - Embedded document for materialized path
 * Stores minimal data for efficient breadcrumb generation
 */
const ancestorSchema = new mongoose.Schema(
  {
    _id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

/**
 * Category Schema with Self-Referencing and Materialized Path (Ancestors)
 * Supports infinite dynamic nesting (e.g., Men > Clothing > Tops > T-Shirts)
 */
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      maxlength: [50, "Category name cannot exceed 50 characters"],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    image: {
      type: String,
      default: null,
    },
    // Direct Parent Reference
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    // Materialized Path (Array of Ancestors) for fast lookups/breadcrumbs
    // Contains all ancestors from root to direct parent
    ancestors: {
      type: [ancestorSchema],
      default: [],
    },
    // Depth level in the tree (0 = root, 1 = first child, etc.)
    depth: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for optimized queries
categorySchema.index({ slug: 1 });
categorySchema.index({ parent: 1 });
categorySchema.index({ isActive: 1 });
categorySchema.index({ sortOrder: 1 });
categorySchema.index({ depth: 1 });
// Index for finding all descendants of a category
categorySchema.index({ "ancestors._id": 1 });

// Virtual for subcategories (direct children)
categorySchema.virtual("subcategories", {
  ref: "Category",
  localField: "_id",
  foreignField: "parent",
});

// Virtual for product count
categorySchema.virtual("productCount", {
  ref: "Product",
  localField: "_id",
  foreignField: "category",
  count: true,
});

// Generate slug before saving
categorySchema.pre("save", function () {
  if (this.isModified("name")) {
    this.slug =
      this.name
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString(36);
  }
});

/**
 * Static method to build ancestors array from parent
 * @param {ObjectId|null} parentId - The parent category ID
 * @returns {Promise<{ancestors: Array, depth: number}>}
 */
categorySchema.statics.buildAncestors = async function (parentId) {
  if (!parentId) {
    return { ancestors: [], depth: 0 };
  }

  const parent = await this.findById(parentId).lean();
  if (!parent) {
    throw new Error("Parent category not found");
  }

  const ancestors = [
    ...parent.ancestors,
    {
      _id: parent._id,
      name: parent.name,
      slug: parent.slug,
    },
  ];

  return { ancestors, depth: ancestors.length };
};

/**
 * Static method to get all descendants of a category
 * @param {ObjectId} categoryId - The category ID
 * @returns {Promise<Array>} - Array of descendant categories
 */
categorySchema.statics.getDescendants = async function (categoryId) {
  return this.find({ "ancestors._id": categoryId }).lean();
};

/**
 * Static method to check if moving a category would create a circular reference
 * @param {ObjectId} categoryId - The category being moved
 * @param {ObjectId} newParentId - The proposed new parent
 * @returns {Promise<boolean>} - True if circular reference would be created
 */
categorySchema.statics.wouldCreateCircularReference = async function (
  categoryId,
  newParentId
) {
  if (!newParentId) return false;

  // A category cannot be its own parent
  if (categoryId.toString() === newParentId.toString()) {
    return true;
  }

  // Check if newParentId is a descendant of categoryId
  const descendants = await this.getDescendants(categoryId);
  return descendants.some(
    (desc) => desc._id.toString() === newParentId.toString()
  );
};

/**
 * Static method to update ancestors for a category and all its descendants
 * Used when a category's parent changes
 * @param {ObjectId} categoryId - The category whose parent changed
 * @param {Array} newAncestors - The new ancestors array for this category
 * @param {number} newDepth - The new depth for this category
 */
categorySchema.statics.updateDescendantsAncestors = async function (
  categoryId,
  newAncestors,
  newDepth
) {
  const category = await this.findById(categoryId).lean();
  if (!category) return;

  // Get all direct children
  const children = await this.find({ parent: categoryId }).lean();

  for (const child of children) {
    // Build new ancestors for child: newAncestors + current category
    const childNewAncestors = [
      ...newAncestors,
      {
        _id: category._id,
        name: category.name,
        slug: category.slug,
      },
    ];
    const childNewDepth = newDepth + 1;

    // Update the child
    await this.findByIdAndUpdate(child._id, {
      ancestors: childNewAncestors,
      depth: childNewDepth,
    });

    // Recursively update this child's descendants
    await this.updateDescendantsAncestors(
      child._id,
      childNewAncestors,
      childNewDepth
    );
  }
};

/**
 * Instance method to get the full path as a string
 * @param {string} separator - The separator to use (default: ' > ')
 * @returns {string} - Full path string (e.g., "Men > Clothing > Tops")
 */
categorySchema.methods.getFullPath = function (separator = " > ") {
  const ancestorNames = this.ancestors.map((a) => a.name);
  return [...ancestorNames, this.name].join(separator);
};

/**
 * Instance method to get breadcrumb data
 * @returns {Array} - Array of breadcrumb items with _id, name, slug
 */
categorySchema.methods.getBreadcrumbs = function () {
  return [
    ...this.ancestors,
    {
      _id: this._id,
      name: this.name,
      slug: this.slug,
    },
  ];
};

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;

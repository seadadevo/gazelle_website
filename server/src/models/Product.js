const mongoose = require("mongoose");

// Variant sub-document schema for tracking stock per size/color combination
const variantSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      required: [true, "Variant size is required"],
      trim: true,
      uppercase: true,
    },
    color: {
      type: String,
      required: [true, "Variant color is required"],
      trim: true,
    },
    colorCode: {
      type: String,
      trim: true,
      validate: {
        validator: function (v) {
          // Allow null, undefined, or empty string
          if (!v || v === "") return true;
          // Validate hex color format
          return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
        },
        message: "Invalid hex color code",
      },
    },
    sku: {
      type: String,
      required: [true, "Variant SKU is required"],
      uppercase: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    price: {
      type: Number,
      min: [0, "Price cannot be negative"],
      default: null, // Optional price override for this variant
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    _id: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for checking if variant is out of stock
variantSchema.virtual("isOutOfStock").get(function () {
  return this.stock === 0;
});

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Product title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [500, "Short description cannot exceed 500 characters"],
    },
    // Base price for the product (variants can override)
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    discountPrice: {
      type: Number,
      min: [0, "Discount price cannot be negative"],
      validate: {
        validator: function (value) {
          return !value || value < this.price;
        },
        message: "Discount price must be less than regular price",
      },
    },
    discountPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"],
    },
    collection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      default: null,
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        alt: {
          type: String,
          default: "",
        },
        isPrimary: {
          type: Boolean,
          default: false,
        },
        // Link image to specific color variant
        color: {
          type: String,
          trim: true,
          default: null,
        },
      },
    ],
    // Variants array for tracking stock per size/color combination
    variants: {
      type: [variantSchema],
      validate: {
        validator: function (variants) {
          // Ensure at least one variant exists
          return variants && variants.length > 0;
        },
        message: "Product must have at least one variant",
      },
    },
    // Auto-calculated total stock from all variants
    stockQuantity: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: 0,
    },
    // Denormalized arrays for fast filtering queries
    availableSizes: [
      {
        type: String,
        trim: true,
        uppercase: true,
      },
    ],
    availableColors: [
      {
        type: String,
        trim: true,
      },
    ],
    material: {
      type: String,
      trim: true,
    },
    careInstructions: {
      type: String,
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
    soldCount: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    metaTitle: {
      type: String,
      trim: true,
      maxlength: 70,
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 160,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for query optimization
productSchema.index({ slug: 1 });
productSchema.index({ category: 1 });
productSchema.index({ collection: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ price: 1 });
productSchema.index({ stockQuantity: 1 });
productSchema.index({ soldCount: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ title: "text", description: "text", tags: "text" });

// Compound indexes
productSchema.index({ isActive: 1, category: 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ stockQuantity: 1, lowStockThreshold: 1 });

// Indexes for variant-based queries (optimized for filtering by color/size)
productSchema.index({ availableColors: 1 });
productSchema.index({ availableSizes: 1 });
productSchema.index({ "variants.sku": 1 });
productSchema.index({ "variants.color": 1, "variants.stock": 1 });
productSchema.index({ "variants.size": 1, "variants.stock": 1 });
productSchema.index({ isActive: 1, availableColors: 1 });
productSchema.index({ isActive: 1, availableSizes: 1 });

// Virtual for checking if product is on sale
productSchema.virtual("isOnSale").get(function () {
  return this.discountPrice && this.discountPrice < this.price;
});

// Virtual for checking low stock
productSchema.virtual("isLowStock").get(function () {
  return this.stockQuantity <= this.lowStockThreshold;
});

// Virtual for checking out of stock
productSchema.virtual("isOutOfStock").get(function () {
  return this.stockQuantity === 0;
});

// Virtual for effective price
productSchema.virtual("effectivePrice").get(function () {
  return this.discountPrice || this.price;
});

// Virtual for price range (if variants have different prices)
productSchema.virtual("priceRange").get(function () {
  if (!this.variants || this.variants.length === 0) {
    return { min: this.price, max: this.price };
  }

  const prices = this.variants
    .filter((v) => v.isActive)
    .map((v) => v.price || this.price);

  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
});

// Pre-save hook to calculate stockQuantity and update denormalized arrays
productSchema.pre("save", function () {
  // Generate slug from title
  if (this.isModified("title")) {
    this.slug =
      this.title
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString(36);
  }

  // Calculate discount percentage
  if (this.discountPrice && this.price > 0) {
    this.discountPercentage = Math.round(
      ((this.price - this.discountPrice) / this.price) * 100
    );
  } else {
    this.discountPercentage = 0;
  }

  // Calculate total stock from all active variants
  if (this.variants && this.variants.length > 0) {
    this.stockQuantity = this.variants
      .filter((v) => v.isActive)
      .reduce((total, variant) => total + variant.stock, 0);

    // Update denormalized arrays for fast filtering
    const activeVariants = this.variants.filter(
      (v) => v.isActive && v.stock > 0
    );
    this.availableSizes = [...new Set(activeVariants.map((v) => v.size))];
    this.availableColors = [...new Set(activeVariants.map((v) => v.color))];
  } else {
    this.stockQuantity = 0;
    this.availableSizes = [];
    this.availableColors = [];
  }
});

// Static method to get low stock products
productSchema.statics.getLowStockProducts = function (limit = 10) {
  return this.aggregate([
    {
      $match: {
        isActive: true,
        $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] },
      },
    },
    { $sort: { stockQuantity: 1 } },
    { $limit: limit },
    {
      $lookup: {
        from: "categories",
        localField: "category",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        title: 1,
        stockQuantity: 1,
        lowStockThreshold: 1,
        "category.name": 1,
        price: 1,
        variants: 1,
      },
    },
  ]);
};

// Static method to get top selling products
productSchema.statics.getTopSelling = function (limit = 10) {
  return this.find({ isActive: true })
    .sort({ soldCount: -1 })
    .limit(limit)
    .populate("category", "name")
    .select(
      "title soldCount price discountPrice images stockQuantity variants"
    );
};

// Static method to find products by color (optimized query)
productSchema.statics.findByColor = function (color, options = {}) {
  const query = {
    isActive: true,
    availableColors: { $regex: new RegExp(`^${color}$`, "i") },
  };

  if (options.inStock) {
    query.stockQuantity = { $gt: 0 };
  }

  return this.find(query).populate("category", "name").select("-__v");
};

// Static method to find products by size (optimized query)
productSchema.statics.findBySize = function (size, options = {}) {
  const query = {
    isActive: true,
    availableSizes: size.toUpperCase(),
  };

  if (options.inStock) {
    query.stockQuantity = { $gt: 0 };
  }

  return this.find(query).populate("category", "name").select("-__v");
};

// Static method to find products by color and size combination
productSchema.statics.findByVariant = function (color, size, options = {}) {
  const query = {
    isActive: true,
    variants: {
      $elemMatch: {
        color: { $regex: new RegExp(`^${color}$`, "i") },
        size: size.toUpperCase(),
        isActive: true,
        ...(options.inStock && { stock: { $gt: 0 } }),
      },
    },
  };

  return this.find(query).populate("category", "name").select("-__v");
};

// Static method to get variant by SKU
productSchema.statics.findVariantBySku = async function (sku) {
  const product = await this.findOne({
    "variants.sku": sku.toUpperCase(),
    isActive: true,
  });

  if (!product) return null;

  const variant = product.variants.find((v) => v.sku === sku.toUpperCase());
  return { product, variant };
};

// Instance method to get effective price for a variant
productSchema.methods.getVariantPrice = function (variantId) {
  const variant = this.variants.id(variantId);
  if (!variant) return null;

  // Return variant price if set, otherwise use base product price
  const basePrice = variant.price || this.price;
  return this.discountPrice
    ? Math.min(this.discountPrice, basePrice)
    : basePrice;
};

// Instance method to check stock for a specific variant
productSchema.methods.checkVariantStock = function (variantId, quantity = 1) {
  const variant = this.variants.id(variantId);
  if (!variant) return { available: false, message: "Variant not found" };
  if (!variant.isActive)
    return { available: false, message: "Variant is not active" };
  if (variant.stock < quantity) {
    return {
      available: false,
      message: `Only ${variant.stock} items available`,
      currentStock: variant.stock,
    };
  }
  return { available: true, currentStock: variant.stock };
};

// Instance method to update variant stock (for order processing)
productSchema.methods.updateVariantStock = async function (
  variantId,
  quantity
) {
  const variant = this.variants.id(variantId);
  if (!variant) throw new Error("Variant not found");

  const newStock = variant.stock + quantity;
  if (newStock < 0) throw new Error("Insufficient stock");

  variant.stock = newStock;
  await this.save();

  return variant;
};

const Product = mongoose.model("Product", productSchema);

module.exports = Product;

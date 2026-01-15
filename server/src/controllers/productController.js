const { Product } = require("../models");
const { AppError, catchAsync, APIFeatures } = require("../utils");
const mongoose = require("mongoose");

/**
 * @route   GET /api/products
 * @desc    الحصول على جميع المنتجات مع الفلترة والترتيب (بما في ذلك فلترة الـ variants)
 * @access  Private
 */
exports.getAllProducts = catchAsync(async (req, res, next) => {
  // بناء الاستعلام مع فلترة variants
  const features = new APIFeatures(
    Product.find()
      .populate("category", "name slug")
      .populate("collection", "name slug"),
    req.query
  )
    .filter()
    .filterByVariants()
    .filterByPrice()
    .search(["title", "description"])
    .sort()
    .limitFields()
    .paginate();

  // تنفيذ الاستعلام
  const products = await features.query;

  // حساب إجمالي المنتجات مع نفس الفلاتر (بدون pagination)
  const countFeatures = new APIFeatures(Product.find(), req.query)
    .filter()
    .filterByVariants()
    .filterByPrice()
    .search(["title", "description"]);

  const totalProducts = await Product.countDocuments(
    countFeatures.query.getFilter()
  );

  // تحضير البيانات مع تمييز الـ variants المطابقة للفلتر
  const { color, size, colors, sizes } = req.query;
  const hasVariantFilter = color || size || colors || sizes;

  let responseProducts = products;

  // إذا كان هناك فلتر للـ variants، حدد الـ variants المطابقة
  if (hasVariantFilter) {
    responseProducts = products.map((product) => {
      const productObj = product.toObject();

      // تحديد الـ variants المطابقة للفلتر
      productObj.matchingVariants = productObj.variants.filter((variant) => {
        let matches = true;

        // فلتر اللون
        if (color) {
          matches =
            matches && variant.color.toLowerCase() === color.toLowerCase();
        }
        if (colors) {
          const colorArray = colors
            .split(",")
            .map((c) => c.trim().toLowerCase());
          matches = matches && colorArray.includes(variant.color.toLowerCase());
        }

        // فلتر المقاس
        if (size) {
          matches = matches && variant.size === size.toUpperCase();
        }
        if (sizes) {
          const sizeArray = sizes.split(",").map((s) => s.trim().toUpperCase());
          matches = matches && sizeArray.includes(variant.size);
        }

        // التأكد من أن الـ variant متاح
        matches = matches && variant.isActive && variant.stock > 0;

        return matches;
      });

      return productObj;
    });
  }

  res.status(200).json({
    status: "success",
    results: products.length,
    pagination: features.getPaginationInfo(totalProducts),
    filters: {
      applied: features.getVariantFilters(),
      hasVariantFilter,
    },
    data: {
      products: responseProducts,
    },
  });
});

/**
 * @route   GET /api/products/filter-advanced
 * @desc    فلترة متقدمة باستخدام Aggregation Pipeline (للأداء العالي)
 * @access  Private
 */
exports.getProductsAdvancedFilter = catchAsync(async (req, res, next) => {
  const {
    color,
    size,
    colors,
    sizes,
    category,
    collection,
    minPrice,
    maxPrice,
    inStock,
    search,
    sort,
    page = 1,
    limit = 20,
  } = req.query;

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  // بناء مراحل الـ Aggregation Pipeline
  const pipeline = [];

  // المرحلة 1: الفلترة الأساسية
  const matchStage = { isActive: true };

  if (category) {
    matchStage.category = new mongoose.Types.ObjectId(category);
  }

  if (collection) {
    matchStage.collection = new mongoose.Types.ObjectId(collection);
  }

  if (minPrice || maxPrice) {
    matchStage.price = {};
    if (minPrice) matchStage.price.$gte = parseFloat(minPrice);
    if (maxPrice) matchStage.price.$lte = parseFloat(maxPrice);
  }

  if (search) {
    matchStage.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  if (inStock === "true") {
    matchStage.stockQuantity = { $gt: 0 };
  }

  pipeline.push({ $match: matchStage });

  // المرحلة 2: فك الـ variants للفلترة المتقدمة (إذا كان هناك فلتر)
  const hasVariantFilter = color || size || colors || sizes;

  if (hasVariantFilter) {
    // فك الـ variants array
    pipeline.push({ $unwind: "$variants" });

    // فلترة الـ variants
    const variantMatch = {
      "variants.isActive": true,
    };

    // فلتر اللون
    if (color) {
      variantMatch["variants.color"] = {
        $regex: new RegExp(`^${color}$`, "i"),
      };
    }
    if (colors) {
      const colorArray = colors.split(",").map((c) => c.trim());
      variantMatch["variants.color"] = {
        $in: colorArray.map((c) => new RegExp(`^${c}$`, "i")),
      };
    }

    // فلتر المقاس
    if (size) {
      variantMatch["variants.size"] = size.toUpperCase();
    }
    if (sizes) {
      const sizeArray = sizes.split(",").map((s) => s.trim().toUpperCase());
      variantMatch["variants.size"] = { $in: sizeArray };
    }

    // فلتر المخزون للـ variant
    if (inStock === "true") {
      variantMatch["variants.stock"] = { $gt: 0 };
    }

    pipeline.push({ $match: variantMatch });

    // إعادة تجميع الـ variants المطابقة لكل منتج
    pipeline.push({
      $group: {
        _id: "$_id",
        title: { $first: "$title" },
        slug: { $first: "$slug" },
        description: { $first: "$description" },
        shortDescription: { $first: "$shortDescription" },
        price: { $first: "$price" },
        discountPrice: { $first: "$discountPrice" },
        discountPercentage: { $first: "$discountPercentage" },
        category: { $first: "$category" },
        collection: { $first: "$collection" },
        images: { $first: "$images" },
        stockQuantity: { $first: "$stockQuantity" },
        lowStockThreshold: { $first: "$lowStockThreshold" },
        availableSizes: { $first: "$availableSizes" },
        availableColors: { $first: "$availableColors" },
        material: { $first: "$material" },
        tags: { $first: "$tags" },
        isActive: { $first: "$isActive" },
        isFeatured: { $first: "$isFeatured" },
        isNewArrival: { $first: "$isNewArrival" },
        isBestSeller: { $first: "$isBestSeller" },
        soldCount: { $first: "$soldCount" },
        averageRating: { $first: "$averageRating" },
        reviewCount: { $first: "$reviewCount" },
        createdAt: { $first: "$createdAt" },
        updatedAt: { $first: "$updatedAt" },
        // تجميع الـ variants المطابقة
        matchingVariants: { $push: "$variants" },
        // حساب إجمالي المخزون للـ variants المطابقة
        matchingStock: { $sum: "$variants.stock" },
      },
    });

    // إضافة حقل لعدد الـ variants المطابقة
    pipeline.push({
      $addFields: {
        matchingVariantsCount: { $size: "$matchingVariants" },
      },
    });
  }

  // المرحلة 3: Lookup للـ category و collection
  pipeline.push(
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
      $lookup: {
        from: "collections",
        localField: "collection",
        foreignField: "_id",
        as: "collection",
      },
    },
    { $unwind: { path: "$collection", preserveNullAndEmptyArrays: true } }
  );

  // المرحلة 4: الترتيب
  let sortStage = { createdAt: -1 };
  if (sort) {
    sortStage = {};
    const sortFields = sort.split(",");
    sortFields.forEach((field) => {
      if (field.startsWith("-")) {
        sortStage[field.substring(1)] = -1;
      } else {
        sortStage[field] = 1;
      }
    });
  }
  pipeline.push({ $sort: sortStage });

  // المرحلة 5: Facet للـ pagination والعد
  pipeline.push({
    $facet: {
      products: [{ $skip: skip }, { $limit: limitNum }],
      totalCount: [{ $count: "count" }],
      // إحصائيات إضافية
      aggregations: [
        {
          $group: {
            _id: null,
            minPrice: { $min: "$price" },
            maxPrice: { $max: "$price" },
            avgPrice: { $avg: "$price" },
            totalStock: { $sum: "$stockQuantity" },
          },
        },
      ],
    },
  });

  // تنفيذ الـ Pipeline
  const [result] = await Product.aggregate(pipeline);

  const products = result.products || [];
  const totalProducts = result.totalCount[0]?.count || 0;
  const aggregations = result.aggregations[0] || {};

  // حساب معلومات الـ pagination
  const totalPages = Math.ceil(totalProducts / limitNum);

  res.status(200).json({
    status: "success",
    results: products.length,
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalResults: totalProducts,
      resultsPerPage: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
    filters: {
      applied: {
        color,
        size,
        colors,
        sizes,
        category,
        collection,
        minPrice,
        maxPrice,
        inStock,
        search,
      },
      hasVariantFilter,
    },
    aggregations: {
      priceRange: {
        min: aggregations.minPrice,
        max: aggregations.maxPrice,
        avg: Math.round(aggregations.avgPrice * 100) / 100,
      },
      totalStock: aggregations.totalStock,
    },
    data: {
      products,
    },
  });
});

/**
 * @route   GET /api/products/available-filters
 * @desc    الحصول على الفلاتر المتاحة (ألوان، مقاسات، نطاق السعر)
 * @access  Public
 */
exports.getAvailableFilters = catchAsync(async (req, res, next) => {
  const { category, collection } = req.query;

  const matchStage = { isActive: true, stockQuantity: { $gt: 0 } };

  if (category) {
    matchStage.category = new mongoose.Types.ObjectId(category);
  }

  if (collection) {
    matchStage.collection = new mongoose.Types.ObjectId(collection);
  }

  const [filters] = await Product.aggregate([
    { $match: matchStage },
    { $unwind: "$variants" },
    { $match: { "variants.isActive": true, "variants.stock": { $gt: 0 } } },
    {
      $group: {
        _id: null,
        colors: { $addToSet: "$variants.color" },
        sizes: { $addToSet: "$variants.size" },
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
        totalProducts: { $addToSet: "$_id" },
      },
    },
    {
      $project: {
        _id: 0,
        colors: { $sortArray: { input: "$colors", sortBy: 1 } },
        sizes: 1,
        priceRange: { min: "$minPrice", max: "$maxPrice" },
        productCount: { $size: "$totalProducts" },
      },
    },
  ]);

  // ترتيب المقاسات بشكل منطقي
  const sizeOrder = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  const sortedSizes =
    filters?.sizes?.sort((a, b) => {
      const indexA = sizeOrder.indexOf(a);
      const indexB = sizeOrder.indexOf(b);
      if (indexA === -1 && indexB === -1) return a.localeCompare(b);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    }) || [];

  res.status(200).json({
    status: "success",
    data: {
      colors: filters?.colors || [],
      sizes: sortedSizes,
      priceRange: filters?.priceRange || { min: 0, max: 0 },
      productCount: filters?.productCount || 0,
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
    .populate("category", "name slug description")
    .populate("collection", "name slug description");

  if (!product) {
    return next(new AppError("المنتج غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      product,
    },
  });
});

/**
 * @route   POST /api/products
 * @desc    إنشاء منتج جديد مع variants
 * @access  Private (Admin, Editor)
 */
exports.createProduct = catchAsync(async (req, res, next) => {
  const { title, variants, ...rest } = req.body;

  // Validate variants array exists
  if (!variants || !Array.isArray(variants) || variants.length === 0) {
    return next(
      new AppError("يجب إضافة variant واحد على الأقل (مقاس ولون)", 400)
    );
  }

  // Generate base slug for SKU generation (handles Arabic and non-English characters)
  const baseSlug =
    title
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "")
      .substring(0, 6) || "PRD"; // Fallback for non-Latin titles

  // Check for duplicate variants (same size + color combination)
  const variantKeys = new Set();
  const processedVariants = [];
  const skusToCheck = [];

  for (const variant of variants) {
    const { size, color, sku, stock, price, colorCode, isActive } = variant;

    // Validate required fields
    if (!size || !color) {
      return next(new AppError("كل variant يجب أن يحتوي على مقاس ولون", 400));
    }

    const normalizedSize = size.toUpperCase().trim();
    const normalizedColor = color.trim();
    const variantKey = `${normalizedColor.toLowerCase()}-${normalizedSize}`;

    // Check for duplicates within the request
    if (variantKeys.has(variantKey)) {
      return next(
        new AppError(
          `يوجد تكرار في المقاسات والألوان: ${normalizedColor} - ${normalizedSize}`,
          400
        )
      );
    }
    variantKeys.add(variantKey);

    // Auto-generate SKU if not provided with random 4-digit suffix for uniqueness
    let variantSku = sku;
    if (!variantSku) {
      const colorSlug =
        normalizedColor
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "")
          .substring(0, 3) || "CLR";
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      variantSku = `${baseSlug}-${colorSlug}-${normalizedSize}-${randomPart}`;
    } else {
      variantSku = variantSku.toUpperCase().trim();
    }

    skusToCheck.push(variantSku);

    processedVariants.push({
      size: normalizedSize,
      color: normalizedColor,
      colorCode: colorCode || null,
      sku: variantSku,
      stock: stock !== undefined ? Math.max(0, stock) : 0,
      price: price !== undefined ? price : null,
      isActive: isActive !== undefined ? isActive : true,
    });
  }

  // Batch check for existing SKUs in database
  const existingSkus = await Product.findOne({
    "variants.sku": { $in: skusToCheck },
  });
  if (existingSkus) {
    const conflictingSku = skusToCheck.find((sku) =>
      existingSkus.variants.some((v) => v.sku === sku)
    );
    return next(new AppError(`SKU موجود بالفعل: ${conflictingSku}`, 400));
  }

  // Create product with processed variants
  try {
    const product = await Product.create({
      title,
      variants: processedVariants,
      ...rest,
    });

    await product.populate([
      { path: "category", select: "name slug" },
      { path: "collection", select: "name slug" },
    ]);

    res.status(201).json({
      status: "success",
      message: "تم إنشاء المنتج بنجاح",
      data: {
        product,
      },
    });
  } catch (error) {
    console.error("Product creation error:", error);
    return next(new AppError(error.message || "فشل في إنشاء المنتج", 500));
  }
});

/**
 * @route   PATCH /api/products/:id
 * @desc    تحديث منتج مع معالجة Variants بشكل ذكي
 * @access  Private (Admin, Editor)
 */
exports.updateProduct = catchAsync(async (req, res, next) => {
  const { variants, title, ...rest } = req.body;

  // Get existing product
  const existingProduct = await Product.findById(req.params.id);
  if (!existingProduct) {
    return next(new AppError("المنتج غير موجود", 404));
  }

  // Prepare update data
  const updateData = { ...rest };
  if (title) updateData.title = title;

  // If variants are being updated, process them
  if (variants && Array.isArray(variants)) {
    // Validate at least one variant
    if (variants.length === 0) {
      return next(new AppError("يجب إضافة variant واحد على الأقل", 400));
    }

    // Generate base slug for SKU
    const productTitle = title || existingProduct.title;
    const baseSlug =
      productTitle
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "")
        .substring(0, 6) || "PRD";

    // Check for duplicate variants
    const variantKeys = new Set();
    const processedVariants = [];
    const newSkusToCheck = [];

    for (const variant of variants) {
      const { _id, size, color, sku, stock, price, colorCode, isActive } =
        variant;

      // Validate required fields
      if (!size || !color) {
        return next(new AppError("كل variant يجب أن يحتوي على مقاس ولون", 400));
      }

      const normalizedSize = size.toUpperCase().trim();
      const normalizedColor = color.trim();
      const variantKey = `${normalizedColor.toLowerCase()}-${normalizedSize}`;

      // Check for duplicates within the request
      if (variantKeys.has(variantKey)) {
        return next(
          new AppError(
            `يوجد تكرار في المقاسات والألوان: ${normalizedColor} - ${normalizedSize}`,
            400
          )
        );
      }
      variantKeys.add(variantKey);

      // Handle SKU generation
      let variantSku = sku;
      const isExistingVariant = _id && !_id.toString().startsWith("temp_");

      if (!variantSku) {
        // Auto-generate SKU for new variants
        const colorSlug =
          normalizedColor
            .toUpperCase()
            .replace(/[^A-Z0-9]+/g, "")
            .substring(0, 3) || "CLR";
        const randomPart = Math.floor(1000 + Math.random() * 9000);
        variantSku = `${baseSlug}-${colorSlug}-${normalizedSize}-${randomPart}`;
      } else {
        variantSku = variantSku.toUpperCase().trim();
      }

      // Only check new SKUs that aren't from existing variants
      if (!isExistingVariant) {
        newSkusToCheck.push(variantSku);
      }

      const processedVariant = {
        size: normalizedSize,
        color: normalizedColor,
        colorCode: colorCode || null,
        sku: variantSku,
        stock: stock !== undefined ? Math.max(0, stock) : 0,
        price: price !== undefined ? price : null,
        isActive: isActive !== undefined ? isActive : true,
      };

      // Preserve _id for existing variants
      if (isExistingVariant) {
        processedVariant._id = _id;
      }

      processedVariants.push(processedVariant);
    }

    // Check for SKU conflicts with other products (excluding current)
    if (newSkusToCheck.length > 0) {
      const skuConflict = await Product.findOne({
        _id: { $ne: req.params.id },
        "variants.sku": { $in: newSkusToCheck },
      });
      if (skuConflict) {
        const conflictingSku = newSkusToCheck.find((sku) =>
          skuConflict.variants.some((v) => v.sku === sku)
        );
        return next(new AppError(`SKU موجود بالفعل: ${conflictingSku}`, 400));
      }
    }

    updateData.variants = processedVariants;
  }

  // Update product
  const product = await Product.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate("category", "name slug")
    .populate("collection", "name slug");

  res.status(200).json({
    status: "success",
    message: "تم تحديث المنتج بنجاح",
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
    return next(new AppError("المنتج غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    message: "تم حذف المنتج بنجاح",
    data: null,
  });
});

/**
 * @route   PATCH /api/products/:id/stock
 * @desc    تحديث مخزون المنتج (variant-based) باستخدام Atomic Operations
 * @access  Private (Admin, Editor)
 */
exports.updateStock = catchAsync(async (req, res, next) => {
  const { variantId, stock, variants, adjustment } = req.body;
  const productId = req.params.id;

  // Validate product exists
  const productExists = await Product.exists({ _id: productId });
  if (!productExists) {
    return next(new AppError("المنتج غير موجود", 404));
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SINGLE VARIANT UPDATE - Using Atomic $inc or $set with positional operator
  // ═══════════════════════════════════════════════════════════════════════════
  if (variantId !== undefined) {
    // First, verify the variant exists and get current stock for validation
    const product = await Product.findOne(
      { _id: productId, "variants._id": variantId },
      { "variants.$": 1 }
    );

    if (!product || !product.variants || product.variants.length === 0) {
      return next(new AppError("المقاس/اللون غير موجود", 404));
    }

    const currentVariant = product.variants[0];
    let updateOperation;
    let newStockValue;

    if (stock !== undefined) {
      // Absolute stock update using $set
      newStockValue = Math.max(0, Number(stock));
      updateOperation = {
        $set: {
          "variants.$.stock": newStockValue,
          "variants.$.isActive": newStockValue > 0,
        },
      };
    } else if (adjustment !== undefined) {
      // Relative stock update using $inc
      const adjustmentValue = Number(adjustment);
      newStockValue = currentVariant.stock + adjustmentValue;

      // Validate stock won't go negative
      if (newStockValue < 0) {
        return next(
          new AppError(
            `المخزون غير كافي. المتوفر حالياً: ${currentVariant.stock}`,
            400
          )
        );
      }

      // Use atomic $inc for the stock adjustment
      updateOperation = {
        $inc: { "variants.$.stock": adjustmentValue },
      };

      // If resulting stock is 0, we need to set isActive to false
      if (newStockValue === 0) {
        updateOperation.$set = { "variants.$.isActive": false };
      } else if (!currentVariant.isActive && newStockValue > 0) {
        // Re-activate if stock is being replenished
        updateOperation.$set = { "variants.$.isActive": true };
      }
    } else {
      return next(new AppError("يجب توفير stock أو adjustment", 400));
    }

    // Atomic update
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, "variants._id": variantId },
      updateOperation,
      { new: true, runValidators: true }
    )
      .populate("category", "name slug")
      .populate("collection", "name slug");

    // Recalculate stockQuantity and availableSizes/availableColors after atomic update
    await updatedProduct.save(); // This triggers the pre-save hook

    const updatedVariant = updatedProduct.variants.id(variantId);

    return res.status(200).json({
      status: "success",
      message: `تم تحديث مخزون ${updatedVariant.color} - ${updatedVariant.size} بنجاح`,
      data: {
        product: updatedProduct,
        updatedVariant: {
          _id: updatedVariant._id,
          sku: updatedVariant.sku,
          size: updatedVariant.size,
          color: updatedVariant.color,
          previousStock: currentVariant.stock,
          currentStock: updatedVariant.stock,
          isActive: updatedVariant.isActive,
        },
      },
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // BULK UPDATE - Using bulkWrite for atomicity and performance
  // ═══════════════════════════════════════════════════════════════════════════
  if (variants && Array.isArray(variants) && variants.length > 0) {
    // First, fetch the product to validate variants and get current stock values
    const product = await Product.findById(productId);
    if (!product) {
      return next(new AppError("المنتج غير موجود", 404));
    }

    const bulkOps = [];
    const updateResults = [];
    const variantMap = new Map(
      product.variants.map((v) => [v._id.toString(), v])
    );
    const skuMap = new Map(product.variants.map((v) => [v.sku, v]));

    for (const v of variants) {
      const identifier = v._id || v.sku;
      if (!identifier) {
        updateResults.push({
          identifier: "unknown",
          success: false,
          message: "يجب توفير _id أو sku",
        });
        continue;
      }

      // Find the variant
      let existingVariant;
      let variantIdToUpdate;

      if (v._id) {
        existingVariant = variantMap.get(v._id.toString());
        variantIdToUpdate = v._id;
      } else if (v.sku) {
        existingVariant = skuMap.get(v.sku.toUpperCase());
        variantIdToUpdate = existingVariant?._id;
      }

      if (!existingVariant) {
        updateResults.push({
          identifier,
          success: false,
          message: "المقاس/اللون غير موجود",
        });
        continue;
      }

      // Calculate new stock value
      let newStock;
      if (v.stock !== undefined) {
        newStock = Math.max(0, Number(v.stock));
      } else if (v.adjustment !== undefined) {
        newStock = existingVariant.stock + Number(v.adjustment);
        if (newStock < 0) {
          updateResults.push({
            identifier,
            success: false,
            message: `المخزون غير كافي. المتوفر: ${existingVariant.stock}`,
          });
          continue;
        }
      } else {
        updateResults.push({
          identifier,
          success: false,
          message: "يجب توفير stock أو adjustment",
        });
        continue;
      }

      // Determine isActive status
      let newIsActive;
      if (v.isActive !== undefined) {
        newIsActive = v.isActive;
      } else {
        newIsActive = newStock > 0;
      }

      // Build the update object
      const updateFields = {
        "variants.$.stock": newStock,
        "variants.$.isActive": newIsActive,
      };

      // Include price update if provided
      if (v.price !== undefined) {
        updateFields["variants.$.price"] = v.price;
      }

      // Add to bulk operations
      bulkOps.push({
        updateOne: {
          filter: { _id: productId, "variants._id": variantIdToUpdate },
          update: { $set: updateFields },
        },
      });

      updateResults.push({
        identifier,
        sku: existingVariant.sku,
        success: true,
        previousStock: existingVariant.stock,
        newStock,
        isActive: newIsActive,
      });
    }

    // Execute bulk write if there are valid operations
    if (bulkOps.length > 0) {
      await Product.bulkWrite(bulkOps, { ordered: false });
    }

    // Fetch updated product and recalculate derived fields
    const updatedProduct = await Product.findById(productId)
      .populate("category", "name slug")
      .populate("collection", "name slug");

    // Trigger pre-save hook to recalculate stockQuantity and available arrays
    await updatedProduct.save();

    const successCount = updateResults.filter((r) => r.success).length;
    const failCount = updateResults.filter((r) => !r.success).length;

    return res.status(200).json({
      status: "success",
      message: `تم تحديث ${successCount} variant بنجاح${
        failCount > 0 ? `، فشل ${failCount}` : ""
      }`,
      data: {
        product: updatedProduct,
        updateResults,
        summary: {
          total: variants.length,
          successful: successCount,
          failed: failCount,
        },
      },
    });
  }

  // No valid update parameters provided
  return next(
    new AppError(
      "يجب توفير variantId و stock/adjustment، أو مصفوفة variants",
      400
    )
  );
});

/**
 * @route   PATCH /api/products/:id/variants/:variantId/stock
 * @desc    تحديث مخزون variant محدد باستخدام Atomic Operations
 * @access  Private (Admin, Editor)
 */
exports.updateVariantStock = catchAsync(async (req, res, next) => {
  const { id: productId, variantId } = req.params;
  const { stock, adjustment } = req.body;

  // Validate at least one update parameter is provided
  if (stock === undefined && adjustment === undefined) {
    return next(new AppError("يجب توفير stock أو adjustment", 400));
  }

  // First, get current variant data for validation
  const product = await Product.findOne(
    { _id: productId, "variants._id": variantId },
    { "variants.$": 1 }
  );

  if (!product || !product.variants || product.variants.length === 0) {
    return next(new AppError("المنتج أو المقاس/اللون غير موجود", 404));
  }

  const currentVariant = product.variants[0];
  const previousStock = currentVariant.stock;
  let updateOperation;
  let newStockValue;

  if (stock !== undefined) {
    // Absolute stock update using atomic $set
    newStockValue = Math.max(0, Number(stock));
    updateOperation = {
      $set: {
        "variants.$.stock": newStockValue,
        "variants.$.isActive": newStockValue > 0,
      },
    };
  } else {
    // Relative stock update using atomic $inc
    const adjustmentValue = Number(adjustment);
    newStockValue = previousStock + adjustmentValue;

    // Validate stock won't go negative
    if (newStockValue < 0) {
      return next(
        new AppError(
          `المخزون غير كافي. المتوفر حالياً: ${previousStock}، المطلوب خصم: ${Math.abs(
            adjustmentValue
          )}`,
          400
        )
      );
    }

    // Use atomic $inc for adjustment
    updateOperation = {
      $inc: { "variants.$.stock": adjustmentValue },
    };

    // Handle isActive based on resulting stock
    if (newStockValue === 0 && currentVariant.isActive) {
      updateOperation.$set = { "variants.$.isActive": false };
    } else if (newStockValue > 0 && !currentVariant.isActive) {
      updateOperation.$set = { "variants.$.isActive": true };
    }
  }

  // Perform atomic update
  const updatedProduct = await Product.findOneAndUpdate(
    { _id: productId, "variants._id": variantId },
    updateOperation,
    { new: true, runValidators: true }
  );

  if (!updatedProduct) {
    return next(new AppError("فشل تحديث المخزون", 500));
  }

  // Recalculate stockQuantity and availableSizes/availableColors
  await updatedProduct.save(); // Triggers pre-save hook

  const updatedVariant = updatedProduct.variants.id(variantId);

  res.status(200).json({
    status: "success",
    message: `تم تحديث مخزون ${updatedVariant.color} - ${updatedVariant.size}`,
    data: {
      variant: {
        _id: updatedVariant._id,
        sku: updatedVariant.sku,
        size: updatedVariant.size,
        color: updatedVariant.color,
        previousStock,
        currentStock: updatedVariant.stock,
        isActive: updatedVariant.isActive,
      },
      totalProductStock: updatedProduct.stockQuantity,
    },
  });
});

/**
 * @route   POST /api/products/:id/variants
 * @desc    إضافة variant جديد للمنتج مع توليد SKU فريد
 * @access  Private (Admin, Editor)
 */
exports.addVariant = catchAsync(async (req, res, next) => {
  const { size, color, colorCode, sku, stock, price, isActive } = req.body;
  const productId = req.params.id;

  // Validate required fields
  if (!size || !color) {
    return next(new AppError("يجب توفير المقاس واللون", 400));
  }

  const product = await Product.findById(productId);

  if (!product) {
    return next(new AppError("المنتج غير موجود", 404));
  }

  const normalizedSize = size.toUpperCase().trim();
  const normalizedColor = color.trim();

  // Check for duplicate size+color combination in existing variants
  const existingVariant = product.variants.find(
    (v) =>
      v.size === normalizedSize &&
      v.color.toLowerCase() === normalizedColor.toLowerCase()
  );

  if (existingVariant) {
    return next(
      new AppError(
        `هذا المقاس واللون موجود بالفعل: ${normalizedColor} - ${normalizedSize}`,
        400
      )
    );
  }

  // Generate SKU with random suffix for uniqueness
  let variantSku = sku;
  if (!variantSku) {
    // Generate base slug from product title (handles Arabic and non-English)
    const baseSlug =
      product.title
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "")
        .substring(0, 6) || "PRD";

    const colorSlug =
      normalizedColor
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "")
        .substring(0, 3) || "CLR";

    const randomPart = Math.floor(1000 + Math.random() * 9000);
    variantSku = `${baseSlug}-${colorSlug}-${normalizedSize}-${randomPart}`;
  } else {
    variantSku = variantSku.toUpperCase().trim();
  }

  // Check if SKU already exists in database
  const existingSku = await Product.findOne({
    "variants.sku": variantSku,
  });

  if (existingSku) {
    // If auto-generated SKU collides, regenerate with different random
    if (!sku) {
      const baseSlug =
        product.title
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "")
          .substring(0, 6) || "PRD";

      const colorSlug =
        normalizedColor
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "")
          .substring(0, 3) || "CLR";

      const randomPart = Math.floor(1000 + Math.random() * 9000);
      const timestamp = Date.now().toString(36).toUpperCase();
      variantSku = `${baseSlug}-${colorSlug}-${normalizedSize}-${randomPart}-${timestamp}`;
    } else {
      return next(new AppError(`SKU موجود بالفعل: ${variantSku}`, 400));
    }
  }

  // Use atomic $push to add the variant
  const updatedProduct = await Product.findByIdAndUpdate(
    productId,
    {
      $push: {
        variants: {
          size: normalizedSize,
          color: normalizedColor,
          colorCode: colorCode || null,
          sku: variantSku,
          stock: stock !== undefined ? Math.max(0, stock) : 0,
          price: price !== undefined ? price : null,
          isActive: isActive !== undefined ? isActive : true,
        },
      },
    },
    { new: true, runValidators: true }
  )
    .populate("category", "name slug")
    .populate("collection", "name slug");

  // Recalculate stockQuantity and available arrays
  await updatedProduct.save();

  const newVariant = updatedProduct.variants.find((v) => v.sku === variantSku);

  res.status(201).json({
    status: "success",
    message: "تم إضافة المقاس/اللون بنجاح",
    data: {
      product: updatedProduct,
      addedVariant: {
        _id: newVariant._id,
        sku: newVariant.sku,
        size: newVariant.size,
        color: newVariant.color,
        stock: newVariant.stock,
        isActive: newVariant.isActive,
      },
    },
  });
});

/**
 * @route   DELETE /api/products/:id/variants/:variantId
 * @desc    حذف variant من المنتج
 * @access  Private (Admin)
 */
exports.removeVariant = catchAsync(async (req, res, next) => {
  const { id, variantId } = req.params;

  const product = await Product.findById(id);

  if (!product) {
    return next(new AppError("المنتج غير موجود", 404));
  }

  const variant = product.variants.id(variantId);
  if (!variant) {
    return next(new AppError("المقاس/اللون غير موجود", 404));
  }

  // Don't allow removing the last variant
  if (product.variants.length === 1) {
    return next(
      new AppError(
        "لا يمكن حذف آخر مقاس/لون. يجب أن يحتوي المنتج على variant واحد على الأقل",
        400
      )
    );
  }

  product.variants.pull(variantId);
  await product.save();

  res.status(200).json({
    status: "success",
    message: "تم حذف المقاس/اللون بنجاح",
    data: {
      product,
    },
  });
});

/**
 * @route   GET /api/products/by-color/:color
 * @desc    الحصول على المنتجات حسب اللون
 * @access  Public
 */
exports.getProductsByColor = catchAsync(async (req, res, next) => {
  const { color } = req.params;
  const inStock = req.query.inStock === "true";

  const products = await Product.findByColor(color, { inStock });

  res.status(200).json({
    status: "success",
    results: products.length,
    data: {
      products,
    },
  });
});

/**
 * @route   GET /api/products/by-size/:size
 * @desc    الحصول على المنتجات حسب المقاس
 * @access  Public
 */
exports.getProductsBySize = catchAsync(async (req, res, next) => {
  const { size } = req.params;
  const inStock = req.query.inStock === "true";

  const products = await Product.findBySize(size, { inStock });

  res.status(200).json({
    status: "success",
    results: products.length,
    data: {
      products,
    },
  });
});

/**
 * @route   GET /api/products/variant/:sku
 * @desc    الحصول على منتج بواسطة SKU الـ variant
 * @access  Public
 */
exports.getProductByVariantSku = catchAsync(async (req, res, next) => {
  const { sku } = req.params;

  const result = await Product.findVariantBySku(sku);

  if (!result) {
    return next(new AppError("المنتج غير موجود", 404));
  }

  res.status(200).json({
    status: "success",
    data: {
      product: result.product,
      variant: result.variant,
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
    status: "success",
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
    return next(new AppError("المنتج غير موجود", 404));
  }

  product.isActive = !product.isActive;
  await product.save();

  res.status(200).json({
    status: "success",
    message: `تم ${product.isActive ? "تفعيل" : "إلغاء تفعيل"} المنتج بنجاح`,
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
  const [total, active, inactive, lowStock, outOfStock, featured] =
    await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: false }),
      Product.countDocuments({
        isActive: true,
        $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] },
      }),
      Product.countDocuments({ stockQuantity: 0 }),
      Product.countDocuments({ isFeatured: true }),
    ]);

  const productsByCategory = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: "$category" },
    {
      $project: {
        _id: 0,
        categoryId: "$_id",
        categoryName: "$category.name",
        count: 1,
      },
    },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    status: "success",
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
    return next(new AppError("الرجاء تحديد المنتجات", 400));
  }

  // collectionId can be null to remove products from collection
  const result = await Product.updateMany(
    { _id: { $in: productIds } },
    { $set: { collection: collectionId || null } }
  );

  res.status(200).json({
    status: "success",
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
    return next(new AppError("الرجاء تحديد المنتجات", 400));
  }

  if (!categoryId) {
    return next(new AppError("الرجاء تحديد التصنيف", 400));
  }

  const result = await Product.updateMany(
    { _id: { $in: productIds } },
    { $set: { category: categoryId } }
  );

  res.status(200).json({
    status: "success",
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
      .populate("category", "name slug")
      .select(
        "title images variants availableSizes availableColors stockQuantity lowStockThreshold isActive updatedAt"
      ),
    req.query
  )
    .filter()
    .search(["title"])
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
              totalStock: { $sum: "$stockQuantity" },
              totalVariants: { $sum: { $size: "$variants" } },
              outOfStock: {
                $sum: { $cond: [{ $eq: ["$stockQuantity", 0] }, 1, 0] },
              },
              lowStock: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $gt: ["$stockQuantity", 0] },
                        { $lte: ["$stockQuantity", "$lowStockThreshold"] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        // Get unique colors count
        uniqueColors: [
          { $unwind: "$availableColors" },
          { $group: { _id: "$availableColors" } },
          { $count: "count" },
        ],
        // Get unique sizes count
        uniqueSizes: [
          { $unwind: "$availableSizes" },
          { $group: { _id: "$availableSizes" } },
          { $count: "count" },
        ],
      },
    },
  ]);

  const inventoryStats = {
    ...(stats.totals[0] || {
      totalProducts: 0,
      totalStock: 0,
      totalVariants: 0,
      outOfStock: 0,
      lowStock: 0,
    }),
    uniqueColors: stats.uniqueColors[0]?.count || 0,
    uniqueSizes: stats.uniqueSizes[0]?.count || 0,
  };

  res.status(200).json({
    status: "success",
    results: products.length,
    pagination: features.getPaginationInfo(totalProducts),
    stats: inventoryStats,
    data: {
      products,
    },
  });
});

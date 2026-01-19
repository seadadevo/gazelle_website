const config = require("../config");

/**
 * API Features class for query building
 * Handles filtering, sorting, field limiting, and pagination
 */
class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
    this.pagination = {};
    this.variantFilters = {};
  }

  /**
   * Filter query based on query string parameters
   * Supports operators: gte, gt, lte, lt, ne, in
   */
  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = [
      "page",
      "sort",
      "limit",
      "fields",
      "search",
      "color",
      "size",
      "colors",
      "sizes",
      "inStock",
      "minPrice",
      "maxPrice",
    ];
    excludedFields.forEach((el) => delete queryObj[el]);

    // Handle array filters (e.g., category=id1,id2)
    Object.keys(queryObj).forEach((key) => {
      if (typeof queryObj[key] === "string" && queryObj[key].includes(",")) {
        queryObj[key] = { $in: queryObj[key].split(",") };
      }
    });

    // Advanced filtering with operators
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(
      /\b(gte|gt|lte|lt|ne|in)\b/g,
      (match) => `$${match}`
    );

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  /**
   * Filter by variant attributes (color, size)
   * Uses denormalized arrays for fast queries, with optional stock check
   */
  filterByVariants() {
    const { color, size, colors, sizes, inStock } = this.queryString;

    // Store variant filters for later use in response
    this.variantFilters = { color, size, colors, sizes, inStock };

    // Single color filter
    if (color) {
      this.query = this.query.find({
        availableColors: { $regex: new RegExp(`^${color}$`, "i") },
      });
    }

    // Multiple colors filter (colors=Red,Blue)
    if (colors) {
      const colorArray = colors
        .split(",")
        .map((c) => new RegExp(`^${c.trim()}$`, "i"));
      this.query = this.query.find({
        availableColors: { $in: colorArray },
      });
    }

    // Single size filter
    if (size) {
      this.query = this.query.find({
        availableSizes: size.toUpperCase(),
      });
    }

    // Multiple sizes filter (sizes=S,M,L)
    if (sizes) {
      const sizeArray = sizes.split(",").map((s) => s.trim().toUpperCase());
      this.query = this.query.find({
        availableSizes: { $in: sizeArray },
      });
    }

    // Only show products with stock
    if (inStock === "true") {
      this.query = this.query.find({
        stockQuantity: { $gt: 0 },
      });
    }

    return this;
  }

  /**
   * Filter by price range
   */
  filterByPrice() {
    const { minPrice, maxPrice } = this.queryString;

    if (minPrice || maxPrice) {
      const priceQuery = {};
      if (minPrice) priceQuery.$gte = parseFloat(minPrice);
      if (maxPrice) priceQuery.$lte = parseFloat(maxPrice);
      this.query = this.query.find({ price: priceQuery });
    }

    return this;
  }

  /**
   * Text search on indexed fields
   */
  search(fields = ["title", "description"]) {
    if (this.queryString.search) {
      const searchRegex = new RegExp(this.queryString.search, "i");
      const searchQuery = fields.map((field) => ({ [field]: searchRegex }));
      this.query = this.query.find({ $or: searchQuery });
    }
    return this;
  }

  /**
   * Sort results
   * Usage: ?sort=price,-createdAt (ascending price, descending createdAt)
   */
  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }

  /**
   * Limit returned fields
   * Usage: ?fields=title,price,category
   */
  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select("-__v");
    }
    return this;
  }

  /**
   * Pagination
   * Usage: ?page=2&limit=10
   */
  paginate() {
    const page = Math.max(1, parseInt(this.queryString.page) || 1);
    const limit = Math.min(
      config.pagination.maxLimit,
      Math.max(
        1,
        parseInt(this.queryString.limit) || config.pagination.defaultLimit
      )
    );
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    this.pagination = { page, limit, skip };

    return this;
  }

  /**
   * Get pagination metadata
   */
  getPaginationInfo(totalDocs) {
    const { page, limit } = this.pagination;
    const totalPages = Math.ceil(totalDocs / limit);

    return {
      currentPage: page,
      totalPages,
      totalResults: totalDocs,
      resultsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  /**
   * Get variant filters for response
   */
  getVariantFilters() {
    return this.variantFilters;
  }
}

module.exports = APIFeatures;

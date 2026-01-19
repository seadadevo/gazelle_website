const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Collection name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Collection name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    image: {
      type: String,
      default: null,
    },
    bannerImage: {
      type: String,
      default: null,
    },
    season: {
      type: String,
      enum: ['spring', 'summer', 'fall', 'winter', 'all-season'],
      default: 'all-season',
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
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

// Indexes
collectionSchema.index({ slug: 1 });
collectionSchema.index({ isActive: 1 });
collectionSchema.index({ isFeatured: 1 });
collectionSchema.index({ season: 1, year: 1 });
collectionSchema.index({ startDate: 1, endDate: 1 });

// Virtual for product count
collectionSchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'collection',
  count: true,
});

// Generate slug before saving
collectionSchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now().toString(36);
  }
});

const Collection = mongoose.model('Collection', collectionSchema);

module.exports = Collection;

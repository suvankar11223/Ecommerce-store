import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema;

const reviewSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  { timestamps: true }
);

const productSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    image: { type: String, required: true },
    images: [String], // Additional product images
    brand: { type: String, required: true },
    quantity: { type: Number, required: true },
    category: { type: ObjectId, ref: "Category", required: true },
    description: { type: String, required: true },
    reviews: [reviewSchema],
    rating: { type: Number, required: true, default: 0 },
    numReviews: { type: Number, required: true, default: 0 },
    price: { type: Number, required: true, default: 0 },
    originalPrice: { type: Number }, // For price drop tracking
    countInStock: { type: Number, required: true, default: 0 },
    
    // AR Features
    arEnabled: { type: Boolean, default: false },
    arModelUrl: String, // 3D model URL for AR
    arScale: { type: Number, default: 1 }, // Scale factor for AR
    arPlacement: { 
      type: String, 
      enum: ['floor', 'wall', 'table', 'face'],
      default: 'floor'
    },
    
    // Dimensions for AR and shipping
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      weight: Number,
      unit: { type: String, default: 'cm' }
    },
    
    // Smart Cart Features
    tags: [String], // For better categorization
    isFragile: { type: Boolean, default: false },
    requiresSpecialHandling: { type: Boolean, default: false },
    shippingClass: { type: String, default: 'standard' },
    
    // Bundling and recommendations
    frequentlyBoughtWith: [{ type: ObjectId, ref: "Product" }],
    complementaryProducts: [{ type: ObjectId, ref: "Product" }],
    
    // Social features
    socialMediaTags: [String],
    ugcEnabled: { type: Boolean, default: true },
    
    // Advanced pricing
    priceHistory: [{
      price: Number,
      date: { type: Date, default: Date.now },
      reason: String // 'sale', 'promotion', 'market_change'
    }],
    
    // Inventory alerts
    lowStockThreshold: { type: Number, default: 10 },
    
    // Product variations
    variations: [{
      type: String, // 'color', 'size', 'material'
      value: String,
      priceModifier: { type: Number, default: 0 },
      stockCount: Number,
      image: String
    }],
    
    // SEO and metadata
    seoTitle: String,
    seoDescription: String,
    keywords: [String]
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;

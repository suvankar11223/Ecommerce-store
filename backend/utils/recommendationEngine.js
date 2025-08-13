import { Matrix } from 'ml-matrix';
import Product from '../models/productModel.js';
import Order from '../models/orderModel.js';
import User from '../models/userModel.js';

class RecommendationEngine {
  constructor() {
    this.userItemMatrix = null;
    this.productSimilarity = null;
    this.userSimilarity = null;
    this.isInitialized = false;
  }

  // Initialize the recommendation engine with data
  async initialize() {
    try {
      console.log('Initializing recommendation engine...');
      
      // Get all orders with populated product data
      const orders = await Order.find({})
        .populate({
          path: 'orderItems.product',
          options: { strictPopulate: false }
        })
        .populate({
          path: 'user',
          options: { strictPopulate: false }
        });

      // Get all products and users
      const products = await Product.find({});
      const users = await User.find({});

      if (orders.length === 0 || products.length === 0 || users.length === 0) {
        console.log('Insufficient data for recommendations');
        return;
      }

      // Create user-item interaction matrix
      this.createUserItemMatrix(orders, users, products);
      
      // Calculate similarities
      this.calculateProductSimilarity();
      this.calculateUserSimilarity();
      
      this.isInitialized = true;
      console.log('Recommendation engine initialized successfully');
    } catch (error) {
      console.error('Error initializing recommendation engine:', error);
    }
  }

  // Create user-item matrix from order data
  createUserItemMatrix(orders, users, products) {
    const userMap = new Map();
    const productMap = new Map();
    
    // Create mappings
    users.forEach((user, index) => {
      userMap.set(user._id.toString(), index);
    });
    
    products.forEach((product, index) => {
      productMap.set(product._id.toString(), index);
    });

    // Initialize matrix with zeros
    const matrix = Array(users.length).fill(null).map(() => 
      Array(products.length).fill(0)
    );

    // Fill matrix with interaction data (purchase count and ratings)
    orders.forEach(order => {
      // Check if user exists and was populated
      if (!order.user || !order.user._id) {
        console.warn('Skipping order with null or invalid user reference:', order._id);
        return;
      }
      
      const userIndex = userMap.get(order.user._id.toString());
      if (userIndex !== undefined) {
        order.orderItems.forEach(item => {
          // Check if product exists and was populated
          if (!item.product || !item.product._id) {
            console.warn('Skipping order item with null or invalid product reference in order:', order._id);
            return;
          }
          
          const productIndex = productMap.get(item.product._id.toString());
          if (productIndex !== undefined) {
            // Use quantity as interaction strength
            matrix[userIndex][productIndex] += item.qty;
          }
        });
      }
    });

    // Also consider product ratings
    products.forEach(product => {
      if (product.reviews && product.reviews.length > 0) {
        product.reviews.forEach(review => {
          const userIndex = userMap.get(review.user.toString());
          const productIndex = productMap.get(product._id.toString());
          if (userIndex !== undefined && productIndex !== undefined) {
            // Add rating as interaction (normalized to 0-1)
            matrix[userIndex][productIndex] += review.rating / 5;
          }
        });
      }
    });

    this.userItemMatrix = new Matrix(matrix);
    this.userMap = userMap;
    this.productMap = productMap;
    this.users = users;
    this.products = products;
  }

  // Calculate product-to-product similarity using cosine similarity
  calculateProductSimilarity() {
    const numProducts = this.products.length;
    const similarity = Array(numProducts).fill(null).map(() => 
      Array(numProducts).fill(0)
    );

    for (let i = 0; i < numProducts; i++) {
      for (let j = i; j < numProducts; j++) {
        if (i === j) {
          similarity[i][j] = 1;
        } else {
          const vectorA = this.userItemMatrix.getColumn(i);
          const vectorB = this.userItemMatrix.getColumn(j);
          const sim = this.cosineSimilarity(vectorA, vectorB);
          similarity[i][j] = sim;
          similarity[j][i] = sim;
        }
      }
    }

    this.productSimilarity = new Matrix(similarity);
  }

  // Calculate user-to-user similarity
  calculateUserSimilarity() {
    const numUsers = this.users.length;
    const similarity = Array(numUsers).fill(null).map(() => 
      Array(numUsers).fill(0)
    );

    for (let i = 0; i < numUsers; i++) {
      for (let j = i; j < numUsers; j++) {
        if (i === j) {
          similarity[i][j] = 1;
        } else {
          const vectorA = this.userItemMatrix.getRow(i);
          const vectorB = this.userItemMatrix.getRow(j);
          const sim = this.cosineSimilarity(vectorA, vectorB);
          similarity[i][j] = sim;
          similarity[j][i] = sim;
        }
      }
    }

    this.userSimilarity = new Matrix(similarity);
  }

  // Calculate cosine similarity between two vectors
  cosineSimilarity(vectorA, vectorB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      normA += vectorA[i] * vectorA[i];
      normB += vectorB[i] * vectorB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  // Get product recommendations for a user
  async getRecommendationsForUser(userId, limit = 10) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.isInitialized) {
      return this.getFallbackRecommendations(limit);
    }

    const userIndex = this.userMap.get(userId.toString());
    if (userIndex === undefined) {
      return this.getFallbackRecommendations(limit);
    }

    // Get user's interaction vector
    const userVector = this.userItemMatrix.getRow(userIndex);
    
    // Calculate scores for all products
    const scores = [];
    
    for (let productIndex = 0; productIndex < this.products.length; productIndex++) {
      // Skip products user has already interacted with
      if (userVector[productIndex] > 0) continue;
      
      let score = 0;
      let totalSimilarity = 0;
      
      // Item-based collaborative filtering
      for (let otherProductIndex = 0; otherProductIndex < this.products.length; otherProductIndex++) {
        if (userVector[otherProductIndex] > 0) {
          const similarity = this.productSimilarity.get(productIndex, otherProductIndex);
          score += similarity * userVector[otherProductIndex];
          totalSimilarity += Math.abs(similarity);
        }
      }
      
      if (totalSimilarity > 0) {
        score = score / totalSimilarity;
      }

      // Add content-based factors
      const product = this.products[productIndex];
      const contentScore = this.calculateContentScore(userId, product);
      score = score * 0.7 + contentScore * 0.3;

      scores.push({
        productId: product._id,
        product: product,
        score: score
      });
    }

    // Sort by score and return top recommendations
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, limit);
  }

  // Calculate content-based score
  async calculateContentScore(userId, product) {
    try {
      // Get user's purchase history
      const userOrders = await Order.find({ user: userId })
        .populate('orderItems.product');

      if (userOrders.length === 0) return product.rating / 5 || 0.5;

      // Analyze user preferences
      const categoryPrefs = new Map();
      const brandPrefs = new Map();
      let totalInteractions = 0;

      userOrders.forEach(order => {
        order.orderItems.forEach(item => {
          if (item.product) {
            // Category preference
            const category = item.product.category?.toString();
            if (category) {
              categoryPrefs.set(category, (categoryPrefs.get(category) || 0) + item.qty);
            }
            
            // Brand preference
            const brand = item.product.brand;
            if (brand) {
              brandPrefs.set(brand, (brandPrefs.get(brand) || 0) + item.qty);
            }
            
            totalInteractions += item.qty;
          }
        });
      });

      // Calculate score based on user preferences
      let score = 0;
      
      // Category match
      const categoryScore = categoryPrefs.get(product.category?.toString()) || 0;
      score += (categoryScore / totalInteractions) * 0.4;
      
      // Brand match
      const brandScore = brandPrefs.get(product.brand) || 0;
      score += (brandScore / totalInteractions) * 0.3;
      
      // Product rating
      score += (product.rating / 5) * 0.2;
      
      // Popularity (number of reviews)
      score += Math.min(product.numReviews / 100, 1) * 0.1;

      return Math.min(score, 1);
    } catch (error) {
      console.error('Error calculating content score:', error);
      return 0.5;
    }
  }

  // Get similar products based on product ID
  async getSimilarProducts(productId, limit = 5) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.isInitialized) {
      return this.getFallbackSimilarProducts(productId, limit);
    }

    const productIndex = this.productMap.get(productId.toString());
    if (productIndex === undefined) {
      return this.getFallbackSimilarProducts(productId, limit);
    }

    const similarities = [];
    for (let i = 0; i < this.products.length; i++) {
      if (i !== productIndex) {
        const similarity = this.productSimilarity.get(productIndex, i);
        similarities.push({
          productId: this.products[i]._id,
          product: this.products[i],
          similarity: similarity
        });
      }
    }

    similarities.sort((a, b) => b.similarity - a.similarity);
    return similarities.slice(0, limit);
  }

  // Fallback recommendations for new users or insufficient data
  async getFallbackRecommendations(limit = 10) {
    try {
      // Return popular products (high rating and many reviews)
      const products = await Product.find({})
        .sort({ rating: -1, numReviews: -1 })
        .limit(limit)
        .populate('category');

      return products.map(product => ({
        productId: product._id,
        product: product,
        score: (product.rating / 5) * 0.7 + Math.min(product.numReviews / 100, 1) * 0.3
      }));
    } catch (error) {
      console.error('Error getting fallback recommendations:', error);
      return [];
    }
  }

  // Fallback similar products
  async getFallbackSimilarProducts(productId, limit = 5) {
    try {
      const product = await Product.findById(productId);
      if (!product) return [];

      // Find products in the same category
      const similarProducts = await Product.find({
        _id: { $ne: productId },
        category: product.category
      })
      .sort({ rating: -1 })
      .limit(limit)
      .populate('category');

      return similarProducts.map(similarProduct => ({
        productId: similarProduct._id,
        product: similarProduct,
        similarity: 0.5 // Default similarity for fallback
      }));
    } catch (error) {
      console.error('Error getting fallback similar products:', error);
      return [];
    }
  }

  // Update recommendations when new data is available
  async updateRecommendations() {
    console.log('Updating recommendations...');
    await this.initialize();
  }
}

// Create singleton instance
const recommendationEngine = new RecommendationEngine();

export default recommendationEngine;

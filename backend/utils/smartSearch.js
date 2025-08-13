import Fuse from 'fuse.js';
import natural from 'natural';
import Product from '../models/productModel.js';

class SmartSearchEngine {
  constructor() {
    this.fuseIndex = null;
    this.products = [];
    this.stemmer = natural.PorterStemmer;
    this.tokenizer = new natural.WordTokenizer();
    this.isInitialized = false;
    this.searchHistory = new Map();
    this.popularTerms = new Map();
  }

  // Initialize the search engine
  async initialize() {
    try {
      console.log('Initializing smart search engine...');
      
      // Get all products with populated category
      const products = await Product.find({}).populate('category');
      this.products = products;

      // Configure Fuse.js for fuzzy search
      const fuseOptions = {
        keys: [
          { name: 'name', weight: 0.4 },
          { name: 'description', weight: 0.2 },
          { name: 'brand', weight: 0.2 },
          { name: 'category.name', weight: 0.1 },
          { name: 'keywords', weight: 0.1 }
        ],
        threshold: 0.4, // Lower = more exact matches
        distance: 100,
        includeScore: true,
        includeMatches: true,
        minMatchCharLength: 2,
        shouldSort: true,
        findAllMatches: true,
        ignoreLocation: true
      };

      // Add searchable keywords to products
      const searchableProducts = products.map(product => ({
        ...product.toObject(),
        keywords: this.generateKeywords(product)
      }));

      this.fuseIndex = new Fuse(searchableProducts, fuseOptions);
      this.isInitialized = true;
      
      console.log('Smart search engine initialized successfully');
    } catch (error) {
      console.error('Error initializing search engine:', error);
    }
  }

  // Generate searchable keywords for a product
  generateKeywords(product) {
    const keywords = new Set();
    
    // Add product name words
    const nameTokens = this.tokenizer.tokenize(product.name.toLowerCase());
    nameTokens.forEach(token => {
      keywords.add(token);
      keywords.add(this.stemmer.stem(token));
    });

    // Add description words
    if (product.description) {
      const descTokens = this.tokenizer.tokenize(product.description.toLowerCase());
      descTokens.forEach(token => {
        if (token.length > 2) { // Ignore very short words
          keywords.add(token);
          keywords.add(this.stemmer.stem(token));
        }
      });
    }

    // Add brand
    if (product.brand) {
      keywords.add(product.brand.toLowerCase());
    }

    // Add category
    if (product.category && product.category.name) {
      keywords.add(product.category.name.toLowerCase());
    }

    // Add price-based keywords
    if (product.price < 50) keywords.add('cheap');
    else if (product.price > 500) keywords.add('expensive');
    else keywords.add('affordable');

    // Add rating-based keywords
    if (product.rating >= 4.5) keywords.add('excellent');
    else if (product.rating >= 4) keywords.add('good');
    else if (product.rating >= 3) keywords.add('average');

    return Array.from(keywords);
  }

  // Smart search with multiple strategies
  async search(query, options = {}) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.isInitialized || !query || query.trim().length === 0) {
      return this.getFallbackResults(options);
    }

    const {
      limit = 20,
      minPrice,
      maxPrice,
      category,
      brand,
      rating,
      sortBy = 'relevance',
      userId = null
    } = options;

    // Track search query
    this.trackSearch(query, userId);

    // Process the query
    const processedQuery = this.preprocessQuery(query);
    
    // Get search results using different strategies
    const results = await this.performSearch(processedQuery, {
      limit: limit * 2, // Get more results for filtering
      minPrice,
      maxPrice,
      category,
      brand,
      rating
    });

    // Apply filters and sorting
    let filteredResults = this.applyFilters(results, options);
    filteredResults = this.sortResults(filteredResults, sortBy);

    // Limit results
    filteredResults = filteredResults.slice(0, limit);

    // Generate search suggestions
    const suggestions = await this.generateSuggestions(query, results);

    return {
      results: filteredResults,
      suggestions,
      totalCount: filteredResults.length,
      query: query,
      processedQuery: processedQuery,
      searchTime: Date.now()
    };
  }

  // Preprocess search query
  preprocessQuery(query) {
    // Convert to lowercase
    let processed = query.toLowerCase().trim();
    
    // Handle common typos
    const typoCorrections = {
      'iphone': 'iphone',
      'laptop': 'laptop',
      'headphone': 'headphones',
      'tshirt': 't-shirt',
      'jeans': 'jeans'
    };

    Object.keys(typoCorrections).forEach(typo => {
      const regex = new RegExp(`\\b${typo}\\b`, 'gi');
      processed = processed.replace(regex, typoCorrections[typo]);
    });

    // Handle synonyms
    const synonyms = {
      'phone': 'smartphone mobile cellphone',
      'laptop': 'computer notebook pc',
      'shirt': 't-shirt tshirt top',
      'shoes': 'footwear sneakers boots',
      'bag': 'backpack handbag purse',
      'cheap': 'affordable budget low-cost',
      'expensive': 'premium costly high-end'
    };

    Object.keys(synonyms).forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      if (regex.test(processed)) {
        processed += ' ' + synonyms[word];
      }
    });

    return processed;
  }

  // Perform the actual search
  async performSearch(query, options) {
    // Fuzzy search with Fuse.js
    const fuseResults = this.fuseIndex.search(query);
    
    // Convert Fuse results to standard format
    const searchResults = fuseResults.map(result => ({
      product: result.item,
      score: 1 - result.score, // Convert Fuse score (lower is better) to relevance score (higher is better)
      matches: result.matches,
      searchStrategy: 'fuzzy'
    }));

    // Add exact matches with higher scores
    const exactMatches = this.products.filter(product => 
      product.name.toLowerCase().includes(query.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(query.toLowerCase()))
    ).map(product => ({
      product: product.toObject(),
      score: 1.2, // Higher score for exact matches
      matches: [],
      searchStrategy: 'exact'
    }));

    // Combine and deduplicate results
    const combinedResults = [...exactMatches, ...searchResults];
    const uniqueResults = new Map();
    
    combinedResults.forEach(result => {
      const productId = result.product._id.toString();
      if (!uniqueResults.has(productId) || uniqueResults.get(productId).score < result.score) {
        uniqueResults.set(productId, result);
      }
    });

    return Array.from(uniqueResults.values());
  }

  // Apply filters to search results
  applyFilters(results, options) {
    const { minPrice, maxPrice, category, brand, rating } = options;

    return results.filter(result => {
      const product = result.product;

      // Price filter
      if (minPrice !== undefined && product.price < minPrice) return false;
      if (maxPrice !== undefined && product.price > maxPrice) return false;

      // Category filter
      if (category && product.category && product.category._id.toString() !== category) return false;

      // Brand filter
      if (brand && product.brand !== brand) return false;

      // Rating filter
      if (rating !== undefined && product.rating < rating) return false;

      return true;
    });
  }

  // Sort search results
  sortResults(results, sortBy) {
    switch (sortBy) {
      case 'price_low':
        return results.sort((a, b) => a.product.price - b.product.price);
      case 'price_high':
        return results.sort((a, b) => b.product.price - a.product.price);
      case 'rating':
        return results.sort((a, b) => (b.product.rating || 0) - (a.product.rating || 0));
      case 'newest':
        return results.sort((a, b) => new Date(b.product.createdAt) - new Date(a.product.createdAt));
      case 'popular':
        return results.sort((a, b) => (b.product.numReviews || 0) - (a.product.numReviews || 0));
      case 'relevance':
      default:
        return results.sort((a, b) => b.score - a.score);
    }
  }

  // Generate search suggestions
  async generateSuggestions(query, results) {
    const suggestions = [];

    // Suggest popular search terms
    const popularSuggestions = this.getPopularSuggestions(query);
    suggestions.push(...popularSuggestions);

    // Suggest based on search results
    if (results.length > 0) {
      const categories = [...new Set(results.map(r => r.product.category?.name).filter(Boolean))];
      const brands = [...new Set(results.map(r => r.product.brand).filter(Boolean))];

      // Suggest category refinements
      categories.slice(0, 3).forEach(category => {
        suggestions.push({
          type: 'category',
          text: `${query} in ${category}`,
          category: category
        });
      });

      // Suggest brand refinements
      brands.slice(0, 3).forEach(brand => {
        suggestions.push({
          type: 'brand',
          text: `${query} by ${brand}`,
          brand: brand
        });
      });
    }

    // Suggest corrections for low result counts
    if (results.length < 3) {
      const corrections = this.generateSpellCorrections(query);
      suggestions.push(...corrections);
    }

    return suggestions.slice(0, 8); // Limit suggestions
  }

  // Get popular search suggestions
  getPopularSuggestions(query) {
    const suggestions = [];
    const queryLower = query.toLowerCase();

    // Get popular terms that start with the query
    for (const [term, count] of this.popularTerms.entries()) {
      if (term.startsWith(queryLower) && term !== queryLower) {
        suggestions.push({
          type: 'popular',
          text: term,
          count: count
        });
      }
    }

    return suggestions.sort((a, b) => b.count - a.count).slice(0, 5);
  }

  // Generate spell corrections
  generateSpellCorrections(query) {
    const corrections = [];
    const words = this.tokenizer.tokenize(query.toLowerCase());

    words.forEach(word => {
      if (word.length > 3) {
        // Simple spell correction based on product names
        const similar = this.findSimilarWords(word);
        similar.forEach(correction => {
          if (correction !== word) {
            const correctedQuery = query.replace(new RegExp(word, 'gi'), correction);
            corrections.push({
              type: 'correction',
              text: correctedQuery,
              original: query
            });
          }
        });
      }
    });

    return corrections.slice(0, 3);
  }

  // Find similar words in product data
  findSimilarWords(word) {
    const similar = [];
    const allWords = new Set();

    // Collect words from product data
    this.products.forEach(product => {
      const tokens = this.tokenizer.tokenize((product.name + ' ' + product.brand).toLowerCase());
      tokens.forEach(token => {
        if (token.length > 2) {
          allWords.add(token);
        }
      });
    });

    // Find similar words using Levenshtein distance
    for (const candidate of allWords) {
      const distance = natural.LevenshteinDistance(word, candidate);
      if (distance <= 2 && distance > 0) {
        similar.push(candidate);
      }
    }

    return similar.slice(0, 3);
  }

  // Track search queries for analytics
  trackSearch(query, userId = null) {
    const queryLower = query.toLowerCase().trim();
    
    // Update popular terms
    const currentCount = this.popularTerms.get(queryLower) || 0;
    this.popularTerms.set(queryLower, currentCount + 1);

    // Track user search history
    if (userId) {
      if (!this.searchHistory.has(userId)) {
        this.searchHistory.set(userId, []);
      }
      
      const userHistory = this.searchHistory.get(userId);
      userHistory.unshift({
        query: queryLower,
        timestamp: new Date()
      });
      
      // Keep only last 50 searches per user
      if (userHistory.length > 50) {
        userHistory.splice(50);
      }
    }
  }

  // Get user search history
  getUserSearchHistory(userId) {
    return this.searchHistory.get(userId) || [];
  }

  // Get popular search terms
  getPopularSearchTerms(limit = 10) {
    return Array.from(this.popularTerms.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([term, count]) => ({ term, count }));
  }

  // Fallback results for when search fails
  async getFallbackResults(options = {}) {
    try {
      const products = await Product.find({})
        .populate('category')
        .sort({ rating: -1, numReviews: -1 })
        .limit(options.limit || 20);

      return {
        results: products.map(product => ({
          product: product.toObject(),
          score: (product.rating / 5) * 0.7 + Math.min(product.numReviews / 100, 1) * 0.3,
          matches: [],
          searchStrategy: 'fallback'
        })),
        suggestions: [],
        totalCount: products.length,
        query: '',
        processedQuery: '',
        searchTime: Date.now()
      };
    } catch (error) {
      console.error('Error getting fallback results:', error);
      return {
        results: [],
        suggestions: [],
        totalCount: 0,
        query: '',
        processedQuery: '',
        searchTime: Date.now()
      };
    }
  }

  // Update search index when products change
  async updateIndex() {
    console.log('Updating search index...');
    await this.initialize();
  }
}

// Create singleton instance
const smartSearchEngine = new SmartSearchEngine();

export default smartSearchEngine;

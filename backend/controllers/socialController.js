import asyncHandler from '../middlewares/asyncHandler.js';
import { 
  EnhancedReview, 
  UGCGallery, 
  SharedWishlist, 
  SocialProof, 
  UserFollow, 
  SocialActivity 
} from '../models/socialModel.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';
import { v4 as uuidv4 } from 'uuid';

// @desc    Create enhanced review with media
// @route   POST /api/social/reviews
// @access  Private
const createEnhancedReview = asyncHandler(async (req, res) => {
  const {
    productId,
    rating,
    title,
    comment,
    pros,
    cons,
    images,
    videos,
    tags,
    mood,
    recommendToFriends,
    wouldBuyAgain
  } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if user already reviewed this product
  const existingReview = await EnhancedReview.findOne({
    user: req.user._id,
    product: productId
  });

  if (existingReview) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  const review = new EnhancedReview({
    user: req.user._id,
    product: productId,
    rating,
    title,
    comment,
    pros: pros || [],
    cons: cons || [],
    images: images || [],
    videos: videos || [],
    tags: tags || [],
    mood,
    recommendToFriends: recommendToFriends !== undefined ? recommendToFriends : true,
    wouldBuyAgain: wouldBuyAgain !== undefined ? wouldBuyAgain : true
  });

  await review.save();

  // Update product rating
  const reviews = await EnhancedReview.find({ product: productId });
  const numReviews = reviews.length;
  const totalRating = reviews.reduce((acc, item) => item.rating + acc, 0);
  
  product.rating = totalRating / numReviews;
  product.numReviews = numReviews;
  await product.save();

  // Create social activity
  const activity = new SocialActivity({
    user: req.user._id,
    type: 'review',
    data: { product: productId, review: review._id },
    visibility: 'public'
  });
  await activity.save();

  const populatedReview = await EnhancedReview.findById(review._id)
    .populate('user', 'username avatar')
    .populate('product', 'name image');

  res.status(201).json({
    success: true,
    data: populatedReview
  });
});

// @desc    Get enhanced reviews for product
// @route   GET /api/social/reviews/:productId
// @access  Public
const getEnhancedReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const sortBy = req.query.sortBy || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
  const filter = req.query.filter; // 'verified', 'featured', 'helpful'

  let query = { product: productId };

  if (filter === 'verified') {
    query.verifiedPurchase = true;
  } else if (filter === 'featured') {
    query.featured = true;
  }

  let sortOptions = {};
  if (filter === 'helpful') {
    sortOptions.helpfulCount = -1;
  } else {
    sortOptions[sortBy] = sortOrder;
  }

  const reviews = await EnhancedReview.find(query)
    .populate('user', 'username avatar')
    .sort(sortOptions)
    .limit(limit)
    .skip((page - 1) * limit);

  const total = await EnhancedReview.countDocuments(query);

  res.json({
    success: true,
    data: {
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// @desc    Vote on review helpfulness
// @route   POST /api/social/reviews/:reviewId/vote
// @access  Private
const voteOnReview = asyncHandler(async (req, res) => {
  const { reviewId } = req.params;
  const { helpful } = req.body; // true for helpful, false for not helpful

  const review = await EnhancedReview.findById(reviewId);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Check if user already voted
  const existingVoteIndex = review.helpfulVotes.findIndex(
    vote => vote.user.toString() === req.user._id.toString()
  );

  if (existingVoteIndex > -1) {
    // Update existing vote
    const oldVote = review.helpfulVotes[existingVoteIndex].helpful;
    review.helpfulVotes[existingVoteIndex].helpful = helpful;
    
    // Update counters
    if (oldVote && !helpful) {
      review.helpfulCount--;
      review.unhelpfulCount++;
    } else if (!oldVote && helpful) {
      review.helpfulCount++;
      review.unhelpfulCount--;
    }
  } else {
    // Add new vote
    review.helpfulVotes.push({
      user: req.user._id,
      helpful: helpful
    });

    if (helpful) {
      review.helpfulCount++;
    } else {
      review.unhelpfulCount++;
    }
  }

  await review.save();

  res.json({
    success: true,
    data: {
      helpfulCount: review.helpfulCount,
      unhelpfulCount: review.unhelpfulCount
    }
  });
});

// @desc    Create UGC post
// @route   POST /api/social/ugc
// @access  Private
const createUGCPost = asyncHandler(async (req, res) => {
  const { productId, type, mediaUrl, thumbnail, caption, tags } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const ugcPost = new UGCGallery({
    user: req.user._id,
    product: productId,
    type,
    mediaUrl,
    thumbnail,
    caption,
    tags: tags || [],
    isPublic: true,
    isApproved: false // Will be approved by admin
  });

  await ugcPost.save();

  // Create social activity
  const activity = new SocialActivity({
    user: req.user._id,
    type: 'ugc_post',
    data: { product: productId, ugcPost: ugcPost._id },
    visibility: 'public'
  });
  await activity.save();

  const populatedPost = await UGCGallery.findById(ugcPost._id)
    .populate('user', 'username avatar')
    .populate('product', 'name image');

  res.status(201).json({
    success: true,
    data: populatedPost
  });
});

// @desc    Get UGC gallery for product
// @route   GET /api/social/ugc/:productId
// @access  Public
const getUGCGallery = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const type = req.query.type; // 'image', 'video', 'story', 'tutorial'

  let query = { 
    product: productId, 
    isPublic: true, 
    isApproved: true 
  };

  if (type) {
    query.type = type;
  }

  const posts = await UGCGallery.find(query)
    .populate('user', 'username avatar')
    .sort({ featured: -1, likes: -1, createdAt: -1 })
    .limit(limit)
    .skip((page - 1) * limit);

  const total = await UGCGallery.countDocuments(query);

  res.json({
    success: true,
    data: {
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// @desc    Like UGC post
// @route   POST /api/social/ugc/:postId/like
// @access  Private
const likeUGCPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await UGCGallery.findById(postId);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const existingLikeIndex = post.likes.findIndex(
    like => like.user.toString() === req.user._id.toString()
  );

  if (existingLikeIndex > -1) {
    // Unlike
    post.likes.splice(existingLikeIndex, 1);
  } else {
    // Like
    post.likes.push({ user: req.user._id });
  }

  await post.save();

  res.json({
    success: true,
    data: {
      likes: post.likes.length,
      liked: existingLikeIndex === -1
    }
  });
});

// @desc    Create shared wishlist
// @route   POST /api/social/wishlists
// @access  Private
const createSharedWishlist = asyncHandler(async (req, res) => {
  const { name, description, products, isPublic, category, eventDate, budget } = req.body;

  const shareCode = uuidv4().slice(0, 8);

  const wishlist = new SharedWishlist({
    owner: req.user._id,
    name,
    description,
    products: products || [],
    isPublic: isPublic || false,
    shareCode,
    category,
    eventDate,
    budget
  });

  await wishlist.save();

  const populatedWishlist = await SharedWishlist.findById(wishlist._id)
    .populate('owner', 'username avatar')
    .populate('products.product', 'name image price');

  res.status(201).json({
    success: true,
    data: populatedWishlist
  });
});

// @desc    Get shared wishlist by share code
// @route   GET /api/social/wishlists/share/:shareCode
// @access  Public
const getSharedWishlist = asyncHandler(async (req, res) => {
  const { shareCode } = req.params;

  const wishlist = await SharedWishlist.findOne({ shareCode })
    .populate('owner', 'username avatar')
    .populate('products.product', 'name image price rating');

  if (!wishlist) {
    res.status(404);
    throw new Error('Wishlist not found');
  }

  // Increment view count
  wishlist.views++;
  await wishlist.save();

  res.json({
    success: true,
    data: wishlist
  });
});

// @desc    Follow user
// @route   POST /api/social/follow/:userId
// @access  Private
const followUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (userId === req.user._id.toString()) {
    res.status(400);
    throw new Error('Cannot follow yourself');
  }

  const targetUser = await User.findById(userId);
  if (!targetUser) {
    res.status(404);
    throw new Error('User not found');
  }

  const existingFollow = await UserFollow.findOne({
    follower: req.user._id,
    following: userId
  });

  if (existingFollow) {
    res.status(400);
    throw new Error('Already following this user');
  }

  const follow = new UserFollow({
    follower: req.user._id,
    following: userId
  });

  await follow.save();

  // Update user counts
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { 'socialProfile.followingCount': 1 }
  });

  await User.findByIdAndUpdate(userId, {
    $inc: { 'socialProfile.followersCount': 1 }
  });

  // Create social activity
  const activity = new SocialActivity({
    user: req.user._id,
    type: 'follow',
    data: { targetUser: userId },
    visibility: 'public'
  });
  await activity.save();

  res.json({
    success: true,
    message: 'Successfully followed user'
  });
});

// @desc    Get social proof notifications
// @route   GET /api/social/proof/:productId
// @access  Public
const getSocialProof = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const proofData = await SocialProof.find({
    product: productId,
    isActive: true,
    $or: [
      { displayUntil: { $gte: new Date() } },
      { displayUntil: { $exists: false } }
    ]
  }).sort({ priority: -1, createdAt: -1 });

  res.json({
    success: true,
    data: proofData
  });
});

// @desc    Get user's social activity feed
// @route   GET /api/social/feed
// @access  Private
const getSocialFeed = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  // Get users that current user follows
  const following = await UserFollow.find({ 
    follower: req.user._id, 
    status: 'accepted' 
  }).select('following');

  const followingIds = following.map(f => f.following);
  followingIds.push(req.user._id); // Include own activities

  const activities = await SocialActivity.find({
    user: { $in: followingIds },
    visibility: { $in: ['public', 'friends'] },
    isVisible: true
  })
  .populate('user', 'username avatar')
  .populate('data.product', 'name image price')
  .populate('data.targetUser', 'username avatar')
  .sort({ createdAt: -1 })
  .limit(limit)
  .skip((page - 1) * limit);

  const total = await SocialActivity.countDocuments({
    user: { $in: followingIds },
    visibility: { $in: ['public', 'friends'] },
    isVisible: true
  });

  res.json({
    success: true,
    data: {
      activities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

export {
  createEnhancedReview,
  getEnhancedReviews,
  voteOnReview,
  createUGCPost,
  getUGCGallery,
  likeUGCPost,
  createSharedWishlist,
  getSharedWishlist,
  followUser,
  getSocialProof,
  getSocialFeed
};

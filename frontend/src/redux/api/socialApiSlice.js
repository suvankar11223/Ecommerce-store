import { apiSlice } from "./apiSlice";
import { SOCIAL_URL } from "../constants";

export const socialApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Enhanced Reviews
    createEnhancedReview: builder.mutation({
      query: (data) => ({
        url: `${SOCIAL_URL}/reviews`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['EnhancedReviews', 'Products']
    }),
    
    getEnhancedReviews: builder.query({
      query: ({ productId, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', filter } = {}) => 
        `${SOCIAL_URL}/reviews/${productId}?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}${filter ? `&filter=${filter}` : ''}`,
      providesTags: ['EnhancedReviews']
    }),
    
    voteOnReview: builder.mutation({
      query: ({ reviewId, helpful }) => ({
        url: `${SOCIAL_URL}/reviews/${reviewId}/vote`,
        method: 'POST',
        body: { helpful }
      }),
      invalidatesTags: ['EnhancedReviews']
    }),
    
    // User Generated Content
    createUGCPost: builder.mutation({
      query: (data) => ({
        url: `${SOCIAL_URL}/ugc`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['UGCGallery']
    }),
    
    getUGCGallery: builder.query({
      query: ({ productId, page = 1, limit = 12, type } = {}) => 
        `${SOCIAL_URL}/ugc/${productId}?page=${page}&limit=${limit}${type ? `&type=${type}` : ''}`,
      providesTags: ['UGCGallery']
    }),
    
    likeUGCPost: builder.mutation({
      query: (postId) => ({
        url: `${SOCIAL_URL}/ugc/${postId}/like`,
        method: 'POST'
      }),
      invalidatesTags: ['UGCGallery']
    }),
    
    // Shared Wishlists
    createSharedWishlist: builder.mutation({
      query: (data) => ({
        url: `${SOCIAL_URL}/wishlists`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['SharedWishlists']
    }),
    
    getSharedWishlist: builder.query({
      query: (shareCode) => `${SOCIAL_URL}/wishlists/share/${shareCode}`,
      providesTags: ['SharedWishlist']
    }),
    
    // Social Features
    followUser: builder.mutation({
      query: (userId) => ({
        url: `${SOCIAL_URL}/follow/${userId}`,
        method: 'POST'
      }),
      invalidatesTags: ['SocialFeed', 'UserProfile']
    }),
    
    getSocialFeed: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => 
        `${SOCIAL_URL}/feed?page=${page}&limit=${limit}`,
      providesTags: ['SocialFeed']
    }),
    
    getSocialProof: builder.query({
      query: (productId) => `${SOCIAL_URL}/proof/${productId}`,
      providesTags: ['SocialProof']
    })
  })
});

export const {
  useCreateEnhancedReviewMutation,
  useGetEnhancedReviewsQuery,
  useVoteOnReviewMutation,
  useCreateUGCPostMutation,
  useGetUGCGalleryQuery,
  useLikeUGCPostMutation,
  useCreateSharedWishlistMutation,
  useGetSharedWishlistQuery,
  useFollowUserMutation,
  useGetSocialFeedQuery,
  useGetSocialProofQuery
} = socialApiSlice;

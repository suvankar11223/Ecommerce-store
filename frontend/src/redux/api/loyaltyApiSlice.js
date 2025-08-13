import { apiSlice } from "./apiSlice";
import { LOYALTY_URL } from "../constants";

export const loyaltyApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLoyaltyPoints: builder.query({
      query: () => `${LOYALTY_URL}/points`,
      providesTags: ['LoyaltyPoints']
    }),
    
    getLoyaltyTransactions: builder.query({
      query: ({ page = 1, limit = 10 } = {}) => 
        `${LOYALTY_URL}/transactions?page=${page}&limit=${limit}`,
      providesTags: ['LoyaltyTransactions']
    }),
    
    getAvailableRewards: builder.query({
      query: () => `${LOYALTY_URL}/rewards`,
      providesTags: ['LoyaltyRewards']
    }),
    
    redeemPoints: builder.mutation({
      query: (data) => ({
        url: `${LOYALTY_URL}/redeem`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['LoyaltyPoints', 'LoyaltyTransactions', 'LoyaltyRewards']
    }),
    
    awardPoints: builder.mutation({
      query: (data) => ({
        url: `${LOYALTY_URL}/award`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['LoyaltyPoints', 'LoyaltyTransactions']
    })
  })
});

export const {
  useGetLoyaltyPointsQuery,
  useGetLoyaltyTransactionsQuery,
  useGetAvailableRewardsQuery,
  useRedeemPointsMutation,
  useAwardPointsMutation
} = loyaltyApiSlice;

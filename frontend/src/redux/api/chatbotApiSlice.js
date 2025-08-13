import { apiSlice } from "./apiSlice";
import { CHATBOT_URL } from "../constants";

export const chatbotApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getChatSession: builder.mutation({
      query: (data) => ({
        url: `${CHATBOT_URL}/session`,
        method: 'POST',
        body: data
      })
    }),
    
    sendMessage: builder.mutation({
      query: (data) => ({
        url: `${CHATBOT_URL}/message`,
        method: 'POST',
        body: data
      })
    }),
    
    getChatHistory: builder.query({
      query: (sessionId) => `${CHATBOT_URL}/history/${sessionId}`,
      providesTags: ['ChatHistory']
    }),
    
    rateSession: builder.mutation({
      query: (data) => ({
        url: `${CHATBOT_URL}/rate`,
        method: 'POST',
        body: data
      })
    }),
    
    getFAQSuggestions: builder.query({
      query: ({ query } = {}) => 
        `${CHATBOT_URL}/faq${query ? `?query=${encodeURIComponent(query)}` : ''}`,
      providesTags: ['FAQ']
    }),
    
    escalateToHuman: builder.mutation({
      query: (data) => ({
        url: `${CHATBOT_URL}/escalate`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['ChatHistory']
    })
  })
});

export const {
  useGetChatSessionMutation,
  useSendMessageMutation,
  useGetChatHistoryQuery,
  useRateSessionMutation,
  useGetFAQSuggestionsQuery,
  useEscalateToHumanMutation
} = chatbotApiSlice;

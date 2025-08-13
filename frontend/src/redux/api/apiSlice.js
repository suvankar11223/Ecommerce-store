import { fetchBaseQuery, createApi } from "@reduxjs/toolkit/query/react";
import { BASE_URL } from "../constants";
import { logout } from "../features/auth/authSlice";

const baseQuery = fetchBaseQuery({ 
  baseUrl: BASE_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    headers.set('Content-Type', 'application/json');
    
    // Get the user token from the auth state
    const token = getState()?.auth?.userInfo?.token;
    
    // If we have a token, add it to the authorization header
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  },
});

// Enhanced base query with error handling
const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  
  // If we get a 401 error, the token might have expired
  if (result?.error?.status === 401) {
    console.log('401 Unauthorized - Token may have expired');
    
    // Check if token has expired based on expiration time
    const expirationTime = localStorage.getItem("expirationTime");
    if (expirationTime && new Date().getTime() > parseInt(expirationTime)) {
      console.log('Token has expired, logging out...');
      // Clear the auth state and localStorage
      api.dispatch(logout());
      
      // Redirect to login (this would need to be handled in the component)
      window.location.href = '/login';
    } else {
      // Token hasn't expired according to our records, but server rejected it
      console.log('Server rejected token, clearing auth state...');
      api.dispatch(logout());
      window.location.href = '/login';
    }
  }
  
  return result;
};

export const apiSlice = createApi({
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Product", "Order", "User", "Category"],
  endpoints: () => ({}),
});

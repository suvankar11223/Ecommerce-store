// Use proxy in development, full URL in production
export const BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-domain.com' 
  : '';

export const USERS_URL = "/api/users";
export const CATEGORY_URL = "/api/category";
export const PRODUCT_URL = "/api/products";
export const UPLOAD_URL = "/api/upload";
export const ORDERS_URL = "/api/orders";
export const RAZORPAY_URL = "/api/config/razorpay";
export const RAZORPAY_CREATE_ORDER_URL = "/api/razorpay/create-order";
export const ADVANCED_URL = "/api/advanced";
export const LOYALTY_URL = "/api/loyalty";
export const CHATBOT_URL = "/api/chatbot";
export const SOCIAL_URL = "/api/social";

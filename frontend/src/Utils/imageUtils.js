/**
 * Utility function to get the correct image URL for products
 * @param {string} imagePath - The image path from the product data
 * @returns {string} - The correct URL for displaying the image
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return getFallbackImageUrl(); // Use fallback if no image path
  }
  
  // If it's already a full URL (starts with http), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // If it starts with /images/, it's a local image that needs backend serving
  if (imagePath.startsWith('/images/')) {
    // In development, serve from backend; in production, adjust as needed
    const backendUrl = process.env.NODE_ENV === 'production' 
      ? '' // Use same domain in production
      : 'http://localhost:5001'; // Use backend port in development
    return `${backendUrl}${imagePath}`;
  }
  
  // If it starts with /uploads/, it's an uploaded image from backend
  if (imagePath.startsWith('/uploads/')) {
    const backendUrl = process.env.NODE_ENV === 'production' 
      ? '' 
      : 'http://localhost:5001';
    return `${backendUrl}${imagePath}`;
  }
  
  // Default case - assume it's a relative path that should be treated as needing backend
  const fullPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  const backendUrl = process.env.NODE_ENV === 'production' 
    ? '' 
    : 'http://localhost:5001';
  return `${backendUrl}${fullPath}`;
};

/**
 * Get a fallback image URL if the main image fails to load
 * @param {string} category - Product category for context-appropriate fallback
 * @returns {string} - Fallback image URL
 */
export const getFallbackImageUrl = (category = '') => {
  // Use reliable placeholder services or data URLs
  const fallbackImages = {
    'electronics': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
    'clothing': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
    'books': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
    'sports': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
    'beauty': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
    'home': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
    'toys': 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
    'automotive': 'https://images.unsplash.com/photo-1493238792000-8113da705763?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300&q=80',
  };
  
  // Fallback to a simple data URL with SVG if Unsplash also fails
  const defaultPlaceholder = 'data:image/svg+xml,%3Csvg width="400" height="300" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="100%25" height="100%25" fill="%23374151"%3E%3C/rect%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23ffffff" font-family="Arial, sans-serif" font-size="18"%3EProduct Image%3C/text%3E%3C/svg%3E';
  
  return fallbackImages[category?.toLowerCase()] || defaultPlaceholder;
};

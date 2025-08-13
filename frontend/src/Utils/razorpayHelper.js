// Razorpay helper utilities
export const loadRazorpayScript = () => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.Razorpay) {
      console.log('Razorpay already loaded');
      resolve();
      return;
    }

    // Check if script already exists
    const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existingScript) {
      console.log('Razorpay script already exists, waiting for load');
      existingScript.onload = resolve;
      existingScript.onerror = reject;
      return;
    }

    // Create new script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    
    // Add timeout
    const timeout = setTimeout(() => {
      reject(new Error('Razorpay script loading timeout'));
    }, 15000);
    
    script.onload = () => {
      clearTimeout(timeout);
      console.log('Razorpay script loaded successfully');
      resolve();
    };
    
    script.onerror = (error) => {
      clearTimeout(timeout);
      console.error('Razorpay script failed to load:', error);
      reject(error);
    };
    
    // Append to head
    try {
      document.head.appendChild(script);
      console.log('Script appended to head successfully');
    } catch (error) {
      clearTimeout(timeout);
      console.error('Failed to append script:', error);
      reject(error);
      return;
    }
    
    // Fallback polling
    const checkRazorpay = () => {
      if (window.Razorpay) {
        clearTimeout(timeout);
        console.log('Razorpay detected via polling');
        resolve();
        return;
      }
      setTimeout(checkRazorpay, 200);
    };
    
    setTimeout(checkRazorpay, 1000);
    
    // Immediate check
    if (window.Razorpay) {
      clearTimeout(timeout);
      console.log('Razorpay detected immediately');
      resolve();
    }
  });
};

export const createRazorpayInstance = (options) => {
  if (!window.Razorpay) {
    throw new Error('Razorpay not loaded');
  }
  
  return new window.Razorpay(options);
};

export const handleRazorpayError = (error) => {
  console.error('Razorpay error:', error);
  
  if (error.message.includes('timeout')) {
    return 'Payment gateway is taking too long to load. Please refresh the page and try again.';
  }
  
  if (error.message.includes('blocked')) {
    return 'Payment gateway is being blocked. Please disable ad blockers and try again.';
  }
  
  if (error.message.includes('network')) {
    return 'Network error. Please check your internet connection and try again.';
  }
  
  return 'Payment gateway error. Please try again or contact support.';
};

export const validateRazorpayResponse = (response) => {
  if (!response) {
    throw new Error('No response received from payment gateway');
  }
  
  if (!response.razorpay_payment_id) {
    throw new Error('Payment ID not received');
  }
  
  if (!response.razorpay_order_id) {
    throw new Error('Order ID not received');
  }
  
  if (!response.razorpay_signature) {
    throw new Error('Payment signature not received');
  }
  
  return true;
};








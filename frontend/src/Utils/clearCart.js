// Utility to clear cart and reset payment method to Razorpay
export const clearCartAndResetPayment = () => {
  const newCartState = {
    cartItems: [],
    shippingAddress: {},
    paymentMethod: "Razorpay"
  };
  
  localStorage.setItem("cart", JSON.stringify(newCartState));
  return newCartState;
};

// Function to update existing cart to use Razorpay
export const updateCartToRazorpay = () => {
  const existingCart = localStorage.getItem("cart");
  
  if (existingCart) {
    const cartData = JSON.parse(existingCart);
    cartData.paymentMethod = "Razorpay";
    localStorage.setItem("cart", JSON.stringify(cartData));
    return cartData;
  }
  
  return clearCartAndResetPayment();
};








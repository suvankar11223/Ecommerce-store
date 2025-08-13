import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import Message from "../../components/Message";
import ProgressSteps from "../../components/ProgressSteps";
import Loader from "../../components/Loader";
import { useCreateOrderMutation } from "../../redux/api/orderApiSlice";
import { clearCartItems } from "../../redux/features/cart/cartSlice";

const PlaceOrder = () => {
  const navigate = useNavigate();

  const cart = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  const [createOrder, { isLoading, error }] = useCreateOrderMutation();

  useEffect(() => {
    if (!cart.shippingAddress.address) {
      navigate("/shipping");
    }
  }, [cart.paymentMethod, cart.shippingAddress.address, navigate]);

  const dispatch = useDispatch();

  const placeOrderHandler = async () => {
    try {
      // Check if user is authenticated
      if (!userInfo) {
        toast.error("Please log in to place an order");
        navigate("/login");
        return;
      }

      // Check if the token has expired
      const expirationTime = localStorage.getItem("expirationTime");
      if (expirationTime && new Date().getTime() > parseInt(expirationTime)) {
        toast.error("Your session has expired. Please log in again.");
        localStorage.clear();
        navigate("/login");
        return;
      }

      // Validate cart items have proper _id and required fields before sending
      const invalidItems = cart.cartItems.filter(item => 
        !item._id || !item.name || !item.image || typeof item.qty !== 'number' || typeof item.price !== 'number'
      );
      if (invalidItems.length > 0) {
        console.error('Invalid cart items found:', invalidItems);
        toast.error("Some items in your cart are missing required information (name, image, price, or quantity). Please remove and re-add them.");
        return;
      }

      console.log('Cart items validation passed:', cart.cartItems);
      console.log('User authenticated:', userInfo?.username || userInfo?.email);

      // Ensure all required fields are present
      if (!cart.shippingAddress.address) {
        toast.error("Shipping address is required");
        navigate("/shipping");
        return;
      }

      if (!cart.paymentMethod) {
        toast.error("Payment method is required");
        return;
      }

      const res = await createOrder({
        orderItems: cart.cartItems,
        shippingAddress: cart.shippingAddress,
        paymentMethod: cart.paymentMethod,
        itemsPrice: cart.itemsPrice,
        shippingPrice: cart.shippingPrice,
        taxPrice: cart.taxPrice,
        totalPrice: cart.totalPrice,
      }).unwrap();
      dispatch(clearCartItems());
      navigate(`/order/${res._id}`);
    } catch (error) {
      console.error('Order creation failed:', error);
      
      // Handle different types of errors
      let errorMessage = "Failed to create order. Please try again.";
      
      if (error?.status === 401) {
        errorMessage = "Your session has expired. Please log in again.";
        // Clear the auth state and redirect to login
        localStorage.clear();
        navigate("/login");
        return;
      } else if (error?.status === 400) {
        errorMessage = error?.data?.message || "Invalid order data. Please check your cart and try again.";
      } else if (error?.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8">
      <div className="container mx-auto px-4">
        <ProgressSteps step1 step2 step3 />

        {cart.cartItems.length === 0 ? (
          <div className="max-w-2xl mx-auto mt-12">
            <div className="bg-gray-800 rounded-2xl p-8 text-center">
              <svg className="w-20 h-20 mx-auto text-gray-600 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <Message>Your cart is empty</Message>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto mt-12">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Order Items */}
              <div className="lg:col-span-2">
                <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6">
                    <h2 className="text-2xl font-bold text-white flex items-center">
                      <svg className="w-7 h-7 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      Order Items ({cart.cartItems.length})
                    </h2>
                    <p className="text-pink-100 mt-2">Review your items before placing the order</p>
                  </div>
                  
                  <div className="p-6">
                    <div className="space-y-6">
                      {cart.cartItems.map((item, index) => (
                        <div key={index} className="bg-gray-700 rounded-xl p-4 hover:bg-gray-650 transition-colors duration-200">
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-20 h-20 object-cover rounded-lg"
                              />
                              <div className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                                {item.qty}
                              </div>
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <Link 
                                to={`/product/${item._id}`} 
                                className="text-white hover:text-pink-400 font-medium text-lg block truncate transition-colors duration-200"
                              >
                                {item.name}
                              </Link>
                              <p className="text-gray-400 text-sm mt-1">
                                Quantity: {item.qty} × ${item.price.toFixed(2)}
                              </p>
                            </div>
                            
                            <div className="text-right">
                              <div className="text-2xl font-bold text-white">
                                ${(item.qty * item.price).toFixed(2)}
                              </div>
                              <div className="text-sm text-gray-400">
                                ${item.price.toFixed(2)} each
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary & Details */}
              <div className="space-y-6">
                {/* Order Summary */}
                <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-green-500 to-blue-600 p-6">
                    <h2 className="text-2xl font-bold text-white flex items-center">
                      <svg className="w-7 h-7 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      Order Summary
                    </h2>
                  </div>
                  
                  <div className="p-6 space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2">
                        <span className="text-gray-300">Subtotal:</span>
                        <span className="text-white font-semibold text-lg">${cart.itemsPrice}</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-gray-300">Shipping:</span>
                        <span className="text-white font-semibold text-lg">${cart.shippingPrice}</span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-gray-300">Tax:</span>
                        <span className="text-white font-semibold text-lg">${cart.taxPrice}</span>
                      </div>
                      <div className="border-t border-gray-600 pt-3 mt-3">
                        <div className="flex justify-between items-center py-2">
                          <span className="text-xl font-bold text-white">Total:</span>
                          <span className="text-2xl font-bold text-pink-400">${cart.totalPrice}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
                    <h3 className="text-xl font-bold text-white flex items-center">
                      <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Shipping Address
                    </h3>
                  </div>
                  
                  <div className="p-6">
                    <div className="bg-gray-700 rounded-lg p-4">
                      <p className="text-white leading-relaxed">
                        {cart.shippingAddress.address}<br />
                        {cart.shippingAddress.city}, {cart.shippingAddress.postalCode}<br />
                        {cart.shippingAddress.country}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-6">
                    <h3 className="text-xl font-bold text-white flex items-center">
                      <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      Payment Method
                    </h3>
                  </div>
                  
                  <div className="p-6">
                    <div className="bg-gray-700 rounded-lg p-4">
                      <div className="flex items-center">
                        <div className="bg-blue-600 text-white px-3 py-1 rounded text-sm font-bold mr-3">
                          {cart.paymentMethod}
                        </div>
                        <span className="text-white">Secure Payment</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
                    <Message variant="danger">{error.data?.message || "An error occurred"}</Message>
                  </div>
                )}

                {/* Place Order Button */}
                <div className="bg-gray-800 rounded-2xl p-6">
                  <button
                    type="button"
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl text-xl transition-all duration-200 transform hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-pink-500/50 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    disabled={cart.cartItems.length === 0 || isLoading}
                    onClick={placeOrderHandler}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing Order...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Place Order • ${cart.totalPrice}
                      </span>
                    )}
                  </button>
                  
                  <div className="flex items-center justify-center mt-4 text-sm text-gray-400">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Your order is protected by SSL encryption
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaceOrder;

import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { 
  FaTrash, 
  FaShoppingCart, 
  FaArrowLeft, 
  FaCreditCard, 
  FaTruck,
  FaHeart,
  FaMinus,
  FaPlus
} from "react-icons/fa";
import { addToCart, removeFromCart } from "../redux/features/cart/cartSlice";
import { getImageUrl, getFallbackImageUrl } from "../utils/imageUtils";

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const { cartItems } = cart;

  const addToCartHandler = (product, qty) => {
    dispatch(addToCart({ ...product, qty }));
  };

  const removeFromCartHandler = (id) => {
    dispatch(removeFromCart(id));
  };

  const checkoutHandler = () => {
    navigate("/login?redirect=/shipping");
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const shipping = subtotal > 100 ? 0 : 10;
    const tax = subtotal * 0.15;
    return subtotal + shipping + tax;
  };

  const getTotalItems = () => {
    return cartItems.reduce((acc, item) => acc + item.qty, 0);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            {/* Empty Cart Icon */}
            <div className="mb-8">
              <div className="w-32 h-32 bg-gradient-to-r from-pink-500/20 to-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaShoppingCart className="w-16 h-16 text-pink-400" />
              </div>
            </div>

            {/* Empty Cart Message */}
            <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700 shadow-2xl">
              <h1 className="text-3xl font-bold text-white mb-4">Your Cart is Empty</h1>
              <p className="text-gray-400 text-lg mb-8">
                Looks like you haven't added any items to your cart yet. Start shopping to discover amazing products!
              </p>
              
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/shop" 
                  className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  <FaHeart className="w-5 h-5 mr-2" />
                  Start Shopping
                </Link>
                
                <Link 
                  to="/" 
                  className="inline-flex items-center justify-center px-8 py-4 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105"
                >
                  <FaArrowLeft className="w-5 h-5 mr-2" />
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <FaShoppingCart className="text-pink-500" />
            Shopping Cart
          </h1>
          <p className="text-gray-400 text-lg">
            {getTotalItems()} item{getTotalItems() !== 1 ? 's' : ''} in your cart
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div 
                  key={item._id} 
                  className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden shadow-2xl hover:shadow-pink-500/10 transition-all duration-300"
                >
                  <div className="p-6">
                    <div className="flex items-center gap-6">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        <img
                          src={getImageUrl(item.image)}
                          alt={item.name}
                          className="w-24 h-24 rounded-xl object-cover border border-gray-600"
                          onError={(e) => {
                            e.target.src = getFallbackImageUrl(item.category?.name);
                          }}
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <Link 
                          to={`/product/${item._id}`} 
                          className="text-xl font-semibold text-white hover:text-pink-400 transition-colors duration-200 block mb-2"
                        >
                          {item.name}
                        </Link>
                        
                        <div className="text-gray-400 mb-2">{item.brand}</div>
                        
                        <div className="text-2xl font-bold text-pink-400 mb-4">
                          ${item.price}
                        </div>

                        {/* Stock Status */}
                        <div className="text-sm text-gray-500">
                          {item.countInStock > 0 ? (
                            <span className="text-green-400">✓ In Stock ({item.countInStock} available)</span>
                          ) : (
                            <span className="text-red-400">✗ Out of Stock</span>
                          )}
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex items-center gap-2 bg-gray-700 rounded-lg p-2">
                          <button
                            onClick={() => addToCartHandler(item, Math.max(1, item.qty - 1))}
                            disabled={item.qty <= 1}
                            className="w-8 h-8 bg-gray-600 hover:bg-gray-500 disabled:bg-gray-800 disabled:text-gray-600 text-white rounded-lg flex items-center justify-center transition-all duration-200 disabled:cursor-not-allowed"
                          >
                            <FaMinus className="w-3 h-3" />
                          </button>
                          
                          <span className="w-12 text-center text-white font-semibold">
                            {item.qty}
                          </span>
                          
                          <button
                            onClick={() => addToCartHandler(item, Math.min(item.countInStock, item.qty + 1))}
                            disabled={item.qty >= item.countInStock}
                            className="w-8 h-8 bg-gray-600 hover:bg-gray-500 disabled:bg-gray-800 disabled:text-gray-600 text-white rounded-lg flex items-center justify-center transition-all duration-200 disabled:cursor-not-allowed"
                          >
                            <FaPlus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() => removeFromCartHandler(item._id)}
                          className="w-8 h-8 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center transition-all duration-200 transform hover:scale-110"
                          title="Remove item"
                        >
                          <FaTrash className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Item Total */}
                    <div className="mt-4 pt-4 border-t border-gray-700">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Item Total:</span>
                        <span className="text-xl font-bold text-white">
                          ${(item.qty * item.price).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6 shadow-2xl sticky top-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <FaCreditCard className="text-pink-500" />
                Order Summary
              </h2>

              {/* Summary Details */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Subtotal ({getTotalItems()} items)</span>
                  <span className="text-white font-semibold">${calculateSubtotal().toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Shipping</span>
                  <span className="text-white font-semibold">
                    {calculateSubtotal() > 100 ? (
                      <span className="text-green-400">FREE</span>
                    ) : (
                      `$${10.00}`
                    )}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Tax (15%)</span>
                  <span className="text-white font-semibold">${(calculateSubtotal() * 0.15).toFixed(2)}</span>
                </div>
                
                <div className="border-t border-gray-700 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-semibold text-white">Total</span>
                    <span className="text-2xl font-bold text-pink-400">${calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Shipping Info */}
              {calculateSubtotal() < 100 && (
                <div className="bg-gradient-to-r from-blue-900/20 to-blue-600/20 border border-blue-700 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-2 text-blue-400 mb-2">
                    <FaTruck className="w-4 h-4" />
                    <span className="font-semibold">Free Shipping</span>
                  </div>
                  <p className="text-blue-300 text-sm">
                    Add ${(100 - calculateSubtotal()).toFixed(2)} more to your cart for FREE shipping!
                  </p>
                </div>
              )}

              {/* Checkout Button */}
              <button
                onClick={checkoutHandler}
                disabled={cartItems.length === 0}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed shadow-lg"
              >
                <div className="flex items-center justify-center gap-3">
                  <FaCreditCard className="w-5 h-5" />
                  <span>Proceed to Checkout</span>
                </div>
              </button>

              {/* Continue Shopping */}
              <div className="mt-4 text-center">
                <Link 
                  to="/shop" 
                  className="text-gray-400 hover:text-pink-400 transition-colors duration-200 text-sm flex items-center justify-center gap-2"
                >
                  <FaArrowLeft className="w-3 h-3" />
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

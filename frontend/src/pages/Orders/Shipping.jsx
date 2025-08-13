import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  saveShippingAddress,
  savePaymentMethod,
} from "../../redux/features/cart/cartSlice";
import ProgressSteps from "../../components/ProgressSteps";

const Shipping = () => {
  const cart = useSelector((state) => state.cart);
  const { shippingAddress } = cart;

  const [paymentMethod, setPaymentMethod] = useState("Razorpay");
  const [address, setAddress] = useState(shippingAddress.address || "");
  const [city, setCity] = useState(shippingAddress.city || "");
  const [postalCode, setPostalCode] = useState(
    shippingAddress.postalCode || ""
  );
  const [country, setCountry] = useState(shippingAddress.country || "");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submitHandler = (e) => {
    e.preventDefault();

    dispatch(saveShippingAddress({ address, city, postalCode, country }));
    dispatch(savePaymentMethod(paymentMethod));
    navigate("/placeorder");
  };

  // Payment
  useEffect(() => {
    if (!shippingAddress.address) {
      navigate("/shipping");
    }
  }, [navigate, shippingAddress]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8">
      <div className="container mx-auto px-4">
        <ProgressSteps step1 step2 />
        
        <div className="max-w-4xl mx-auto mt-12">
          <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-6">
              <h1 className="text-3xl font-bold text-white flex items-center">
                <svg className="w-8 h-8 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Shipping & Payment Details
              </h1>
              <p className="text-pink-100 mt-2">Please fill in your shipping information and select your preferred payment method</p>
            </div>
            
            <div className="p-8">
              <form onSubmit={submitHandler} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Shipping Information */}
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
                      <svg className="w-6 h-6 mr-2 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Shipping Address
                    </h2>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Street Address
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500 focus:outline-none transition-all duration-200"
                            placeholder="123 Main Street"
                            value={address}
                            required
                            onChange={(e) => setAddress(e.target.value)}
                          />
                          <svg className="absolute right-3 top-4 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-300 text-sm font-medium mb-2">
                            City
                          </label>
                          <input
                            type="text"
                            className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500 focus:outline-none transition-all duration-200"
                            placeholder="New York"
                            value={city}
                            required
                            onChange={(e) => setCity(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="block text-gray-300 text-sm font-medium mb-2">
                            Postal Code
                          </label>
                          <input
                            type="text"
                            className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500 focus:outline-none transition-all duration-200"
                            placeholder="10001"
                            value={postalCode}
                            required
                            onChange={(e) => setPostalCode(e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">
                          Country
                        </label>
                        <div className="relative">
                          <select
                            className="w-full p-4 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-pink-500 focus:ring-2 focus:ring-pink-500 focus:outline-none transition-all duration-200 appearance-none"
                            value={country}
                            required
                            onChange={(e) => setCountry(e.target.value)}
                          >
                            <option value="">Select Country</option>
                            <option value="United States">United States</option>
                            <option value="Canada">Canada</option>
                            <option value="United Kingdom">United Kingdom</option>
                            <option value="Australia">Australia</option>
                            <option value="Germany">Germany</option>
                            <option value="France">France</option>
                            <option value="Japan">Japan</option>
                            <option value="India">India</option>
                            <option value="Other">Other</option>
                          </select>
                          <svg className="absolute right-3 top-4 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Payment Method */}
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
                      <svg className="w-6 h-6 mr-2 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      Payment Method
                    </h2>
                    
                    <div className="space-y-4">
                      <div className="bg-gray-700 rounded-xl p-6 border border-gray-600">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            className="w-5 h-5 text-pink-500 bg-gray-600 border-gray-500 focus:ring-pink-500 focus:ring-2"
                            name="paymentMethod"
                            value="Razorpay"
                            checked={paymentMethod === "Razorpay"}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                          />
                          <div className="ml-4 flex items-center">
                            <div className="bg-blue-600 text-white px-3 py-1 rounded text-sm font-bold mr-3">
                              Razorpay
                            </div>
                            <div>
                              <span className="text-white font-medium">Razorpay Payment Gateway</span>
                              <p className="text-gray-400 text-sm mt-1">Pay securely with Cards, UPI, Net Banking & Wallets</p>
                            </div>
                          </div>
                        </label>
                      </div>
                      
                      <div className="bg-gray-700 rounded-xl p-6 border border-gray-600 opacity-50">
                        <label className="flex items-center cursor-not-allowed">
                          <input
                            type="radio"
                            className="w-5 h-5 text-gray-400 bg-gray-600 border-gray-500"
                            name="paymentMethod"
                            value="Stripe"
                            disabled
                            onChange={(e) => setPaymentMethod(e.target.value)}
                          />
                          <div className="ml-4 flex items-center">
                            <div className="bg-purple-600 text-white px-3 py-1 rounded text-sm font-bold mr-3">
                              Stripe
                            </div>
                            <div>
                              <span className="text-gray-400 font-medium">Credit Card (Coming Soon)</span>
                              <p className="text-gray-500 text-sm mt-1">Direct credit card processing</p>
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>
                    
                    {/* Security Notice */}
                    <div className="mt-6 bg-green-900/20 border border-green-700 rounded-lg p-4">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span className="text-green-400 text-sm font-medium">256-bit SSL encrypted secure checkout</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <button
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl text-lg transition-all duration-200 transform hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-pink-500/50 shadow-lg"
                    type="submit"
                  >
                    <span className="flex items-center justify-center">
                      Continue to Order Review
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shipping;

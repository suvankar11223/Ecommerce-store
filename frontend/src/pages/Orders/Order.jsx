import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FiTruck, FiCheckCircle, FiClock, FiUser, FiMail, FiMapPin, FiCreditCard, FiShoppingBag, FiDollarSign } from "react-icons/fi";
import Message from "../../components/Message";
import Loader from "../../components/Loader";
import { loadRazorpayScript, createRazorpayInstance, handleRazorpayError, validateRazorpayResponse } from "../../utils/razorpayHelper";
import {
  useDeliverOrderMutation,
  useGetOrderDetailsQuery,
  useGetRazorpayKeyIdQuery,
  useCreateRazorpayOrderMutation,
  usePayOrderMutation,
} from "../../redux/api/orderApiSlice";

const Order = () => {
  const { id: orderId } = useParams();

  const {
    data: order,
    refetch,
    isLoading,
    error,
  } = useGetOrderDetailsQuery(orderId);

  const [payOrder, { isLoading: loadingPay }] = usePayOrderMutation();
  const [createRazorpayOrder, { isLoading: loadingRazorpayOrder }] = useCreateRazorpayOrderMutation();
  const [deliverOrder, { isLoading: loadingDeliver }] =
    useDeliverOrderMutation();
  const { userInfo } = useSelector((state) => state.auth);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [razorpayScriptLoaded, setRazorpayScriptLoaded] = useState(false);
  const [paymentCurrency, setPaymentCurrency] = useState("USD");

  const {
    data: razorpayConfig,
    isLoading: loadingRazorpay,
    error: errorRazorpay,
  } = useGetRazorpayKeyIdQuery();

  useEffect(() => {
    loadRazorpayScript()
      .then(() => {
        console.log('Razorpay script loaded successfully');
        window.razorpayReady = true;
        setRazorpayScriptLoaded(true);
      })
      .catch((error) => {
        console.error('Failed to load Razorpay script:', error);
        const errorMessage = handleRazorpayError(error);
        toast.error(errorMessage);
        window.razorpayReady = false;
        setRazorpayScriptLoaded(false);
      });
  }, []);

  const retryRazorpayScript = () => {
    console.log('Retrying Razorpay script load...');
    setRazorpayScriptLoaded(false);
    window.razorpayReady = false;
    
    // Remove existing script if any
    const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existingScript) {
      existingScript.remove();
    }
    
    // Reset window.Razorpay
    delete window.Razorpay;
    
    loadRazorpayScript()
      .then(() => {
        window.razorpayReady = true;
        setRazorpayScriptLoaded(true);
        toast.success('Payment gateway loaded successfully');
      })
      .catch((error) => {
        console.error('Razorpay script retry failed:', error);
        const errorMessage = handleRazorpayError(error);
        toast.error(errorMessage);
        setRazorpayScriptLoaded(false);
        window.razorpayReady = false;
      });
  };

  const handleRazorpayPayment = async () => {
    console.log('Payment handler called');
    console.log('Razorpay config:', razorpayConfig);
    console.log('Window Razorpay:', window.Razorpay);
    console.log('Razorpay ready flag:', window.razorpayReady);
    
    if (!razorpayConfig?.keyId) {
      console.error('Razorpay config missing:', razorpayConfig);
      toast.error("Payment gateway not configured. Please ensure RAZORPAY_KEY_ID is set in the backend environment variables.");
      return;
    }

    if (!window.Razorpay || !razorpayScriptLoaded) {
      console.error('Razorpay not ready:', { 
        windowRazorpay: !!window.Razorpay, 
        razorpayScriptLoaded: razorpayScriptLoaded 
      });
      toast.error("Payment gateway not loaded. Please wait a moment and try again, or refresh the page.");
      return;
    }

    // Validate order data
    if (!order || !order.totalPrice || !order.user) {
      toast.error("Invalid order data. Please refresh the page.");
      return;
    }

    setIsProcessingPayment(true);
    
    try {
      // Create Razorpay order with the exact amount from the order
      // Backend will handle conversion to smallest currency unit (cents for USD)
      const razorpayOrderData = {
        amount: order.totalPrice, // Send the exact order total - backend will convert to cents
        currency: "USD",
        receipt: `order_${order._id.slice(-6)}_${Date.now().toString().slice(-6)}`
      };
      
      console.log('=== CREATING RAZORPAY ORDER ===');
      console.log('Order total price:', order.totalPrice);
      console.log('Amount being sent to backend:', razorpayOrderData.amount);
      console.log('Expected display in Razorpay:', `$${order.totalPrice.toFixed(2)}`);
      
      let razorpayOrderResponse;
      try {
        razorpayOrderResponse = await createRazorpayOrder(razorpayOrderData).unwrap();
        console.log('Razorpay order created successfully:', razorpayOrderResponse);
        setPaymentCurrency("USD");
      } catch (error) {
        console.error('USD order creation failed:', error);
        
        // If USD fails, try with INR as fallback
        console.log('=== TRYING INR AS FALLBACK ===');
        const inrOrderData = {
          ...razorpayOrderData,
          currency: "INR",
          amount: Math.round(order.totalPrice * 83) // Convert USD to INR
        };
        
        console.log('INR fallback data:', {
          originalUSD: order.totalPrice,
          convertedINR: inrOrderData.amount,
          expectedDisplay: `₹${inrOrderData.amount.toFixed(2)}`
        });
        
        razorpayOrderResponse = await createRazorpayOrder(inrOrderData).unwrap();
        console.log('Razorpay order created with INR:', razorpayOrderResponse);
        setPaymentCurrency("INR");
      }
      
      if (!razorpayOrderResponse.success || !razorpayOrderResponse.order) {
        console.error('Razorpay order creation failed:', razorpayOrderResponse);
        throw new Error('Failed to create Razorpay order');
      }
      
      console.log('Razorpay order response:', razorpayOrderResponse);
      console.log('Creating Razorpay options with:', {
        key: razorpayConfig.keyId,
        amount: razorpayOrderResponse.order.amount,
        currency: razorpayOrderResponse.order.currency,
        order_id: razorpayOrderResponse.order.id,
        originalAmount: order.totalPrice,
        convertedAmount: razorpayOrderResponse.order.amount
      });
      
      // Validate amount limits (Razorpay returns amount in smallest currency unit)
      const amount = razorpayOrderResponse.order.amount;
      const currency = razorpayOrderResponse.order.currency;
      
      if (currency === "USD" && (amount < 1 || amount > 100000)) { // Amount is in cents
        console.error('USD amount out of range:', amount, 'cents');
        throw new Error(`USD amount $${(amount/100).toFixed(2)} is out of range. Must be between $0.01 and $1,000.00 for test accounts`);
      }
      
      if (currency === "INR" && (amount < 1 || amount > 7500000)) { // Amount is in paise
        console.error('INR amount out of range:', amount, 'paise');
        throw new Error(`INR amount ₹${(amount/100).toFixed(2)} is out of range. Must be between ₹0.01 and ₹75,000.00 for test accounts`);
      }
      
      const options = {
        key: razorpayConfig.keyId,
        amount: razorpayOrderResponse.order.amount,
        currency: razorpayOrderResponse.order.currency,
        name: "E-Commerce Store",
        description: `Order #${order._id}`,
        order_id: razorpayOrderResponse.order.id,
        handler: async function (response) {
          try {
            // Validate the response
            validateRazorpayResponse(response);
            
            const paymentDetails = {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            };
            
            await payOrder({ orderId, details: paymentDetails }).unwrap();
            refetch();
            toast.success("Payment successful! Order is now paid.");
            // Redirect to order confirmation page
            window.location.href = `/order-confirmation/${orderId}`;
          } catch (error) {
            console.error('Payment verification failed:', error);
            toast.error(error?.data?.message || "Payment verification failed. Please contact support.");
          } finally {
            setIsProcessingPayment(false);
          }
        },
        prefill: {
          name: order.user.username || "Customer",
          email: order.user.email || "",
          contact: order.shippingAddress?.phone || "",
        },
        notes: {
          order_id: order._id,
          customer_name: order.user.username,
        },
        theme: {
          color: "#ec4899", // Pink color matching the UI
          backdrop_color: "rgba(0, 0, 0, 0.8)",
        },
        modal: {
          ondismiss: function() {
            setIsProcessingPayment(false);
            toast.info("Payment cancelled");
          },
          escape: true,
          confirm_close: true,
          handleback: true,
        },
        retry: {
          enabled: true,
          max_count: 3,
        },
        timeout: 300, // 5 minutes
        remember_customer: true,
      };

      // Log the exact options being sent to Razorpay
      console.log('=== RAZORPAY INSTANCE OPTIONS ===');
      console.log('Razorpay options:', options);
      console.log('Amount validation:', {
        orderTotal: order.totalPrice,
        razorpayOrderAmount: razorpayOrderResponse.order.amount,
        razorpayInstanceAmount: options.amount,
        actualDisplayInRazorpay: currency === "USD" ? `$${(options.amount/100).toFixed(2)}` : `₹${(options.amount/100).toFixed(2)}`,
        currency: options.currency,
        note: 'Razorpay will display amount/100 in checkout'
      });

      const razorpay = createRazorpayInstance(options);
      
      // Handle Razorpay initialization errors
      razorpay.on('payment.failed', function (response) {
        console.error('Razorpay payment failed:', response);
        const errorMessage = response.error?.description || response.error?.message || 'Payment failed. Please try again.';
        toast.error(errorMessage);
        setIsProcessingPayment(false);
      });

      razorpay.on('payment.cancelled', function (response) {
        console.log('Payment cancelled by user:', response);
        toast.info('Payment was cancelled');
        setIsProcessingPayment(false);
      });

      razorpay.on('payment.error', function (response) {
        console.error('Payment error:', response);
        console.error('Payment error details:', {
          error: response.error,
          description: response.error?.description,
          message: response.error?.message,
          code: response.error?.code
        });
        const errorMessage = response.error?.description || response.error?.message || 'Payment error occurred. Please try again.';
        toast.error(errorMessage);
        setIsProcessingPayment(false);
      });

      // Open the payment modal
      razorpay.open();
    } catch (error) {
      console.error('Error initializing Razorpay:', error);
      const errorMessage = error?.data?.message || error?.message || 'Failed to initialize payment. Please try again.';
      toast.error(errorMessage);
      setIsProcessingPayment(false);
    }
  };

  const deliverHandler = async () => {
    await deliverOrder(orderId);
    refetch();
  };

  return isLoading ? (
    <div className="min-h-screen flex items-center justify-center">
      <Loader />
    </div>
  ) : error ? (
    <div className="min-h-screen flex items-center justify-center">
      <Message variant="danger">{error.data.message}</Message>
    </div>
  ) : (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Order Details</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-pink-500 to-purple-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Items Section */}
          <div className="lg:col-span-2">
            <div className="glass-effect rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg">
                  <FiShoppingBag className="text-white text-xl" />
                </div>
                <h2 className="text-2xl font-bold text-white">Order Items</h2>
              </div>
              
              {order.orderItems.length === 0 ? (
                <div className="text-center py-12">
                  <FiShoppingBag className="text-6xl text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">No items in this order</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {order.orderItems.map((item, index) => (
                    <div key={index} className="bg-white/5 backdrop-filter backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-pink-500/50 transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className="relative overflow-hidden rounded-lg">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-20 h-20 object-cover transition-transform duration-300 hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        </div>
                        
                        <div className="flex-1">
                          <Link 
                            to={`/product/${item.product}`} 
                            className="text-white font-semibold text-lg hover:text-pink-400 transition-colors duration-300 line-clamp-2"
                          >
                            {item.name}
                          </Link>
                          <div className="flex items-center gap-6 mt-2 text-gray-300">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Quantity:</span>
                              <span className="bg-pink-500/20 text-pink-400 px-2 py-1 rounded-full text-sm font-medium">
                                {item.qty}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Unit Price:</span>
                              <span className="text-green-400 font-semibold">${item.price}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Total:</span>
                              <span className="text-white font-bold">${(item.qty * item.price).toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Shipping Information */}
            <div className="glass-effect rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
                  <FiTruck className="text-white text-xl" />
                </div>
                <h2 className="text-xl font-bold text-white">Shipping</h2>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-pink-500/20 rounded-lg mt-1">
                    <FiUser className="text-pink-400 text-sm" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Order ID</p>
                    <p className="text-white font-mono text-sm break-all">{order._id}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-pink-500/20 rounded-lg mt-1">
                    <FiUser className="text-pink-400 text-sm" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Customer</p>
                    <p className="text-white font-medium">{order.user.username}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-pink-500/20 rounded-lg mt-1">
                    <FiMail className="text-pink-400 text-sm" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Email</p>
                    <p className="text-white font-medium">{order.user.email}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-pink-500/20 rounded-lg mt-1">
                    <FiMapPin className="text-pink-400 text-sm" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Address</p>
                    <p className="text-white font-medium">
                      {order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-pink-500/20 rounded-lg mt-1">
                    <FiCreditCard className="text-pink-400 text-sm" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Payment Method</p>
                    <p className="text-white font-medium">{order.paymentMethod}</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-white/10">
                {order.isPaid ? (
                  <div className="flex items-center gap-3 p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
                    <FiCheckCircle className="text-green-400 text-lg" />
                    <div>
                      <p className="text-green-400 font-semibold">Payment Complete</p>
                      <p className="text-green-300 text-sm">Paid on {order.paidAt}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                    <FiClock className="text-red-400 text-lg" />
                    <div>
                      <p className="text-red-400 font-semibold">Payment Pending</p>
                      <p className="text-red-300 text-sm">Not paid</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="glass-effect rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
                  <FiDollarSign className="text-white text-xl" />
                </div>
                <h2 className="text-xl font-bold text-white">Order Summary</h2>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2">
                  <span className="text-gray-400">Items</span>
                  <span className="text-white font-semibold">${order.itemsPrice}</span>
                </div>
                <div className="flex justify-between items-center pb-2">
                  <span className="text-gray-400">Shipping</span>
                  <span className="text-white font-semibold">${order.shippingPrice}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <span className="text-gray-400">Tax</span>
                  <span className="text-white font-semibold">${order.taxPrice}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-white">Total</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                    ${order.totalPrice}
                  </span>
                </div>
              </div>

               {/* Payment Section */}
              {!order.isPaid && order.paymentMethod === "Razorpay" && (
                <div className="mt-6 pt-6 border-t border-white/10">
                   {errorRazorpay && (
                     <div className="mb-4">
                       <Message variant="danger">Razorpay config error. Ensure RAZORPAY_KEY_ID is set and backend is running.</Message>
                     </div>
                   )}
                  
                  {/* Razorpay Script Loading Status */}
                  {!razorpayScriptLoaded && !loadingRazorpay && (
                    <div className="mb-4 p-4 bg-yellow-900/20 border border-yellow-700 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                          </svg>
                          <span className="text-yellow-400 text-sm">Payment gateway not loaded</span>
                        </div>
                        <button
                          onClick={retryRazorpayScript}
                          className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white text-xs rounded transition-colors"
                        >
                          Retry
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {(loadingPay || isProcessingPayment || loadingRazorpayOrder) && (
                    <div className="text-center py-4">
                      <Loader />
                    </div>
                  )}
                  {loadingRazorpay ? (
                    <div className="text-center py-4">
                      <Loader />
                    </div>
                  ) : (
                    <div className="bg-white/5 rounded-xl p-4">
                      <button
                        onClick={handleRazorpayPayment}
                        disabled={isProcessingPayment || loadingPay || loadingRazorpayOrder || !razorpayScriptLoaded}
                        className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-500 disabled:to-gray-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl disabled:transform-none disabled:cursor-not-allowed"
                      >
                        <div className="flex items-center justify-center gap-3">
                          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.436 0H1.564C.7.01 0 .71 0 1.574v20.852c.01.863.7 1.563 1.564 1.574h20.872c.863-.01 1.563-.71 1.564-1.574V1.574C23.99.71 23.29.01 22.436 0zM7.8 19.488L3.51 8.4h2.4l2.88 7.68L11.67 8.4h2.4l-3.33 11.088H7.8zm6.6-3.84h3.36v1.92H14.4V15.648zm0-2.88h3.36v1.92H14.4V12.768zm0-2.88h3.36v1.92H14.4V9.888zm0-2.88h3.36v1.72H14.4V7.008z"/>
                          </svg>
                          <span>
                            {isProcessingPayment ? 'Processing Payment...' : 
                             loadingRazorpayOrder ? 'Creating Payment Order...' :
                             !razorpayScriptLoaded ? 'Loading Payment Gateway...' : 
                             paymentCurrency === "USD" ? 
                               `Pay $${order.totalPrice} with Razorpay` :
                               `Pay ₹${Math.round(order.totalPrice * 83)} with Razorpay`}
                          </span>
                        </div>
                      </button>
                      <div className="mt-3 text-center">
                        <p className="text-xs text-gray-400">
                          Secure payment with Cards, UPI, Net Banking & Wallets
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Non-Razorpay Payment Method Message */}
              {!order.isPaid && order.paymentMethod !== "Razorpay" && (
                <div className="mt-6 pt-6 border-t border-white/10">
                  <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      <span className="text-yellow-400 font-medium">Payment Method: {order.paymentMethod}</span>
                    </div>
                    <p className="text-yellow-300 text-sm mt-2">
                      This order was created with {order.paymentMethod} payment method. Please contact support for payment instructions.
                    </p>
                  </div>
                </div>
              )}

              {/* Admin Deliver Button */}
              {userInfo && userInfo.isAdmin && order.isPaid && !order.isDelivered && (
                <div className="mt-6 pt-6 border-t border-white/10">
                  {loadingDeliver ? (
                    <div className="text-center py-4">
                      <Loader />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={deliverHandler}
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl btn-modern"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <FiTruck className="text-lg" />
                        Mark As Delivered
                      </div>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Order;

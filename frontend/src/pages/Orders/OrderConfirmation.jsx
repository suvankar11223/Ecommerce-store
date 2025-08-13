import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { 
  FiCheckCircle, 
  FiTruck, 
  FiCalendar, 
  FiPackage, 
  FiMapPin, 
  FiUser, 
  FiMail, 
  FiPhone,
  FiHome,
  FiShoppingBag,
  FiDollarSign,
  FiClock
} from "react-icons/fi";
import Message from "../../components/Message";
import Loader from "../../components/Loader";
import { useGetOrderDetailsQuery } from "../../redux/api/orderApiSlice";

const OrderConfirmation = () => {
  const { id: orderId } = useParams();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const [deliveryDate, setDeliveryDate] = useState(null);

  const {
    data: order,
    isLoading,
    error,
  } = useGetOrderDetailsQuery(orderId);

  useEffect(() => {
    if (order) {
      // Calculate delivery date (7-10 business days from now)
      const today = new Date();
      const deliveryDays = Math.floor(Math.random() * 4) + 7; // 7-10 days
      const deliveryDate = new Date(today);
      deliveryDate.setDate(today.getDate() + deliveryDays);
      setDeliveryDate(deliveryDate);
    }
  }, [order]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getOrderStatus = () => {
    if (order?.isPaid) {
      return {
        status: "Paid",
        color: "text-green-400",
        bgColor: "bg-green-500/20",
        icon: FiCheckCircle
      };
    }
    return {
      status: "Pending",
      color: "text-yellow-400",
      bgColor: "bg-yellow-500/20",
      icon: FiClock
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Message variant="danger">{error.data.message}</Message>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Message variant="danger">Order not found</Message>
      </div>
    );
  }

  const orderStatus = getOrderStatus();
  const StatusIcon = orderStatus.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-green-500/20 rounded-full mb-6">
            <FiCheckCircle className="text-6xl text-green-400" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Order Confirmed!</h1>
          <p className="text-gray-300 text-lg mb-6">Thank you for your purchase</p>
          <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-blue-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status Card */}
            <div className="glass-effect rounded-2xl p-8 border border-white/10">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">Order Status</h2>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${orderStatus.bgColor}`}>
                  <StatusIcon className={`text-lg ${orderStatus.color}`} />
                  <span className={`font-semibold ${orderStatus.color}`}>{orderStatus.status}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <FiPackage className="text-blue-400 text-xl" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-gray-400 text-sm mb-2">Order ID</p>
                    <p className="text-white font-mono font-semibold text-sm break-all">{order._id}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <FiCalendar className="text-purple-400 text-xl" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-gray-400 text-sm mb-2">Order Date</p>
                    <p className="text-white font-semibold">{formatDate(order.createdAt)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/20 rounded-lg">
                    <FiTruck className="text-green-400 text-xl" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-2">Estimated Delivery</p>
                    <p className="text-white font-semibold">
                      {deliveryDate ? formatDate(deliveryDate) : 'Calculating...'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-500/20 rounded-lg">
                    <FiDollarSign className="text-yellow-400 text-xl" />
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-2">Total Amount</p>
                    <p className="text-white font-bold text-xl">${order.totalPrice}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="glass-effect rounded-2xl p-8 border border-white/10">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg">
                  <FiShoppingBag className="text-white text-xl" />
                </div>
                <h2 className="text-2xl font-bold text-white">Order Items</h2>
              </div>
              
              <div className="space-y-5">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="bg-white/5 backdrop-filter backdrop-blur-sm rounded-xl p-6 border border-white/10 hover:border-pink-500/50 transition-all duration-300">
                    <div className="flex items-center gap-5">
                      <div className="relative overflow-hidden rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-24 h-24 object-cover transition-transform duration-300 hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="text-white font-semibold text-lg line-clamp-2 mb-3">
                          {item.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-6 text-gray-300">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400">Quantity:</span>
                            <span className="bg-pink-500/20 text-pink-400 px-3 py-1 rounded-full text-sm font-medium">
                              {item.qty}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400">Unit Price:</span>
                            <span className="text-green-400 font-semibold">${item.price}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400">Total:</span>
                            <span className="text-white font-bold text-lg">${(item.qty * item.price).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Customer Information */}
            <div className="glass-effect rounded-2xl p-7 border border-white/10">
              <div className="flex items-center gap-3 mb-7">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
                  <FiUser className="text-white text-xl" />
                </div>
                <h2 className="text-xl font-bold text-white">Customer Info</h2>
              </div>
              
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <FiUser className="text-gray-400 text-lg" />
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Name</p>
                    <p className="text-white font-semibold">{order.user?.username || 'N/A'}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <FiMail className="text-gray-400 text-lg" />
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Email</p>
                    <p className="text-white font-semibold">{order.user?.email || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="glass-effect rounded-2xl p-7 border border-white/10">
              <div className="flex items-center gap-3 mb-7">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
                  <FiMapPin className="text-white text-xl" />
                </div>
                <h2 className="text-xl font-bold text-white">Shipping Address</h2>
              </div>
              
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <FiHome className="text-gray-400 text-lg mt-1" />
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Address</p>
                    <p className="text-white font-semibold mb-1">
                      {order.shippingAddress?.address}, {order.shippingAddress?.city}
                    </p>
                    <p className="text-white font-semibold">
                      {order.shippingAddress?.postalCode}, {order.shippingAddress?.country}
                    </p>
                  </div>
                </div>
                
                {order.shippingAddress?.phone && (
                  <div className="flex items-center gap-4">
                    <FiPhone className="text-gray-400 text-lg" />
                    <div>
                      <p className="text-gray-400 text-sm mb-1">Phone</p>
                      <p className="text-white font-semibold">{order.shippingAddress.phone}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="glass-effect rounded-2xl p-7 border border-white/10">
              <div className="flex items-center gap-3 mb-7">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                  <FiDollarSign className="text-white text-xl" />
                </div>
                <h2 className="text-xl font-bold text-white">Order Summary</h2>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Items</span>
                  <span className="text-white font-semibold">${order.itemsPrice}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Shipping</span>
                  <span className="text-white font-semibold">${order.shippingPrice}</span>
                </div>
                <div className="flex justify-between items-center py-2 pb-4 border-b border-white/10">
                  <span className="text-gray-400">Tax</span>
                  <span className="text-white font-semibold">${order.taxPrice}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xl font-bold text-white">Total</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                    ${order.totalPrice}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              <Link
                to="/"
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl text-center block"
              >
                Continue Shopping
              </Link>
              
              <Link
                to="/orders"
                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl text-center block"
              >
                View My Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;



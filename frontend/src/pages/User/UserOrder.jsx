import Message from "../../components/Message";
import Loader from "../../components/Loader";
import { Link } from "react-router-dom";
import { useGetMyOrdersQuery } from "../../redux/api/orderApiSlice";
import { FiPackage, FiCheckCircle, FiClock, FiDollarSign, FiEye, FiStar } from "react-icons/fi";

const UserOrder = () => {
  const { data: orders, isLoading, error } = useGetMyOrdersQuery();
  
  // Sort orders by creation date (newest first)
  const sortedOrders = orders ? [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
  
  // Check if order is created within last 24 hours
  const isRecentOrder = (orderDate) => {
    const now = new Date();
    const orderCreatedAt = new Date(orderDate);
    const hoursDifference = (now - orderCreatedAt) / (1000 * 60 * 60);
    return hoursDifference <= 24;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center py-20">
            <Loader />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8">
        <div className="container mx-auto px-4">
          <Message variant="danger">{error?.data?.error || error.error}</Message>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700">
              <FiPackage className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-4">No Orders Yet</h2>
              <p className="text-gray-400 mb-6">You haven't placed any orders yet. Start shopping to see your orders here!</p>
              <Link 
                to="/shop" 
                className="inline-block bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
              >
                Start Shopping
              </Link>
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
            <FiPackage className="text-pink-500" />
            My Orders
          </h1>
          <p className="text-gray-400 text-lg">Track your orders and view order history</p>
        </div>

        {/* Orders Grid */}
        <div className="grid gap-6 max-w-6xl mx-auto">
          {sortedOrders.map((order, index) => {
            const isNewOrder = isRecentOrder(order.createdAt);
            
            return (
              <div 
                key={order._id} 
                className={`relative bg-gray-800 rounded-2xl border overflow-hidden shadow-2xl hover:shadow-pink-500/10 transition-all duration-300 ${
                  isNewOrder 
                    ? 'border-pink-500/50 ring-2 ring-pink-500/20 shadow-pink-500/20' 
                    : 'border-gray-700'
                }`}
              >
                
                {/* Order Header */}
                <div className={`p-6 border-b border-gray-700 ${
                  isNewOrder 
                    ? 'bg-gradient-to-r from-pink-900/20 via-purple-900/20 to-gray-800' 
                    : 'bg-gradient-to-r from-gray-700 to-gray-800'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        isNewOrder 
                          ? 'bg-gradient-to-r from-pink-500 to-purple-600 ring-2 ring-pink-400/30' 
                          : 'bg-gradient-to-r from-pink-500 to-purple-600'
                      }`}>
                        <FiPackage className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-semibold text-white">Order #{order._id.slice(-8).toUpperCase()}</h3>
                          {index === 0 && (
                            <div className="bg-blue-500/20 text-blue-400 text-xs font-medium px-2 py-1 rounded-full">
                              Latest
                            </div>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm">
                          Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white flex items-center gap-2">
                          <FiDollarSign className="text-pink-500" />
                          {order.totalPrice}
                        </p>
                        <p className="text-gray-400 text-sm">{order.orderItems.length} item{order.orderItems.length !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items Preview */}
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {order.orderItems.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex items-center gap-3 bg-gray-700 rounded-lg p-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{item.name}</p>
                        <p className="text-gray-400 text-xs">Qty: {item.qty}</p>
                      </div>
                    </div>
                  ))}
                  {order.orderItems.length > 3 && (
                    <div className="flex items-center justify-center bg-gray-700 rounded-lg p-3">
                      <p className="text-gray-400 text-sm">
                        +{order.orderItems.length - 3} more items
                      </p>
                    </div>
                  )}
                </div>

                {/* Order Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      {order.isPaid ? (
                        <FiCheckCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <FiClock className="w-5 h-5 text-yellow-400" />
                      )}
                      <span className="text-white font-medium">Payment Status</span>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium inline-block ${
                      order.isPaid 
                        ? 'bg-green-900/30 text-green-400 border border-green-700' 
                        : 'bg-yellow-900/30 text-yellow-400 border border-yellow-700'
                    }`}>
                      {order.isPaid ? 'Paid' : 'Pending'}
                    </div>
                  </div>

                  <div className="bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      {order.isDelivered ? (
                        <FiCheckCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <FiClock className="w-5 h-5 text-yellow-400" />
                      )}
                      <span className="text-white font-medium">Delivery Status</span>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium inline-block ${
                      order.isDelivered 
                        ? 'bg-green-900/30 text-green-400 border border-green-700' 
                        : 'bg-yellow-900/30 text-yellow-400 border border-yellow-700'
                    }`}>
                      {order.isDelivered ? 'Delivered' : 'In Transit'}
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex justify-end">
                  <Link to={`/order/${order._id}`}>
                    <button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 flex items-center gap-2">
                      <FiEye className="w-4 h-4" />
                      View Details
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          );
          })}
        </div>

        {/* Summary */}
        <div className="mt-8 text-center">
          <p className="text-gray-400">
            Total Orders: <span className="text-white font-semibold">{orders.length}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserOrder;

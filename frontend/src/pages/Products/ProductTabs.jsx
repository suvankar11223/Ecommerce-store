import { useState } from "react";
import { Link } from "react-router-dom";
import Ratings from "./Ratings";
import { useGetTopProductsQuery } from "../../redux/api/productApiSlice";
import SmallProduct from "./SmallProduct";
import Loader from "../../components/Loader";

const ProductTabs = ({
  loadingProductReview,
  userInfo,
  submitHandler,
  rating,
  setRating,
  comment,
  setComment,
  product,
}) => {
  const { data, isLoading } = useGetTopProductsQuery();

  const [activeTab, setActiveTab] = useState(1);

  if (isLoading) {
    return <Loader />;
  }

  const handleTabClick = (tabNumber) => {
    setActiveTab(tabNumber);
  };

  return (
    <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-700">
        <button
          className={`px-6 py-3 rounded-t-lg font-medium transition-all duration-200 ${
            activeTab === 1
              ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white border-b-2 border-pink-400"
              : "text-gray-300 hover:text-white hover:bg-gray-800/50"
          }`}
          onClick={() => handleTabClick(1)}
        >
          Write Your Review
        </button>
        <button
          className={`px-6 py-3 rounded-t-lg font-medium transition-all duration-200 ${
            activeTab === 2
              ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white border-b-2 border-pink-400"
              : "text-gray-300 hover:text-white hover:bg-gray-800/50"
          }`}
          onClick={() => handleTabClick(2)}
        >
          All Reviews ({product.reviews.length})
        </button>
        <button
          className={`px-6 py-3 rounded-t-lg font-medium transition-all duration-200 ${
            activeTab === 3
              ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white border-b-2 border-pink-400"
              : "text-gray-300 hover:text-white hover:bg-gray-800/50"
          }`}
          onClick={() => handleTabClick(3)}
        >
          Related Products
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 1 && (
          <div className="bg-gray-800/30 rounded-lg p-6 border border-gray-700">
            <h3 className="text-2xl font-semibold text-white mb-6">Share Your Experience</h3>
            {userInfo ? (
              <form onSubmit={submitHandler} className="space-y-6">
                <div>
                  <label htmlFor="rating" className="block text-lg font-medium text-gray-200 mb-3">
                    Rating
                  </label>
                  <select
                    id="rating"
                    required
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="w-full max-w-md p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                  >
                    <option value="">Select Rating</option>
                    <option value="1">⭐ 1 - Poor</option>
                    <option value="2">⭐⭐ 2 - Fair</option>
                    <option value="3">⭐⭐⭐ 3 - Good</option>
                    <option value="4">⭐⭐⭐⭐ 4 - Very Good</option>
                    <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="comment" className="block text-lg font-medium text-gray-200 mb-3">
                    Your Review
                  </label>
                  <textarea
                    id="comment"
                    rows="4"
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your thoughts about this product..."
                    className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all resize-none"
                  ></textarea>
                </div>
                
                <button
                  type="submit"
                  disabled={loadingProductReview}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-medium py-3 px-8 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loadingProductReview ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    'Submit Review'
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-lg mb-4">Please sign in to write a review</div>
                <Link 
                  to="/login" 
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 inline-block"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 2 && (
          <div>
            {product.reviews.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-lg mb-2">No reviews yet</div>
                <p className="text-gray-500">Be the first to share your thoughts about this product!</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mb-6">
                  <h3 className="text-2xl font-semibold text-white mb-2">Customer Reviews</h3>
                  <p className="text-gray-400">{product.reviews.length} review{product.reviews.length !== 1 ? 's' : ''}</p>
                </div>
                
                <div className="grid gap-4">
                  {product.reviews.map((review) => (
                    <div
                      key={review._id}
                      className="bg-gradient-to-r from-gray-800/40 to-gray-700/30 p-6 rounded-xl border border-gray-700/50 hover:border-gray-600/50 transition-all duration-200 backdrop-blur-sm"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                            {review.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-semibold text-white text-lg">{review.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Ratings value={review.rating} />
                              <span className="text-gray-400 text-sm">• {new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pl-13">
                        <p className="text-gray-200 leading-relaxed">{review.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 3 && (
          <div>
            <div className="mb-6">
              <h3 className="text-2xl font-semibold text-white mb-2">Related Products</h3>
              <p className="text-gray-400">You might also like these products</p>
            </div>
            
            {!data ? (
              <div className="flex justify-center py-12">
                <Loader />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data.map((product) => (
                  <div key={product._id} className="transform hover:scale-105 transition-transform duration-200">
                    <SmallProduct product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductTabs;

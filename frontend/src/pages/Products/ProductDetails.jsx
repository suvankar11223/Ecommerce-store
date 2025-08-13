import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  useGetProductDetailsQuery,
  useCreateReviewMutation,
} from "../../redux/api/productApiSlice";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import {
  FaBox,
  FaClock,
  FaShoppingCart,
  FaStar,
  FaStore,
  FaTruck,
  FaUndo,
  FaShieldAlt,
  FaShareAlt,
  FaLink,
} from "react-icons/fa";
import moment from "moment";
import HeartIcon from "./HeartIcon";
import Ratings from "./Ratings";
import ProductTabs from "./ProductTabs";
import ProductCarousel from "./ProductCarousel";
import { addToCart } from "../../redux/features/cart/cartSlice";
import { getImageUrl, getFallbackImageUrl } from "../../utils/imageUtils";

const ProductDetails = () => {
  const { id: productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [imageError, setImageError] = useState(false);

  const {
    data: product,
    isLoading,
    refetch,
    error,
  } = useGetProductDetailsQuery(productId);

  const { userInfo } = useSelector((state) => state.auth);

  const [createReview, { isLoading: loadingProductReview }] =
    useCreateReviewMutation();

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      await createReview({
        productId,
        rating,
        comment,
      }).unwrap();
      refetch();
      toast.success("Review created successfully");
    } catch (error) {
      toast.error(error?.data || error.message);
    }
  };

  const addToCartHandler = () => {
    dispatch(addToCart({ ...product, qty }));
    navigate("/cart");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied");
    } catch (e) {
      toast.error("Failed to copy link");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      <div className="ml-0 xl:ml-24 lg:ml-24 px-6 py-10 md:py-12">
        <div className="mb-6">
          <Link
            to="/"
            className="text-white font-semibold hover:underline inline-flex items-center transition-colors hover:text-pink-400"
          >
            ← Go Back
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader />
          </div>
        ) : error ? (
          <Message variant="danger">
            {error?.data?.message || error.message}
          </Message>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
              {/* Image */}
              <div className="relative w-full max-w-md mx-auto md:mx-0 rounded-xl overflow-hidden shadow-xl bg-gray-800">
                <div className="w-full aspect-[4/5]">
                  <img
                    src={imageError ? getFallbackImageUrl(product.category?.name) : getImageUrl(product.image)}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                </div>
                <HeartIcon product={product} />
              </div>

              {/* Details */}
              <div className="w-full md:pl-6 lg:pl-10">
                <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
                  {product.name}
                </h1>
                <p className="mt-2 text-gray-300 leading-relaxed">
                  {product.description}
                </p>

                <div className="mt-4 flex items-center gap-6">
                  <p className="text-3xl md:text-4xl font-extrabold text-pink-400">
                    $ {product.price}
                  </p>
                  <Ratings value={product.rating} text={`${product.numReviews} reviews`} />
                </div>

                {/* Info grid */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-3">
                    <div className="flex items-center text-gray-200">
                      <FaStore className="mr-2 text-pink-400" />
                      <span className="text-gray-400 mr-1">Brand:</span> {product.brand}
                    </div>
                    <div className="flex items-center text-gray-200">
                      <FaClock className="mr-2 text-pink-400" />
                      <span className="text-gray-400 mr-1">Added:</span> {moment(product.createdAt || product.createAt).fromNow()}
                    </div>
                    <div className="flex items-center text-gray-200">
                      <FaStar className="mr-2 text-pink-400" />
                      <span className="text-gray-400 mr-1">Reviews:</span> {product.numReviews}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center text-gray-200">
                      <FaStar className="mr-2 text-pink-400" />
                      <span className="text-gray-400 mr-1">Ratings:</span> {product.rating?.toFixed(1) || 0}
                    </div>
                    <div className="flex items-center text-gray-200">
                      <FaShoppingCart className="mr-2 text-pink-400" />
                      <span className="text-gray-400 mr-1">Quantity:</span> {product.quantity}
                    </div>
                    <div className="flex items-center text-gray-200">
                      <FaBox className="mr-2 text-pink-400" />
                      <span className="text-gray-400 mr-1">In Stock:</span> {product.countInStock}
                    </div>
                  </div>
                </div>

                {/* Notices */}
                <div className="mt-4 text-sm">
                  {product.price >= 50 && (
                    <div className="inline-flex items-center gap-2 bg-green-900/20 text-green-300 border border-green-700 px-3 py-1 rounded-md mr-3">
                      <FaTruck /> Free shipping on orders over $50
                    </div>
                  )}
                  {product.countInStock < 5 && product.countInStock > 0 && (
                    <div className="inline-flex items-center gap-2 bg-yellow-900/20 text-yellow-300 border border-yellow-700 px-3 py-1 rounded-md">
                      <FaBox /> Low stock: only {product.countInStock} left
                    </div>
                  )}
                </div>

                {/* Trust badges */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="flex items-center gap-2 bg-gray-800/60 border border-gray-700 rounded-md px-3 py-2">
                    <FaTruck className="text-pink-400" />
                    <span className="text-gray-300">Fast Delivery</span>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-800/60 border border-gray-700 rounded-md px-3 py-2">
                    <FaUndo className="text-pink-400" />
                    <span className="text-gray-300">Easy Returns</span>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-800/60 border border-gray-700 rounded-md px-3 py-2">
                    <FaShieldAlt className="text-pink-400" />
                    <span className="text-gray-300">Secure Checkout</span>
                  </div>
                </div>

                <div className="h-px bg-gray-800 mt-6" />

                <div className="mt-5 flex items-center justify-between gap-4 flex-wrap">
                  {product.countInStock > 0 && (
                    <select
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                      className="p-2 w-24 rounded-md bg-gray-800 border border-gray-700 text-gray-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                      {[...Array(product.countInStock).keys()].map((x) => (
                        <option key={x + 1} value={x + 1}>
                          {x + 1}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-3 flex-wrap">
                  <button
                    onClick={addToCartHandler}
                    disabled={product.countInStock === 0}
                    className={`flex items-center gap-2 font-medium py-3 px-6 rounded-lg transition-all duration-200 ${
                      product.countInStock === 0
                        ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                        : "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white hover:shadow-lg"
                    }`}
                  >
                    <FaShoppingCart className="text-sm" />
                    {product.countInStock === 0 ? "Out of Stock" : "Add To Cart"}
                  </button>
                  
                  <button
                    onClick={copyLink}
                    className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-100 py-3 px-4 rounded-lg border border-gray-700 transition-all duration-200 hover:border-gray-600"
                  >
                    <FaShareAlt className="text-sm" /> Share
                  </button>
                </div>

                {/* Additional Product Information */}
                <div className="mt-8 p-4 bg-gray-800/40 rounded-lg border border-gray-700">
                  <h4 className="text-lg font-semibold text-white mb-3">Product Highlights</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-300">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <span>Free shipping over $50</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <span>30-day return policy</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <span>Secure payments</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                      <span>24/7 customer support</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12">
              <ProductTabs
                loadingProductReview={loadingProductReview}
                userInfo={userInfo}
                submitHandler={submitHandler}
                rating={rating}
                setRating={setRating}
                comment={comment}
                setComment={setComment}
                product={product}
              />
            </div>

            <div className="mt-16">
              <h2 className="text-2xl font-bold text-white mb-6">You may also like</h2>
              <ProductCarousel />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;

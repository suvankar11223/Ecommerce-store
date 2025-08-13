import { Link } from "react-router-dom";
import { useState } from "react";
import { AiOutlineShoppingCart } from "react-icons/ai";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/features/cart/cartSlice";
import { toast } from "react-toastify";
import HeartIcon from "./HeartIcon";
import { getImageUrl, getFallbackImageUrl } from "../../utils/imageUtils";

const ProductCard = ({ p }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const dispatch = useDispatch();

  const addToCartHandler = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ ...p, qty: 1 }));
    toast.success("Item added successfully", {
      position: "top-right",
      autoClose: 2000,
    });
  };

  return (
    <div className="max-w-sm bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group">
      <section className="relative h-48 bg-gray-700 overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
          </div>
        )}
        <Link to={`/product/${p._id}`}>
          <img
            className={`cursor-pointer w-full h-48 object-cover transition-all duration-500 group-hover:scale-110 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            src={imageError ? getFallbackImageUrl(p.category?.name) : getImageUrl(p.image)}
            alt={p.name}
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageError(true);
              setImageLoaded(true); // Show the fallback image immediately
            }}
          />
          <span className="absolute top-3 right-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-medium px-2.5 py-1 rounded-full shadow-lg">
            {p?.brand}
          </span>
        </Link>
        <HeartIcon product={p} />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </section>

      <div className="p-5">
        <div className="flex flex-col space-y-3">
          <div className="flex justify-between items-start">
            <Link to={`/product/${p._id}`}>
              <h5 className="text-lg font-bold text-white hover:text-pink-400 transition-colors duration-200 line-clamp-2">
                {p?.name}
              </h5>
            </Link>
            <span className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-bold px-3 py-1 rounded-full ml-2 whitespace-nowrap">
              {p?.price?.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })}
            </span>
          </div>

          <p className="text-gray-300 text-sm line-clamp-2 leading-relaxed">
            {p?.description?.substring(0, 80)}...
          </p>

          {/* Rating */}
          {p?.rating && (
            <div className="flex items-center space-x-1">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={`text-xs ${
                      i < Math.floor(p.rating) ? 'text-yellow-400' : 'text-gray-600'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-gray-400 text-xs">
                {p.rating} ({p.numReviews || 0})
              </span>
            </div>
          )}
        </div>

        <section className="flex justify-between items-center mt-4 space-x-2">
          <Link
            to={`/product/${p._id}`}
            className="flex-1 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-center text-white bg-gradient-to-r from-pink-600 to-purple-600 rounded-lg hover:from-pink-700 hover:to-purple-700 focus:ring-4 focus:outline-none focus:ring-pink-300 transition-all duration-200"
          >
            View Details
            <svg
              className="w-3.5 h-3.5 ml-2"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 14 10"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M1 5h12m0 0L9 1m4 4L9 9"
              />
            </svg>
          </Link>

          <button
            className="p-3 bg-gray-700 hover:bg-pink-600 text-pink-400 hover:text-white rounded-lg transition-all duration-200 transform hover:scale-110"
            onClick={addToCartHandler}
            title="Add to Cart"
          >
            <AiOutlineShoppingCart size={20} />
          </button>
        </section>
      </div>
    </div>
  );
};

export default ProductCard;

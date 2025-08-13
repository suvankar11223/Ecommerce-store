import { Link } from "react-router-dom";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/features/cart/cartSlice";
import { toast } from "react-toastify";
import { AiOutlineShoppingCart } from "react-icons/ai";
import HeartIcon from "./HeartIcon";
import { getImageUrl, getFallbackImageUrl } from "../../utils/imageUtils";

const Product = ({ product }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const dispatch = useDispatch();
  
  const addToCartHandler = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ ...product, qty: 1 }));
    toast.success("Item added successfully!", {
      position: "top-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };
  
  return (
    <div className="relative bg-transparent rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-1 group h-full">
      <div className="relative h-72 bg-gray-700/30 backdrop-blur-sm overflow-hidden rounded-2xl">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-pink-500 border-t-transparent"></div>
          </div>
        )}
        <img
          src={imageError ? getFallbackImageUrl(product.category?.name) : getImageUrl(product.image)}
          alt={product.name}
          className={`w-full h-72 object-cover transition-all duration-700 group-hover:scale-110 rounded-2xl ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            setImageError(true);
            setImageLoaded(true);
          }}
        />
        <HeartIcon product={product} />
        
        {/* Enhanced Overlay with gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 rounded-2xl"></div>
        
        {/* Stock Badge */}
        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border ${
          product.countInStock > 0 
            ? 'bg-green-500/20 text-green-300 border-green-500/30' 
            : 'bg-red-500/20 text-red-300 border-red-500/30'
        }`}>
          {product.countInStock > 0 ? `${product.countInStock} left` : 'Out of stock'}
        </div>
        
        {/* Enhanced Quick add to cart button */}
        <button
          onClick={addToCartHandler}
          disabled={product.countInStock === 0}
          className={`absolute bottom-6 left-1/2 transform -translate-x-1/2 translate-y-16 group-hover:translate-y-0 px-6 py-3 rounded-2xl transition-all duration-500 flex items-center space-x-3 shadow-2xl opacity-0 group-hover:opacity-100 font-semibold text-sm backdrop-blur-sm ${
            product.countInStock > 0
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white hover:shadow-pink-500/50'
              : 'bg-gray-600 text-gray-300 cursor-not-allowed'
          }`}
        >
          <AiOutlineShoppingCart size={20} />
          <span>{product.countInStock > 0 ? 'Add to Cart' : 'Sold Out'}</span>
        </button>
      </div>

      <div className="p-6">
        <Link to={`/product/${product._id}`} className="block group/link">
          {/* Product Brand */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-pink-400 text-sm font-semibold tracking-wide uppercase">
              {product.brand}
            </span>
            <span className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xl font-bold px-4 py-2 rounded-2xl shadow-lg group-hover:shadow-pink-500/30 transition-all duration-300">
              ${product.price}
            </span>
          </div>
          
          {/* Product Name */}
          <h2 className="text-xl font-bold text-white mb-3 group-hover/link:text-pink-400 transition-colors duration-300 line-clamp-2 leading-tight">
            {product.name}
          </h2>
          
          {/* Product Description */}
          <p className="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
          
          {/* Rating and Reviews */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <span 
                    key={i}
                    className={`text-lg transition-colors duration-200 ${
                      i < Math.floor(product.rating) 
                        ? 'text-yellow-400 drop-shadow-sm' 
                        : 'text-gray-600'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <div className="text-gray-400 text-sm">
                <span className="font-semibold text-white">{product.rating}</span>
                <span className="ml-1">({product.numReviews})</span>
              </div>
            </div>
          </div>
        </Link>
      </div>
      
      {/* Decorative bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500/50 via-purple-500/50 to-pink-500/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
    </div>
  );
};

export default Product;

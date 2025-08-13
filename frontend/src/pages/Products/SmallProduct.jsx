import { Link } from "react-router-dom";
import { useState } from "react";
import { getImageUrl, getFallbackImageUrl } from "../../utils/imageUtils";
import HeartIcon from "./HeartIcon";

const SmallProduct = ({ product }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  return (
    <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 max-w-sm mx-auto">
      <div className="relative h-48 bg-gray-700 overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
          </div>
        )}
        <img
          src={imageError ? getFallbackImageUrl(product.category?.name) : getImageUrl(product.image)}
          alt={product.name}
          className={`w-full h-40 object-cover transition-all duration-500 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            setImageError(true);
            setImageLoaded(true);
          }}
        />
        <HeartIcon product={product} />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      <div className="p-4">
        <Link to={`/product/${product._id}`} className="block">
          <div className="flex flex-col space-y-2">
            <h3 className="text-lg font-semibold text-white hover:text-pink-400 transition-colors duration-200 line-clamp-1">
              {product.name}
            </h3>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">{product.brand}</span>
              <span className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                ${product.price}
              </span>
            </div>
            {product.rating && (
              <div className="flex items-center space-x-1">
                <span className="text-yellow-400">★</span>
                <span className="text-gray-300 text-sm">
                  {product.rating} ({product.numReviews || 0})
                </span>
              </div>
            )}
          </div>
        </Link>
      </div>
    </div>
  );
};

export default SmallProduct;

import { useGetTopProductsQuery } from "../../redux/api/productApiSlice";
import { Link } from "react-router-dom";
import Message from "../../components/Message";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import moment from "moment";
import {
  FaBox,
  FaClock,
  FaShoppingCart,
  FaStar,
  FaStore,
} from "react-icons/fa";
import { getImageUrl, getFallbackImageUrl } from "../../utils/imageUtils";

const ProductCarousel = () => {
  const { data: products, isLoading, error } = useGetTopProductsQuery();

  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    autoplay: true,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    dotsClass: "slick-dots custom-dots",
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {isLoading ? (
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
        </div>
      ) : error ? (
        <Message variant="danger">
          {error?.data?.message || error.error}
        </Message>
      ) : (
        <div className="relative">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Top Products</h2>
          <Slider {...settings} className="product-carousel">
            {products?.map((product) => (
              <div key={product._id} className="px-2">
                <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
                  <div className="relative h-80 lg:h-96 overflow-hidden">
                    <img
                      src={getImageUrl(product.image)}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      onError={(e) => {
                        e.target.src = getFallbackImageUrl(product.category?.name);
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                    
                    {/* Product info overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <Link to={`/product/${product._id}`}>
                        <h3 className="text-2xl font-bold mb-2 hover:text-pink-400 transition-colors">
                          {product.name}
                        </h3>
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-3xl font-bold text-pink-400">
                            ${product.price}
                          </span>
                          <div className="flex items-center space-x-1">
                            <FaStar className="text-yellow-400" />
                            <span>{product.rating}</span>
                            <span className="text-gray-300">({product.numReviews})</span>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>

                  <div className="p-6">
                    <p className="text-gray-300 mb-6 line-clamp-2">
                      {product.description}
                    </p>

                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-gray-400">
                        <FaStore className="mr-2 text-pink-400" />
                        <span>{product.brand}</span>
                      </div>
                      <div className="flex items-center text-gray-400">
                        <FaClock className="mr-2 text-pink-400" />
                        <span>{moment(product.createdAt).fromNow()}</span>
                      </div>
                      <div className="flex items-center text-gray-400">
                        <FaBox className="mr-2 text-pink-400" />
                        <span>{product.countInStock > 0 ? `${product.countInStock} in stock` : 'Out of stock'}</span>
                      </div>
                    </div>

                    <Link
                      to={`/product/${product._id}`}
                      className="mt-6 w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center space-x-2"
                    >
                      <FaShoppingCart />
                      <span>View Product</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      )}
      
      <style jsx="true" global="true">{`
        .product-carousel .slick-dots {
          bottom: -50px;
        }
        .product-carousel .slick-dots li button:before {
          color: #ec4899;
          font-size: 12px;
        }
        .product-carousel .slick-dots li.slick-active button:before {
          color: #ec4899;
        }
        .product-carousel .slick-prev,
        .product-carousel .slick-next {
          z-index: 10;
          width: 50px;
          height: 50px;
          background: rgba(0, 0, 0, 0.7);
          border-radius: 50%;
          transition: all 0.3s ease;
        }
        .product-carousel .slick-prev:hover,
        .product-carousel .slick-next:hover {
          background: rgba(236, 72, 153, 0.9);
          transform: scale(1.1);
        }
        .product-carousel .slick-prev {
          left: -60px;
        }
        .product-carousel .slick-next {
          right: -60px;
        }
        .product-carousel .slick-prev:before,
        .product-carousel .slick-next:before {
          color: white;
          font-size: 20px;
          line-height: 50px;
        }
        @media (max-width: 768px) {
          .product-carousel .slick-prev {
            left: 10px;
          }
          .product-carousel .slick-next {
            right: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductCarousel;

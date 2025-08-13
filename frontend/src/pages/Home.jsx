import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useGetProductsQuery } from "../redux/api/productApiSlice";
import { useFetchCategoriesQuery } from "../redux/api/categoryApiSlice";
import { FiFilter, FiX, FiSearch, FiRefreshCw, FiGrid, FiStar, FiShoppingBag, FiTrendingUp } from "react-icons/fi";
import { setCategories } from "../redux/features/shop/shopSlice";
import Loader from "../components/Loader";
import Message from "../components/Message";
import Header from "../components/Header";
import Product from "./Products/Product";

const Home = () => {
  const { keyword } = useParams();
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.shop);
  const { data, isLoading, isError } = useGetProductsQuery({ keyword });
  const categoriesQuery = useFetchCategoriesQuery();
  
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    if (!categoriesQuery.isLoading) {
      dispatch(setCategories(categoriesQuery.data));
    }
  }, [categoriesQuery.data, dispatch]);

  useEffect(() => {
    if (data?.products) {
      let filtered = [...data.products];
      
      // Filter by category
      if (selectedCategory) {
        filtered = filtered.filter(product => product.category === selectedCategory);
      }
      
      // Filter by price range
      if (priceRange) {
        const [min, max] = priceRange.split('-').map(Number);
        filtered = filtered.filter(product => {
          const price = Number(product.price);
          return price >= min && (max ? price <= max : true);
        });
      }
      
      // Sort products
      switch (sortBy) {
        case 'price-low':
          filtered.sort((a, b) => Number(a.price) - Number(b.price));
          break;
        case 'price-high':
          filtered.sort((a, b) => Number(b.price) - Number(a.price));
          break;
        case 'rating':
          filtered.sort((a, b) => Number(b.rating) - Number(a.rating));
          break;
        case 'name':
          filtered.sort((a, b) => a.name.localeCompare(b.name));
          break;
        default:
          // Keep original order (newest)
          break;
      }
      
      setFilteredProducts(filtered);
    }
  }, [data?.products, selectedCategory, priceRange, sortBy]);

  const handleReset = () => {
    setSelectedCategory("");
    setPriceRange("");
    setSortBy("newest");
  };

  const productsToDisplay = filteredProducts.length > 0 ? filteredProducts : data?.products || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      {!keyword ? <Header /> : null}
      
      {/* Toggle Button for Sidebar */}
      <div className={`fixed top-20 z-50 transition-all duration-300 xl:left-24 lg:left-24 left-4 ${showSidebar ? 'xl:ml-80 lg:ml-80 ml-80' : 'ml-0'}`}>
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white p-3 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 group"
        >
          {showSidebar ? (
            <FiX size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          ) : (
            <FiFilter size={20} className="group-hover:rotate-12 transition-transform duration-300" />
          )}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed top-0 h-full w-80 bg-gray-900/95 backdrop-blur-xl border-r border-gray-700/50 transform transition-transform duration-300 z-40 overflow-y-auto xl:left-20 lg:left-20 left-0 ${
        showSidebar ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 pt-20">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                <FiGrid className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Filters</h2>
                <p className="text-gray-400 text-sm">Find your perfect product</p>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center space-x-2 text-pink-400 hover:text-pink-300 transition-colors group"
            >
              <FiRefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-300" />
              <span className="text-sm font-medium">Reset</span>
            </button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
              <div className="flex items-center space-x-2 mb-2">
                <FiShoppingBag className="text-pink-400" size={16} />
                <span className="text-gray-300 text-sm">Products</span>
              </div>
              <p className="text-2xl font-bold text-white">{productsToDisplay.length}</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
              <div className="flex items-center space-x-2 mb-2">
                <FiTrendingUp className="text-purple-400" size={16} />
                <span className="text-gray-300 text-sm">Categories</span>
              </div>
              <p className="text-2xl font-bold text-white">{categories?.length || 0}</p>
            </div>
          </div>

          {/* Sort By */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <span className="w-2 h-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full mr-3"></span>
              Sort By
            </h3>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500 transition duration-200"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>

          {/* Categories Filter */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <span className="w-2 h-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full mr-3"></span>
              Categories
            </h3>
            <div className="space-y-3 max-h-48 overflow-y-auto">
              <label className="flex items-center cursor-pointer group">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === ""}
                  onChange={() => setSelectedCategory("")}
                  className="w-4 h-4 text-pink-500 bg-gray-700 border-gray-600 focus:ring-pink-500 focus:ring-2"
                />
                <span className="ml-3 text-gray-300 group-hover:text-white transition-colors font-medium">All Categories</span>
              </label>
              {categories?.map((category) => (
                <label key={category._id} className="flex items-center cursor-pointer group">
                  <input
                    type="radio"
                    name="category"
                    checked={selectedCategory === category._id}
                    onChange={() => setSelectedCategory(category._id)}
                    className="w-4 h-4 text-pink-500 bg-gray-700 border-gray-600 focus:ring-pink-500 focus:ring-2"
                  />
                  <span className="ml-3 text-gray-300 group-hover:text-white transition-colors">
                    {category.name}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <span className="w-2 h-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full mr-3"></span>
              Price Range
            </h3>
            <div className="space-y-3">
              {[
                { value: "", label: "All Prices" },
                { value: "0-50", label: "Under $50" },
                { value: "50-100", label: "$50 - $100" },
                { value: "100-200", label: "$100 - $200" },
                { value: "200-500", label: "$200 - $500" },
                { value: "500", label: "Over $500" }
              ].map((range) => (
                <label key={range.value} className="flex items-center cursor-pointer group">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === range.value}
                    onChange={() => setPriceRange(range.value)}
                    className="w-4 h-4 text-pink-500 bg-gray-700 border-gray-600 focus:ring-pink-500 focus:ring-2"
                  />
                  <span className="ml-3 text-gray-300 group-hover:text-white transition-colors">
                    {range.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${showSidebar ? 'ml-80' : 'ml-0'}`}>
        {isLoading ? (
          <div className="flex justify-center items-center py-20 px-6">
            <Loader />
          </div>
        ) : isError ? (
          <div className="container mx-auto px-6 py-8">
            <Message variant="danger">
              {isError?.data?.message || isError?.error || "An error occurred"}
            </Message>
          </div>
        ) : (
          <div className="px-6 py-12">
            {/* Section Header */}
            <div className="flex flex-col xl:flex-row justify-between items-center mb-12 space-y-6 xl:space-y-0 max-w-7xl mx-auto">
              <div className="text-center xl:text-left">
                <div className="flex items-center justify-center xl:justify-start mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mr-4">
                    <FiStar className="text-white" size={24} />
                  </div>
                  <div>
                    <h1 className="text-4xl md:text-5xl font-bold text-white">
                      {keyword ? `Search Results for "${keyword}"` : "Featured Products"}
                    </h1>
                    <div className="w-32 h-1 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full mt-2 mx-auto xl:mx-0"></div>
                  </div>
                </div>
                <p className="text-gray-400 text-lg max-w-2xl leading-relaxed">
                  Discover our handpicked selection of premium products crafted for excellence
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl px-6 py-4 border border-gray-700/50">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{productsToDisplay.length}</div>
                    <div className="text-gray-400 text-sm">Products Found</div>
                  </div>
                </div>
                <Link
                  to="/shop"
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 font-bold rounded-xl py-4 px-8 text-white transition-all duration-200 transform hover:scale-105 shadow-xl hover:shadow-pink-500/25 flex items-center space-x-2"
                >
                  <FiShoppingBag size={20} />
                  <span>Explore All</span>
                </Link>
              </div>
            </div>

            {/* Products Grid */}
            {productsToDisplay.length > 0 ? (
              <div className="max-w-7xl mx-auto">
                <div className={`grid gap-8 lg:gap-10 ${
                  showSidebar 
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5'
                }`}>
                  {productsToDisplay.map((product) => (
                    <div key={product._id} className="w-full transform transition-all duration-300 hover:scale-105">
                      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 shadow-xl border border-gray-700/50 hover:border-pink-500/50 transition-all duration-300 h-full">
                        <Product product={product} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="mb-8">
                  <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiSearch className="w-12 h-12 text-gray-500" />
                  </div>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">No products found</h3>
                <p className="text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
                  Try adjusting your filters or search terms to discover more amazing products.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <button
                    onClick={handleReset}
                    className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-full transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <FiRefreshCw size={16} />
                    <span>Reset Filters</span>
                  </button>
                  <Link
                    to="/shop"
                    className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-6 py-3 rounded-full transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <FiShoppingBag size={16} />
                    <span>Browse All Products</span>
                  </Link>
                </div>
              </div>
            )}
            
            {/* Featured Brands Section */}
            {productsToDisplay.length > 0 && (
              <div className="mt-20 max-w-7xl mx-auto">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-white mb-4">Featured Brands</h2>
                  <p className="text-gray-400 text-lg">Discover products from top brands</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                  {[...new Set(productsToDisplay.map(p => p.brand).filter(Boolean))].slice(0, 6).map((brand, index) => (
                    <div key={brand} className="bg-gray-800/30 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 hover:border-pink-500/50 transition-all duration-300 transform hover:scale-105 group cursor-pointer">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                          <span className="text-white font-bold text-lg">{brand.charAt(0)}</span>
                        </div>
                        <h3 className="text-white font-semibold group-hover:text-pink-400 transition-colors">{brand}</h3>
                        <p className="text-gray-400 text-sm mt-1">
                          {productsToDisplay.filter(p => p.brand === brand).length} products
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Load More Button */}
            {productsToDisplay.length >= 12 && (
              <div className="text-center mt-16">
                <Link
                  to="/shop"
                  className="inline-flex items-center px-8 py-4 bg-gray-800/50 backdrop-blur-sm border-2 border-pink-500/50 text-pink-400 hover:bg-pink-500 hover:text-white hover:border-pink-500 font-medium rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl group"
                >
                  <span>Discover More Products</span>
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Overlay for mobile when sidebar is open */}
      {showSidebar && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setShowSidebar(false)}
        ></div>
      )}
    </div>
  );
};

export default Home;

import { useGetTopProductsQuery } from "../redux/api/productApiSlice";
import Loader from "./Loader";
import SmallProduct from "../pages/Products/SmallProduct";
import ProductCarousel from "../pages/Products/ProductCarousel";

const Header = () => {
  const { data, isLoading, error } = useGetTopProductsQuery();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <h1 className="text-red-500 text-2xl">Error loading featured products</h1>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col xl:flex-row gap-8 items-center justify-center">
          {/* Left side - Small Products Grid */}
          <div className="hidden xl:block xl:w-1/2">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Featured Products</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-4xl">
              {data?.slice(0, 4).map((product) => (
                <div key={product._id} className="w-full">
                  <SmallProduct product={product} />
                </div>
              ))}
            </div>
          </div>
          
          {/* Right side - Product Carousel */}
          <div className="w-full xl:w-1/2 flex justify-center">
            <ProductCarousel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;

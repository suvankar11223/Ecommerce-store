import { useState } from "react";
import {
  AiOutlineHome,
  AiOutlineShopping,
  AiOutlineLogin,
  AiOutlineUserAdd,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { FaHeart } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./Navigation.css";
import { useSelector, useDispatch } from "react-redux";
import { useLogoutMutation } from "../../redux/api/usersApiSlice";
import { logout } from "../../redux/features/auth/authSlice";
import FavoritesCount from "../Products/FavoritesCount";

const Navigation = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [logoutApiCall] = useLogoutMutation();

  const logoutHandler = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      navigate("/login");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {showSidebar && (
        <div 
          className="xl:hidden lg:hidden fixed inset-0 bg-black bg-opacity-50 z-[9998]" 
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* Mobile Menu Toggle Button */}
      <button
        onClick={() => setShowSidebar(!showSidebar)}
        className="xl:hidden lg:hidden md:block sm:block fixed top-4 left-4 z-[10001] p-2 bg-gray-800 rounded-lg text-white shadow-lg"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Sidebar */}
      <div
        style={{ zIndex: 9999 }}
        className={`${
          showSidebar ? "translate-x-0" : "-translate-x-full"
        } xl:translate-x-0 lg:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col justify-between p-6 text-white bg-gradient-to-b from-gray-900 via-black to-gray-900 w-[280px] h-[100vh] fixed shadow-2xl border-r border-gray-700 backdrop-blur-sm`}
        id="navigation-container"
      >
        {/* Close button for mobile */}
        <button
          onClick={() => setShowSidebar(false)}
          className="xl:hidden lg:hidden absolute top-4 right-4 text-white hover:text-pink-400"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      <div className="flex flex-col justify-center space-y-8">
        <Link
          to="/"
          className="flex items-center transition-all duration-300 transform hover:translate-x-2 hover:text-pink-400 group py-3"
        >
          <AiOutlineHome className="mr-3 mt-4" size={26} />
          <span className="hidden nav-item-name mt-4 group-hover:text-pink-400">HOME</span>
        </Link>

        <Link
          to="/shop"
          className="flex items-center transition-all duration-300 transform hover:translate-x-2 hover:text-pink-400 group py-3"
        >
          <AiOutlineShopping className="mr-3 mt-4" size={26} />
          <span className="hidden nav-item-name mt-4 group-hover:text-pink-400">SHOP</span>
        </Link>

        <Link to="/cart" className="flex relative py-3">
          <div className="flex items-center transition-all duration-300 transform hover:translate-x-2 hover:text-pink-400 group">
            <AiOutlineShoppingCart className="mt-4 mr-3" size={26} />
            <span className="hidden nav-item-name mt-4 group-hover:text-pink-400">Cart</span>
          </div>

          <div className="absolute top-2 left-6">
            {cartItems.length > 0 && (
              <span>
                <span className="px-2 py-1 text-xs text-white bg-gradient-to-r from-pink-500 to-purple-600 rounded-full font-semibold shadow-lg">
                  {cartItems.reduce((a, c) => a + c.qty, 0)}
                </span>
              </span>
            )}
          </div>
        </Link>

        <Link to="/favorite" className="flex relative py-3">
          <div className="flex justify-center items-center transition-all duration-300 transform hover:translate-x-2 hover:text-pink-400 group">
            <FaHeart className="mt-4 mr-3" size={20} />
            <span className="hidden nav-item-name mt-4 group-hover:text-pink-400">
              Favorites
            </span>
            <div className="absolute top-2 left-4">
              <FavoritesCount />
            </div>
          </div>
        </Link>
      </div>

      <div className="relative">
        <button
          onClick={toggleDropdown}
          className="flex items-center text-gray-800 focus:outline-none"
        >
          {userInfo ? (
            <span className="text-white">{userInfo.username}</span>
          ) : (
            <></>
          )}
          {userInfo && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-4 w-4 ml-1 ${
                dropdownOpen ? "transform rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="white"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d={dropdownOpen ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"}
              />
            </svg>
          )}
        </button>

        {dropdownOpen && userInfo && (
          <ul
            className={`absolute right-0 mt-2 mr-14 space-y-1 bg-gray-800 text-gray-200 rounded-xl shadow-2xl border border-gray-700 backdrop-blur-sm py-2 min-w-48 ${
              !userInfo.isAdmin ? "-top-20" : "-top-80"
            } `}
          >
            {userInfo.isAdmin && (
              <>
                <li>
                  <Link
                    to="/admin/dashboard"
                    className="block px-4 py-2 hover:bg-gray-700 hover:text-pink-400 rounded-lg transition-all duration-200"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/productlist"
                    className="block px-4 py-2 hover:bg-gray-700 hover:text-pink-400 rounded-lg transition-all duration-200"
                  >
                    Products
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/categorylist"
                    className="block px-4 py-2 hover:bg-gray-700 hover:text-pink-400 rounded-lg transition-all duration-200"
                  >
                    Category
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/orderlist"
                    className="block px-4 py-2 hover:bg-gray-700 hover:text-pink-400 rounded-lg transition-all duration-200"
                  >
                    Orders
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/userlist"
                    className="block px-4 py-2 hover:bg-gray-700 hover:text-pink-400 rounded-lg transition-all duration-200"
                  >
                    Users
                  </Link>
                </li>
              </>
            )}

            <li>
              <Link to="/profile" className="block px-4 py-2 hover:bg-gray-700 hover:text-pink-400 rounded-lg transition-all duration-200">
                Profile
              </Link>
            </li>
            <li>
              <button
                onClick={logoutHandler}
                className="block w-full px-4 py-2 text-left hover:bg-gray-700 hover:text-pink-400 rounded-lg transition-all duration-200"
              >
                Logout
              </button>
            </li>
          </ul>
        )}
        {!userInfo && (
          <ul>
            <li>
              <Link
                to="/login"
                className="flex items-center mt-5 transition-transform transform hover:translate-x-2"
              >
                <AiOutlineLogin className="mr-2 mt-[4px]" size={26} />
                <span className="hidden nav-item-name">LOGIN</span>
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="flex items-center mt-5 transition-transform transform hover:translate-x-2"
              >
                <AiOutlineUserAdd size={26} />
                <span className="hidden nav-item-name">REGISTER</span>
              </Link>
            </li>
          </ul>
        )}
      </div>
    </div>
    </>
  );
};

export default Navigation;

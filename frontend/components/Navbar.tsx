
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface NavbarProps {
  user: any;
}

const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('oakya_user');
    window.location.reload();
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-indigo-600">OAKYA</Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <Link to="/" className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md font-medium">Home</Link>
                <Link to="/shop" className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md font-medium">Shop</Link>
                <Link to="/about" className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md font-medium">About Us</Link>
                <Link to="/contact" className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md font-medium">Contact Us</Link>
                <Link to="/support" className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md font-medium">Support</Link>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link to="/cart" className="text-gray-600 hover:text-indigo-600 relative">
              <i className="fa-solid fa-cart-shopping text-xl"></i>
              <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">2</span>
            </Link>
            {user ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 text-gray-600 focus:outline-none">
                  <i className="fa-solid fa-circle-user text-2xl"></i>
                  <span className="font-medium">{user.email.split('@')[0]}</span>
                </button>
                <div className="absolute right-0 w-48 mt-2 py-2 bg-white rounded-md shadow-xl border border-gray-100 hidden group-hover:block">
                  <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50">Profile</Link>
                  <Link to="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50">Orders</Link>
                  <Link to="/addresses" className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50">Addresses</Link>
                  <hr className="my-1 border-gray-100" />
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Logout</button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 transition">Login</Link>
            )}
          </div>

          <div className="md:hidden flex items-center space-x-4">
            <Link to="/cart" className="text-gray-600 relative">
              <i className="fa-solid fa-cart-shopping text-xl"></i>
            </Link>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600 hover:text-indigo-600">
              <i className={`fa-solid ${isMenuOpen ? 'fa-xmark' : 'fa-bars'} text-2xl`}></i>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-4 px-4 space-y-2">
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 rounded-md text-gray-700 hover:bg-indigo-50">Home</Link>
          <Link to="/shop" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 rounded-md text-gray-700 hover:bg-indigo-50">Shop</Link>
          <Link to="/about" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 rounded-md text-gray-700 hover:bg-indigo-50">About Us</Link>
          <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 rounded-md text-gray-700 hover:bg-indigo-50">Contact Us</Link>
          <Link to="/support" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 rounded-md text-gray-700 hover:bg-indigo-50">Support</Link>
          <hr className="my-2 border-gray-100" />
          {user ? (
            <>
              <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-gray-700">Profile</Link>
              <Link to="/orders" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-gray-700">Orders</Link>
              <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-red-600">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 bg-indigo-600 text-white text-center rounded-md">Login</Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

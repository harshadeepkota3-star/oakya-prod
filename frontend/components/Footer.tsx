
import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 pt-12 pb-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <h2 className="text-2xl font-bold text-indigo-600 mb-4">OAKYA</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Premium fashion and electronics for the modern Indian consumer. Quality guaranteed.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-500 hover:text-indigo-600 text-sm">Home</Link></li>
              <li><Link to="/shop" className="text-gray-500 hover:text-indigo-600 text-sm">Shop</Link></li>
              <li><Link to="/about" className="text-gray-500 hover:text-indigo-600 text-sm">About Us</Link></li>
              <li><Link to="/contact" className="text-gray-500 hover:text-indigo-600 text-sm">Contact Us</Link></li>
              <li><Link to="/orders" className="text-gray-500 hover:text-indigo-600 text-sm">Track Order</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Support & Legal</h3>
            <ul className="space-y-2">
              <li><Link to="/support" className="text-gray-500 hover:text-indigo-600 text-sm">Help Center</Link></li>
              <li><Link to="/privacy-policy" className="text-gray-500 hover:text-indigo-600 text-sm">Privacy Policy</Link></li>
              <li><Link to="/terms-conditions" className="text-gray-500 hover:text-indigo-600 text-sm">Terms & Conditions</Link></li>
              <li><Link to="/support" className="text-gray-500 hover:text-indigo-600 text-sm">Shipping Policy</Link></li>
              <li><Link to="/support" className="text-gray-500 hover:text-indigo-600 text-sm">Returns & Refunds</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Connect</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-indigo-600"><i className="fa-brands fa-facebook text-xl"></i></a>
              <a href="#" className="text-gray-400 hover:text-indigo-600"><i className="fa-brands fa-instagram text-xl"></i></a>
              <a href="#" className="text-gray-400 hover:text-indigo-600"><i className="fa-brands fa-whatsapp text-xl"></i></a>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-100 pt-8 text-center">
          <p className="text-gray-400 text-sm">&copy; {new Date().getFullYear()} Oakya Storefront. All rights reserved. Made in India.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;


import React from 'react';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">About Oakya</h1>
        <p className="text-lg text-gray-500 leading-relaxed">
          Crafting the future of Indian e-commerce with premium products, seamless experiences, and local values at our core.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Our Team" className="rounded-2xl shadow-xl" />
        </div>
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-gray-900">Our Story</h2>
          <p className="text-gray-600 leading-relaxed">
            Oakya started with a simple idea: that premium quality shouldn't come with an inaccessible price tag. Founded in 2024, we set out to curate a selection of fashion and electronics that speak to the modern Indian consumer—someone who values durability, aesthetics, and efficiency.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Today, we serve thousands of customers across the country, providing them with more than just products; we provide a promise of quality and a commitment to service that is uniquely Indian.
          </p>
        </div>
      </div>

      <div className="bg-indigo-50 rounded-3xl p-12 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-10">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fa-solid fa-gem text-xl"></i>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Quality First</h3>
            <p className="text-sm text-gray-500">Every item we sell undergoes rigorous quality checks to ensure it meets our high standards.</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fa-solid fa-users text-xl"></i>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Customer Obsessed</h3>
            <p className="text-sm text-gray-500">Your satisfaction is our metric of success. We're here to help at every step of your journey.</p>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fa-solid fa-leaf text-xl"></i>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Sustainably Made</h3>
            <p className="text-sm text-gray-500">We work with partners who prioritize ethical manufacturing and sustainable practices.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;


import React from 'react';

const TermsConditionsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">Terms & Conditions</h1>
      <div className="bg-white p-8 md:p-12 rounded-2xl border border-gray-100 shadow-sm prose prose-indigo max-w-none">
        <p className="text-gray-400 text-sm mb-8 italic">Last Updated: October 25, 2024</p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Acceptance of Terms</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using this website's particular services, you shall be subject to any posted guidelines or rules applicable to such services.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Product Descriptions</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          Oakya attempts to be as accurate as possible. However, we do not warrant that product descriptions or other content of this site is accurate, complete, reliable, current, or error-free.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. Pricing and Availability</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          All prices are listed in Indian Rupees (INR). We reserve the right to change prices and availability without notice. In the event a product is listed at an incorrect price, we reserve the right to cancel orders placed for said product.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Shipping and Returns</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          Please refer to our Shipping and Returns sections for detailed information. Shipping times provided are estimates and are not guaranteed.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Intellectual Property</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          All content included on this site, such as text, graphics, logos, images, and software, is the property of Oakya or its content suppliers and protected by international copyright laws.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">6. Limitation of Liability</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          Oakya shall not be liable for any special or consequential damages that result from the use of, or the inability to use, the materials on this site or the performance of the products.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">7. Governing Law</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          These terms and conditions are governed by and construed in accordance with the laws of India and you irrevocably submit to the exclusive jurisdiction of the courts in Bangalore, Karnataka.
        </p>
      </div>
    </div>
  );
};

export default TermsConditionsPage;

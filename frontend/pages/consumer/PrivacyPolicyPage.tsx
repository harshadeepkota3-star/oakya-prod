
import React from 'react';

const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">Privacy Policy</h1>
      <div className="bg-white p-8 md:p-12 rounded-2xl border border-gray-100 shadow-sm prose prose-indigo max-w-none">
        <p className="text-gray-400 text-sm mb-8 italic">Last Updated: October 25, 2024</p>
        
        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">1. Introduction</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          Welcome to Oakya ("we," "our," or "us"). We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and share your personal information when you visit or make a purchase from our website.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">2. Information We Collect</h2>
        <p className="text-gray-600 mb-4 leading-relaxed">
          We collect information directly from you when you:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
          <li>Register an account or sign in using OTP.</li>
          <li>Place an order or process a payment.</li>
          <li>Contact our support team.</li>
          <li>Subscribe to our newsletters.</li>
        </ul>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">3. How We Use Your Information</h2>
        <p className="text-gray-600 mb-4 leading-relaxed">
          We use your information to:
        </p>
        <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
          <li>Fulfill orders and process payments securely.</li>
          <li>Communicate with you regarding order status and shipping.</li>
          <li>Improve our services and user experience.</li>
          <li>Send marketing communications (only if you've opted in).</li>
        </ul>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">4. Sharing Your Information</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          We share your information with trusted third-party service providers to help us run our business, such as shipping partners (Shiprocket) and payment processors (Razorpay via Oakya). We do not sell your personal data.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">5. Security</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          We implement industry-standard security measures to protect your data. All payments are processed through encrypted, secure gateways.
        </p>

        <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">6. Contact Us</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          If you have any questions about our privacy practices, please contact us at <a href="mailto:privacy@oakya.in" className="text-indigo-600 underline">privacy@oakya.in</a>.
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;


import React from 'react';

const SupportPage: React.FC = () => {
  const faqs = [
    { q: "How do I track my order?", a: "Go to My Orders and click on View Details to see the real-time tracking from Shiprocket." },
    { q: "What is your return policy?", a: "We offer a 7-day no-questions-asked return policy for all unused items with original tags." },
    { q: "Do you ship internationally?", a: "Currently, we only ship within India. Stay tuned for updates!" }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Help & Support</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        <div className="bg-indigo-600 p-8 rounded-2xl text-white">
          <i className="fa-solid fa-envelope text-3xl mb-4"></i>
          <h3 className="text-xl font-bold mb-2">Email Us</h3>
          <p className="text-indigo-100 text-sm mb-6">Our team typically responds within 4 hours during business days.</p>
          <a href="mailto:support@oakya.in" className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-bold">Contact Support</a>
        </div>
        <div className="bg-green-600 p-8 rounded-2xl text-white">
          <i className="fa-brands fa-whatsapp text-3xl mb-4"></i>
          <h3 className="text-xl font-bold mb-2">WhatsApp</h3>
          <p className="text-green-100 text-sm mb-6">Quick resolutions for shipping and tracking queries.</p>
          <a href="#" className="bg-white text-green-600 px-6 py-2 rounded-lg font-bold">Chat with us</a>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
        {faqs.map((faq, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <h4 className="font-bold text-gray-900 mb-2">{faq.q}</h4>
            <p className="text-sm text-gray-500 leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SupportPage;

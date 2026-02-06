
import React from 'react';

const ContactPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Contact Us</h1>
        <p className="text-gray-500">Have a question? We'd love to hear from you.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Name</label>
                <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</label>
                <input type="email" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="john@example.com" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Subject</label>
              <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Order Inquiry" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Message</label>
              <textarea rows={5} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="How can we help you?"></textarea>
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100">
              Send Message
            </button>
          </form>
        </div>

        <div className="space-y-8">
          <div className="bg-gray-50 p-8 rounded-2xl">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Our Contact Info</h3>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-indigo-600 shadow-sm">
                  <i className="fa-solid fa-location-dot"></i>
                </div>
                <div>
                  <p className="font-bold text-gray-900">Main Office</p>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Oakya E-commerce Pvt Ltd.<br />
                    123 Future Tech Park, Whitefield,<br />
                    Bangalore, KA 560066, India
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-indigo-600 shadow-sm">
                  <i className="fa-solid fa-envelope"></i>
                </div>
                <div>
                  <p className="font-bold text-gray-900">Email Us</p>
                  <p className="text-sm text-gray-500">support@oakya.in</p>
                  <p className="text-sm text-gray-500">business@oakya.in</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-indigo-600 shadow-sm">
                  <i className="fa-solid fa-phone"></i>
                </div>
                <div>
                  <p className="font-bold text-gray-900">Call Us</p>
                  <p className="text-sm text-gray-500">+91 80 4567 8900</p>
                  <p className="text-sm text-gray-500">Mon-Sat, 9am - 6pm IST</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-indigo-900 p-8 rounded-2xl text-white">
            <h3 className="text-xl font-bold mb-2">Connect Digitally</h3>
            <p className="text-indigo-200 text-sm mb-6">Follow us for updates, offers, and more.</p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition"><i className="fa-brands fa-facebook"></i></a>
              <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition"><i className="fa-brands fa-instagram"></i></a>
              <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition"><i className="fa-brands fa-twitter"></i></a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;

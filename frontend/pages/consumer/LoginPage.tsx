
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface LoginPageProps {
  onAuth: (user: any) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onAuth }) => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    // Simulate Firebase Auth sendSignInLinkToEmail or phone auth
    setTimeout(() => {
      setStep('otp');
      setLoading(false);
    }, 1500);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;
    setLoading(true);
    // Simulate OTP verification
    setTimeout(() => {
      const mockUser = { id: 'u123', email, name: email.split('@')[0] };
      localStorage.setItem('oakya_user', JSON.stringify(mockUser));
      onAuth(mockUser);
      setLoading(false);
      navigate('/');
    }, 1500);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Oakya</h2>
          <p className="text-gray-500">Sign in to your account securely</p>
        </div>

        {step === 'email' ? (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>
            <button 
              disabled={loading}
              className={`w-full py-3 rounded-lg font-bold text-white transition flex items-center justify-center space-x-2 ${loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : null}
              <span>Send OTP</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Enter 6-digit OTP</label>
              <input 
                type="text" 
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition tracking-[1em] text-center text-xl font-bold"
              />
              <p className="mt-2 text-xs text-center text-gray-500">OTP sent to {email}</p>
            </div>
            <button 
              disabled={loading}
              className={`w-full py-3 rounded-lg font-bold text-white transition flex items-center justify-center space-x-2 ${loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : null}
              <span>Verify & Login</span>
            </button>
            <button 
              type="button"
              onClick={() => setStep('email')}
              className="w-full text-indigo-600 text-sm font-medium hover:underline"
            >
              Change Email
            </button>
          </form>
        )}

        <div className="mt-8 pt-8 border-t border-gray-100 text-center text-xs text-gray-400">
          By continuing, you agree to our <a href="#" className="underline">Terms of Service</a> and <a href="#" className="underline">Privacy Policy</a>.
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

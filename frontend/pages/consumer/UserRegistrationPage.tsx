import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../../services/auth';

const UserRegistrationPage: React.FC<{ onAuth: (user: any) => void }> = ({ onAuth }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await authService.register(name, email, password);

            if (result.success) {
                onAuth(result.user);
                navigate('/profile');
            } else {
                setError(result.error || 'Registration failed. Please try again.');
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-black text-gray-900 tracking-tight text-indigo-600">
                        Join Oakya
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600 font-medium">
                        Start your premium journey with us.
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleRegister}>
                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold border border-red-100 italic">
                            <i className="fa-solid fa-circle-exclamation mr-2"></i> {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Full Identity Name</label>
                            <input
                                type="text"
                                required
                                className="appearance-none block w-full px-6 py-4 bg-gray-50 border-none text-gray-900 rounded-2xl focus:ring-2 focus:ring-indigo-600 sm:text-xs font-black uppercase tracking-tighter transition-all"
                                placeholder="JOHN DOE"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Electronic Mail</label>
                            <input
                                type="email"
                                required
                                className="appearance-none block w-full px-6 py-4 bg-gray-50 border-none text-gray-900 rounded-2xl focus:ring-2 focus:ring-indigo-600 sm:text-xs font-black lowercase tracking-tighter transition-all"
                                placeholder="you@domain.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Security Phrase</label>
                            <input
                                type="password"
                                required
                                className="appearance-none block w-full px-6 py-4 bg-gray-50 border-none text-gray-900 rounded-2xl focus:ring-2 focus:ring-indigo-600 sm:text-xs font-black tracking-tighter transition-all"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full flex justify-center py-5 px-4 border border-transparent text-[10px] font-black rounded-2xl text-white tracking-[2px] uppercase ${loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-black hover:bg-indigo-600'
                                } transition-all shadow-2xl shadow-gray-200`}
                        >
                            {loading ? (
                                <i className="fa-solid fa-circle-notch fa-spin"></i>
                            ) : (
                                'Generate Account'
                            )}
                        </button>
                    </div>

                    <div className="text-center text-[10px] font-black uppercase tracking-widest">
                        <span className="text-gray-400">Already a member? </span>
                        <Link to="/login" className="text-indigo-600 hover:underline">
                            Sign In
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserRegistrationPage;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployeeLoginThunk } from '../../../redux/features/user/userThunk';
import { toast } from 'react-toastify';
import {
    IoPersonOutline,
    IoLockClosedOutline,
    IoEyeOffOutline,
    IoEyeOutline
} from 'react-icons/io5';
import Navbar from '../../../components/Navbar';

function EmployeeLogin() {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const { loading, error } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const togglePasswordVisibility = () => {
        setIsPasswordVisible(!isPasswordVisible);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.username || !formData.password) {
            toast.error('Please fill in all fields');
            return;
        }

        const result = await dispatch(fetchEmployeeLoginThunk(formData));

        if (result.error) {
            toast.error(result.payload);
        } else {
            toast.success('Login successful!');
            navigate('/employee/tasks');
        }
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-float"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-green-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
                </div>

                <div className="max-w-md w-full space-y-8 relative z-10">
                    <div className="text-center animate-fade-in">
                        <h2 className="text-4xl font-bold gradient-text mb-2">Employee Login 👨‍💼</h2>
                        <p className="text-white/70 text-lg">Sign in to access your tasks</p>
                    </div>

                    <div className="glass-card p-8 animate-slide-up glow-effect">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-white/90 mb-2">
                                    Username
                                </label>
                                <div className="relative">
                                    <IoPersonOutline className="absolute top-1/2 left-3 transform -translate-y-1/2 text-white/40 text-lg" />
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        autoComplete="username"
                                        required
                                        className="input-glass pl-10"
                                        placeholder="Enter your username"
                                        value={formData.username}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <IoLockClosedOutline className="absolute top-1/2 left-3 transform -translate-y-1/2 text-white/40 text-lg" />
                                    <input
                                        id="password"
                                        name="password"
                                        type={isPasswordVisible ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        required
                                        className="input-glass pl-10"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={togglePasswordVisibility}
                                        className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                                    >
                                        {isPasswordVisible ? <IoEyeOffOutline /> : <IoEyeOutline />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full gradient-button flex items-center justify-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {loading ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    'Sign in'
                                )}
                            </button>
                        </form>

                        <div className="mt-6 text-center">
                            <p className="text-white/70">
                                Don&apos;t have an account?{' '}
                                <span className="text-white/50">
                                    Contact your manager to create one
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default EmployeeLogin;
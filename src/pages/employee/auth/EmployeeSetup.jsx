import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployeeSetupAccountThunk } from '../../../redux/features/user/userThunk';
import { toast } from 'react-toastify';
import {
    IoPersonOutline,
    IoLockClosedOutline,
    IoEyeOffOutline,
    IoEyeOutline
} from 'react-icons/io5';
import Navbar from '../../../components/Navbar';

function EmployeeSetup() {
    const [formData, setFormData] = useState({ username: '', password: '', confirmPassword: '' });
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const { loading, error, setupAccountSuccess } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) {
            toast.error('Invalid setup link');
            navigate('/employee/login');
        }
    }, [token, navigate]);

    useEffect(() => {
        if (setupAccountSuccess) {
            toast.success('Account setup successful! You can now login.');
            navigate('/employee/login');
        }
    }, [setupAccountSuccess, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const togglePasswordVisibility = () => {
        setIsPasswordVisible(!isPasswordVisible);
    };

    const toggleConfirmPasswordVisibility = () => {
        setIsConfirmPasswordVisible(!isConfirmPasswordVisible);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.username || !formData.password || !formData.confirmPassword) {
            toast.error('Please fill in all fields');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters long');
            return;
        }

        if (formData.username.length < 3) {
            toast.error('Username must be at least 3 characters long');
            return;
        }

        const result = await dispatch(fetchEmployeeSetupAccountThunk({
            token,
            username: formData.username,
            password: formData.password
        }));

        if (result.error) {
            toast.error(result.payload);
        }
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-500/20 rounded-full blur-3xl animate-float"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
                </div>

                <div className="max-w-md w-full space-y-8 relative z-10">
                    <div className="text-center animate-fade-in">
                        <h2 className="text-4xl font-bold gradient-text mb-2">Setup Account 🚀</h2>
                        <p className="text-white/70 text-lg">Create your username and password</p>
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
                                        required
                                        className="input-glass pl-10"
                                        placeholder="Choose a username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        minLength="3"
                                    />
                                </div>
                                <p className="text-white/60 text-xs mt-1">At least 3 characters</p>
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
                                        required
                                        className="input-glass pl-10"
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        minLength="6"
                                    />
                                    <button
                                        type="button"
                                        onClick={togglePasswordVisibility}
                                        className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                                    >
                                        {isPasswordVisible ? <IoEyeOffOutline /> : <IoEyeOutline />}
                                    </button>
                                </div>
                                <p className="text-white/60 text-xs mt-1">At least 6 characters</p>
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block text-sm font-medium text-white/90 mb-2">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <IoLockClosedOutline className="absolute top-1/2 left-3 transform -translate-y-1/2 text-white/40 text-lg" />
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={isConfirmPasswordVisible ? 'text' : 'password'}
                                        required
                                        className="input-glass pl-10"
                                        placeholder="Confirm your password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={toggleConfirmPasswordVisibility}
                                        className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                                    >
                                        {isConfirmPasswordVisible ? <IoEyeOffOutline /> : <IoEyeOutline />}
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
                                    'Setup Account'
                                )}
                            </button>
                        </form>

                    </div>
                </div>
            </div>
        </>
    );
}

export default EmployeeSetup;
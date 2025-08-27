import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOwnerCreateAccessCodeThunk, fetchOwnerValidateAccessCodeThunk } from '../../../redux/features/user/userThunk';
import { toast } from 'react-toastify';
import { IoPhonePortraitOutline } from 'react-icons/io5';
import Navbar from '../../../components/Navbar';

function OwnerLogin() {
    const [step, setStep] = useState(1);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [accessCode, setAccessCode] = useState(['', '', '', '', '', '']);
    const { loading, error, accessCodeSent } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handlePhoneSubmit = async (e) => {
        e.preventDefault();

        if (!phoneNumber.trim()) {
            toast.error('Please enter phone number');
            return;
        }

        const result = await dispatch(fetchOwnerCreateAccessCodeThunk({ phoneNumber }));

        if (result.error) {
            toast.error(result.payload);
        } else {
            toast.success('Access code sent to your phone!');
            setStep(2);
        }
    };

    const handleAccessCodeChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;

        const newAccessCode = [...accessCode];
        newAccessCode[index] = value.slice(0, 1);
        setAccessCode(newAccessCode);

        if (value && index < accessCode.length - 1) {
            const nextInput = document.getElementById(`access-code-${index + 1}`);
            if (nextInput) nextInput.focus();
        }

        if (!value && index > 0) {
            const prevInput = document.getElementById(`access-code-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleAccessCodeSubmit = async (e) => {
        e.preventDefault();

        const accessCodeString = accessCode.join('');
        if (accessCodeString.length !== 6) {
            toast.error('Please enter complete access code');
            return;
        }

        const result = await dispatch(fetchOwnerValidateAccessCodeThunk({
            phoneNumber,
            accessCode: accessCodeString
        }));

        if (result.error) {
            toast.error(result.payload);
        } else {
            toast.success('Login successful!');
            navigate('/owner/employees');
        }
    };

    const handleBackToPhone = () => {
        setStep(1);
        setAccessCode(['', '', '', '', '', '']);
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-float"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
                </div>

                <div className="max-w-md w-full space-y-8 relative z-10">
                    <div className="text-center animate-fade-in">
                        <h2 className="text-4xl font-bold gradient-text mb-2">Owner Login 👑</h2>
                        <p className="text-white/70 text-lg">
                            {step === 1 ? 'Enter your phone number to get access code' : 'Enter the access code sent to your phone'}
                        </p>
                    </div>

                    <div className="glass-card p-8 animate-slide-up glow-effect">
                        {step === 1 ? (
                            <form onSubmit={handlePhoneSubmit} className="space-y-6">
                                <div>
                                    <label htmlFor="phoneNumber" className="block text-sm font-medium text-white/90 mb-2">
                                        Phone Number
                                    </label>
                                    <div className="relative">
                                        <IoPhonePortraitOutline className="absolute top-1/2 left-3 transform -translate-y-1/2 text-white/40 text-lg" />
                                        <input
                                            id="phoneNumber"
                                            name="phoneNumber"
                                            type="tel"
                                            required
                                            className="input-glass pl-10"
                                            placeholder="Enter your phone number"
                                            value={phoneNumber}
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                        />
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
                                        'Send Access Code'
                                    )}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleAccessCodeSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-white/90 mb-4 text-center">
                                        Access Code
                                    </label>


                                    <div className="flex justify-center gap-3 mb-4">
                                        {accessCode.map((value, index) => (
                                            <input
                                                key={index}
                                                id={`access-code-${index}`}
                                                type="text"
                                                maxLength="1"
                                                className="input-glass text-center w-12 h-12 text-lg font-bold"
                                                value={value}
                                                onChange={(e) => handleAccessCodeChange(index, e.target.value)}
                                            />
                                        ))}
                                    </div>

                                    <p className="text-white/60 text-sm text-center">
                                        Access code sent to: {phoneNumber}
                                    </p>
                                </div>

                                <div className="space-y-4">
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
                                            'Verify & Login'
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleBackToPhone}
                                        className="w-full bg-white/10 hover:bg-white/20 text-white py-3 px-4 rounded-lg transition-colors"
                                    >
                                        Back to Phone Number
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default OwnerLogin;
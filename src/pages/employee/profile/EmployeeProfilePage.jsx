import { useEffect, useState } from 'react';
import EmployeeProfileLayout from '../../../layouts/employee/EmployeeProfileLayout';
import {
    IoPerson,
    IoLockClosed,
    IoCheckmarkCircle,
    IoMail,
    IoRefresh,
    IoSync,
    IoSave,
    IoKey,
    IoClose,
    IoShieldCheckmark,
    IoPeople,
    IoCall,
    IoLocation,
    IoEyeOffOutline,
    IoEyeOutline
} from 'react-icons/io5';
import api from '../../../config/axios';
import { toast } from 'react-toastify';

function EmployeeProfilePage() {
    const [activeTab, setActiveTab] = useState('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        username: '',
        phoneNumber: '',
        address: '',
        picture: '',
        role: 'employee'
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData({
            ...profileData,
            [name]: value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const updateData = {
                name: profileData.name,
                phoneNumber: profileData.phoneNumber,
                address: profileData.address,
                picture: profileData.picture
            };

            const response = await api.put("/employee/profile", updateData);

            if (response.data && response.data.success) {
                toast.success('Profile updated successfully!');
                localStorage.setItem('userName', profileData.name);
                if (profileData.picture) {
                    localStorage.setItem('userAvatar', profileData.picture);
                }
            } else {
                toast.error('Failed to update profile. Please try again.');
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error(error.response?.data?.error || 'Failed to update profile. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage({ type: '', text: '' });

        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            toast.error('Please fill in all password fields');
            setIsLoading(false);
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('New passwords do not match');
            setIsLoading(false);
            return;
        }

        if (passwordData.newPassword.length < 6) {
            toast.error('New password must be at least 6 characters long');
            setIsLoading(false);
            return;
        }

        try {
            const response = await api.put("/employee/profile/change-password", {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            if (response.data && response.data.success) {
                toast.success('Password changed successfully!');
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
                setShowCurrentPassword(false);
                setShowNewPassword(false);
                setShowConfirmPassword(false);
            } else {
                toast.error(response.data.message || 'Failed to change password. Please try again.');
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to change password. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile Info', icon: IoPerson, gradient: 'from-blue-500 to-purple-500' },
        { id: 'password', label: 'Security', icon: IoLockClosed, gradient: 'from-purple-500 to-pink-500' }
    ];

    const fetchEmployeeProfile = async () => {
        try {
            const response = await api.get("/employee/profile");
            if (response.data) {
                const userData = response.data;
                setProfileData({
                    name: userData.name || '',
                    email: userData.email || '',
                    username: userData.username || '',
                    phoneNumber: userData.phoneNumber || '',
                    address: userData.address || '',
                    picture: userData.picture || '',
                    role: userData.role || 'employee'
                });
            }
        } catch (error) {
            console.error("Error fetching employee profile:", error);
            toast.error('Failed to load profile data');
        }
    };

    useEffect(() => {
        fetchEmployeeProfile();
    }, []);

    return (
        <EmployeeProfileLayout>
            <div className="mb-12 text-center animate-fade-in">
                <h1 className="text-5xl font-bold text-white mb-4 gradient-text">
                    My Profile
                </h1>
                <p className="text-white/70 text-xl max-w-2xl mx-auto leading-relaxed">
                    Manage your personal information and account settings
                </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                <div className="xl:col-span-1">
                    <div className="glass-card p-8 animate-slide-up glow-effect">
                        <div className="text-center">
                            <div className="relative inline-block mb-6">
                                <div className="relative">
                                    {profileData.picture ? (
                                        <img
                                            src={profileData.picture}
                                            alt={profileData.name}
                                            className="w-32 h-32 rounded-2xl ring-4 ring-purple-400/50 mx-auto shadow-2xl object-cover"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'flex';
                                            }}
                                        />
                                    ) : null}
                                    <div
                                        className={`w-32 h-32 rounded-2xl ring-4 ring-purple-400/50 mx-auto shadow-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-4xl font-bold ${profileData.picture ? 'hidden' : 'flex'}`}
                                        style={{ display: profileData.picture ? 'none' : 'flex' }}
                                    >
                                        {profileData.name?.charAt(0)?.toUpperCase() || 'E'}
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-white">{profileData.name}</h3>
                                <p className="text-white/60">{profileData.email}</p>
                                <div className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                                    <IoPeople size={14} />
                                    Employee
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="xl:col-span-3">
                    <div className="glass-card rounded-3xl overflow-hidden animate-slide-up glow-effect shadow-2xl" style={{ animationDelay: '0.2s' }}>

                        <div className="flex bg-white/5 border-b border-white/20">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 px-8 py-6 text-sm font-medium transition-all duration-300 flex items-center justify-center space-x-3 relative group ${activeTab === tab.id
                                        ? 'text-white'
                                        : 'text-white/70 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${activeTab === tab.id
                                        ? `bg-gradient-to-r ${tab.gradient} shadow-lg`
                                        : 'bg-white/10 group-hover:bg-white/20'
                                        }`}>
                                        <tab.icon size={20} color="white" />
                                    </div>
                                    <span className="text-lg">{tab.label}</span>
                                    {activeTab === tab.id && (
                                        <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${tab.gradient} rounded-t-full`}></div>
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="p-10">
                            {activeTab === 'profile' && (
                                <form onSubmit={handleProfileSubmit} className="space-y-8 animate-fade-in">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <label htmlFor="name" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                                <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                                                    <IoPerson size={14} color="white" />
                                                </div>
                                                <span>Full Name</span>
                                            </label>
                                            <input
                                                id="name"
                                                name="name"
                                                type="text"
                                                value={profileData.name}
                                                onChange={handleProfileChange}
                                                className="input-glass h-14 text-lg"
                                                placeholder="Enter your full name"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="email" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                                <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                                                    <IoMail size={14} color="white" />
                                                </div>
                                                <span>Email Address</span>
                                            </label>
                                            <input
                                                id="email"
                                                name="email"
                                                type="email"
                                                value={profileData.email}
                                                className="input-glass h-14 text-lg opacity-60"
                                                placeholder="Email address"
                                                disabled
                                            />
                                            <p className="text-xs text-white/50">Email cannot be changed</p>
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="username" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                                <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                                                    <IoPerson size={14} color="white" />
                                                </div>
                                                <span>Username</span>
                                            </label>
                                            <input
                                                id="username"
                                                name="username"
                                                type="text"
                                                value={profileData.username}
                                                className="input-glass h-14 text-lg opacity-60"
                                                placeholder="Username"
                                                disabled
                                            />
                                            <p className="text-xs text-white/50">Username cannot be changed</p>
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="phoneNumber" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                                <div className="w-6 h-6 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                                                    <IoCall size={14} color="white" />
                                                </div>
                                                <span>Phone Number</span>
                                            </label>
                                            <input
                                                id="phoneNumber"
                                                name="phoneNumber"
                                                type="tel"
                                                value={profileData.phoneNumber}
                                                onChange={handleProfileChange}
                                                className="input-glass h-14 text-lg"
                                                placeholder="Enter your phone number"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label htmlFor="address" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                            <div className="w-6 h-6 bg-gradient-to-r from-teal-500 to-green-500 rounded-lg flex items-center justify-center">
                                                <IoLocation size={14} color="white" />
                                            </div>
                                            <span>Address</span>
                                        </label>
                                        <textarea
                                            id="address"
                                            name="address"
                                            rows={4}
                                            value={profileData.address}
                                            onChange={handleProfileChange}
                                            className="input-glass resize-none text-lg"
                                            placeholder="Enter your address..."
                                        />
                                    </div>

                                    <div className="flex justify-end space-x-4 pt-6 border-t border-white/20">
                                        <button
                                            type="button"
                                            className="glass-button flex items-center space-x-2 px-8 py-4 text-lg"
                                            onClick={() => fetchEmployeeProfile()}
                                        >
                                            <IoRefresh size={20} />
                                            <span>Reset</span>
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className={`gradient-button flex items-center space-x-2 px-8 py-4 text-lg shadow-2xl ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <IoSync size={20} className="animate-spin" />
                                                    <span>Updating...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <IoSave size={20} />
                                                    <span>Update Profile</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}


                            {activeTab === 'password' && (
                                <form onSubmit={handlePasswordSubmit} className="space-y-8 animate-fade-in">
                                    <div className="max-w-lg space-y-8">
                                        <div className="space-y-2">
                                            <label htmlFor="currentPassword" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                                <div className="w-6 h-6 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                                                    <IoLockClosed size={14} color="white" />
                                                </div>
                                                <span>Current Password</span>
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="currentPassword"
                                                    name="currentPassword"
                                                    type={showCurrentPassword ? 'text' : 'password'}
                                                    value={passwordData.currentPassword}
                                                    onChange={handlePasswordChange}
                                                    className="input-glass h-14 text-lg pr-12"
                                                    placeholder="Enter current password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                    className="absolute top-1/2 right-3 transform -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                                                >
                                                    {showCurrentPassword ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="newPassword" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                                <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                                                    <IoKey size={14} color="white" />
                                                </div>
                                                <span>New Password</span>
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="newPassword"
                                                    name="newPassword"
                                                    type={showNewPassword ? 'text' : 'password'}
                                                    value={passwordData.newPassword}
                                                    onChange={handlePasswordChange}
                                                    className="input-glass h-14 text-lg pr-12"
                                                    placeholder="Enter new password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                    className="absolute top-1/2 right-3 transform -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                                                >
                                                    {showNewPassword ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="confirmPassword" className="flex text-sm font-semibold text-white/90 mb-3 items-center space-x-2">
                                                <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg flex items-center justify-center">
                                                    <IoCheckmarkCircle size={14} color="white" />
                                                </div>
                                                <span>Confirm New Password</span>
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="confirmPassword"
                                                    name="confirmPassword"
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    value={passwordData.confirmPassword}
                                                    onChange={handlePasswordChange}
                                                    className="input-glass h-14 text-lg pr-12"
                                                    placeholder="Confirm new password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    className="absolute top-1/2 right-3 transform -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                                                >
                                                    {showConfirmPassword ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-300 px-6 py-4 rounded-2xl text-sm backdrop-blur-md">
                                            <p className="font-semibold mb-3 flex items-center space-x-2 text-lg">
                                                <div className="w-6 h-6 bg-blue-500/30 rounded-lg flex items-center justify-center">
                                                    <IoShieldCheckmark size={14} />
                                                </div>
                                                <span>Password Requirements:</span>
                                            </p>
                                            <ul className="text-sm space-y-2 text-blue-200 ml-8">
                                                <li className="flex items-center space-x-2">
                                                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                                                    <span>At least 6 characters long</span>
                                                </li>
                                                <li className="flex items-center space-x-2">
                                                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                                                    <span>Must be different from current password</span>
                                                </li>
                                                <li className="flex items-center space-x-2">
                                                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                                                    <span>Avoid using personal information</span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-4 pt-6 border-t border-white/20">
                                        <button
                                            type="button"
                                            className="glass-button flex items-center space-x-2 px-8 py-4 text-lg"
                                            onClick={() => {
                                                setPasswordData({
                                                    currentPassword: '',
                                                    newPassword: '',
                                                    confirmPassword: ''
                                                });
                                                setShowCurrentPassword(false);
                                                setShowNewPassword(false);
                                                setShowConfirmPassword(false);
                                            }}
                                        >
                                            <IoClose size={20} />
                                            <span>Clear</span>
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className={`gradient-button flex items-center space-x-2 px-8 py-4 text-lg shadow-2xl ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <IoSync size={20} className="animate-spin" />
                                                    <span>Changing...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <IoLockClosed size={20} />
                                                    <span>Change Password</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </EmployeeProfileLayout>
    );
}

export default EmployeeProfilePage;
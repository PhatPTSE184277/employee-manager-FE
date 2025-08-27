import { createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../config/axios';

export const fetchOwnerCreateAccessCodeThunk = createAsyncThunk(
    'user/fetchOwnerCreateAccessCode',
    async (phoneData, thunkAPI) => {
        console.log(phoneData);
        try {
            const res = await api.post(
                'owner/auth/create-access-code',
                phoneData
            );
            console.log(res.data);
            return res.data;
        } catch (error) {
            console.log(error.response.data);
            return thunkAPI.rejectWithValue(
                error.response?.data?.error.message ||
                    'Failed to create access code'
            );
        }
    }
);

export const fetchOwnerValidateAccessCodeThunk = createAsyncThunk(
    'user/fetchOwnerValidateAccessCode',
    async (accessData, thunkAPI) => {
        try {
            const res = await api.post(
                'owner/auth/validate-access-code',
                accessData
            );
            const { token } = res.data;

            localStorage.setItem('token', token);
            localStorage.setItem('role', 'owner');
            localStorage.setItem('phoneNumber', accessData.phoneNumber);

            return {
                token,
                role: 'owner',
                phoneNumber: accessData.phoneNumber
            };
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.error || 'Invalid access code'
            );
        }
    }
);

export const fetchEmployeeSetupAccountThunk = createAsyncThunk(
    'user/fetchEmployeeSetupAccount',
    async (setupData, thunkAPI) => {
        try {
            const res = await api.post(
                'employee/auth/setup-account',
                setupData
            );
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.error || 'Failed to setup account'
            );
        }
    }
);

export const fetchEmployeeLoginThunk = createAsyncThunk(
    'user/fetchEmployeeLogin',
    async (credentials, thunkAPI) => {
        try {
            const res = await api.post('employee/auth/login', credentials);
            const { token, user } = res.data;

            localStorage.setItem('token', token);
            localStorage.setItem('role', 'employee');
            localStorage.setItem('userId', user.id);
            localStorage.setItem('userName', user.name);
            localStorage.setItem('userEmail', user.email);

            return { token, user, role: 'employee' };
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.error || 'Login failed'
            );
        }
    }
);

export const fetchEmployeeProfileThunk = createAsyncThunk(
    'user/fetchEmployeeProfile',
    async (_, thunkAPI) => {
        try {
            const res = await api.get('employee/profile');
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.error || 'Failed to fetch profile'
            );
        }
    }
);

export const fetchUpdateEmployeeProfileThunk = createAsyncThunk(
    'user/fetchUpdateEmployeeProfile',
    async (profileData, thunkAPI) => {
        try {
            const res = await api.put('employee/profile', profileData);
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.error || 'Failed to update profile'
            );
        }
    }
);

export const fetchLoginThunk = createAsyncThunk(
    'user/fetchLogin',
    async (credentials, thunkAPI) => {
        try {
            const res = await api.post('user/login', credentials);
            console.log('Login response:', res);
            const token = res.data.data.token;
            console.log(token);
            localStorage.setItem('userId', res.data.data.user._id);
            localStorage.setItem('userName', res.data.data.user.name);
            localStorage.setItem('userAvatar', res.data.data.user.picture);
            localStorage.setItem('token', token);
            if (res.data.data.user.isAdmin === true) {
                localStorage.setItem('role', 'admin');
            } else if (res.data.data.user.isCoach === true) {
                localStorage.setItem('role', 'coach');
            } else {
                localStorage.setItem('role', 'user');
            }

            return res.data.data.user;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data.message);
        }
    }
);

export const fetchRegisterThunk = createAsyncThunk(
    'user/fetchRegister',
    async (userData, thunkAPI) => {
        try {
            const res = await api.post('user/register', userData);
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data.message);
        }
    }
);

export const fetchSendOTPThunk = createAsyncThunk(
    'user/fetchSendOTP',
    async (emailData, thunkAPI) => {
        try {
            const res = await api.post('auth/send-otp', emailData);
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data.message);
        }
    }
);

export const fetchVerifyOTPThunk = createAsyncThunk(
    'user/fetchVerifyOTP',
    async (otpData, thunkAPI) => {
        try {
            const res = await api.post('auth/check', otpData);
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data.message);
        }
    }
);

export const fetchForgetPasswordThunk = createAsyncThunk(
    'user/fetchForgetPassword',
    async (emailData, thunkAPI) => {
        try {
            const res = await api.post('auth/forgot-password', emailData);
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data.message);
        }
    }
);

export const fetchResetPasswordThunk = createAsyncThunk(
    'user/fetchResetPassword',
    async (resetData, thunkAPI) => {
        try {
            const res = await api.post('auth/reset-password', resetData);
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data.message);
        }
    }
);

export const fetchCheckResetOTPThunk = createAsyncThunk(
    'user/fetchCheckResetOTP',
    async (otpData, thunkAPI) => {
        try {
            const res = await api.post('auth/check-reset-otp', otpData);
            return res.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response?.data.message);
        }
    }
);

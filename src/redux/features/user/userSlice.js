import { createSlice } from "@reduxjs/toolkit";
import {
  fetchLoginThunk,
  fetchRegisterThunk,
  fetchVerifyOTPThunk,
  fetchForgetPasswordThunk,
  fetchResetPasswordThunk,
  fetchOwnerCreateAccessCodeThunk,
  fetchOwnerValidateAccessCodeThunk,
  fetchEmployeeSetupAccountThunk,
  fetchEmployeeLoginThunk,
  fetchEmployeeProfileThunk,
  fetchUpdateEmployeeProfileThunk,
} from "./userThunk";

const userSlice = createSlice({
  name: "user",
  initialState: {
    user: null,
    loading: false,
    error: null,
    isVerified: false,
    role: localStorage.getItem('role') || null,
    token: localStorage.getItem('token') || null,
    accessCodeSent: false,
    setupAccountSuccess: false,
  },
  reducers: {
    logoutUser: (state) => {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("phoneNumber");
      state.user = null;
      state.isVerified = false;
      state.role = null;
      state.token = null;
      state.accessCodeSent = false;
      state.setupAccountSuccess = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetAccessCodeSent: (state) => {
      state.accessCodeSent = false;
    },
    resetSetupAccountSuccess: (state) => {
      state.setupAccountSuccess = false;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOwnerCreateAccessCodeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOwnerCreateAccessCodeThunk.fulfilled, (state) => {
        state.loading = false;
        state.accessCodeSent = true;
      })
      .addCase(fetchOwnerCreateAccessCodeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOwnerValidateAccessCodeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOwnerValidateAccessCodeThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.role = 'owner';
        state.token = action.payload.token;
        state.isVerified = true;
      })
      .addCase(fetchOwnerValidateAccessCodeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEmployeeSetupAccountThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeSetupAccountThunk.fulfilled, (state) => {
        state.loading = false;
        state.setupAccountSuccess = true;
      })
      .addCase(fetchEmployeeSetupAccountThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEmployeeLoginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeLoginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.role = 'employee';
        state.token = action.payload.token;
        state.isVerified = true;
      })
      .addCase(fetchEmployeeLoginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEmployeeProfileThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = { ...state.user, ...action.payload };
      })
      .addCase(fetchEmployeeProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUpdateEmployeeProfileThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUpdateEmployeeProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = { ...state.user, ...action.payload };
      })
      .addCase(fetchUpdateEmployeeProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchLoginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLoginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isVerified = action.payload.status;
      })
      .addCase(fetchLoginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchRegisterThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRegisterThunk.fulfilled, (state) => {
        state.loading = false;
        state.isVerified = false;
      })
      .addCase(fetchRegisterThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchVerifyOTPThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVerifyOTPThunk.fulfilled, (state) => {
        state.loading = false;
        state.isVerified = true;
      })
      .addCase(fetchVerifyOTPThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchForgetPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchForgetPasswordThunk.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchForgetPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchResetPasswordThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchResetPasswordThunk.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchResetPasswordThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logoutUser, clearError, resetAccessCodeSent, resetSetupAccountSuccess } = userSlice.actions;

export default userSlice.reducer;
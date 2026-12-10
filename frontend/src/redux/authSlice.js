import { createSlice } from '@reduxjs/toolkit';

const getSavedUser = () => {
  try {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const initialState = {
  user: getSavedUser(),
  accessToken: localStorage.getItem('accessToken') || null,
  loading: false,
  profileLoading: false,
  passwordLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    loginRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.error = null;
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    registerRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.error = null;
    },
    registerFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    fetchProfileRequest: (state) => {
      state.profileLoading = true;
      state.error = null;
    },
    fetchProfileSuccess: (state, action) => {
      state.profileLoading = false;
      state.user = action.payload;
    },
    fetchProfileFailure: (state, action) => {
      state.profileLoading = false;
      state.error = action.payload;
    },

    updateProfileRequest: (state) => {
      state.profileLoading = true;
      state.error = null;
    },
    updateProfileSuccess: (state, action) => {
      state.profileLoading = false;
      state.user = action.payload;
    },
    updateProfileFailure: (state, action) => {
      state.profileLoading = false;
      state.error = action.payload;
    },

    changePasswordRequest: (state) => {
      state.passwordLoading = true;
      state.error = null;
    },
    changePasswordSuccess: (state, action) => {
      state.passwordLoading = false;
      if (action.payload) {
        state.user = action.payload;
      } else if (state.user) {
        state.user.isTemporaryPassword = false;
        state.user.tempPasswordExpires = null;
      }
    },
    changePasswordFailure: (state, action) => {
      state.passwordLoading = false;
      state.error = action.payload;
    },

    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.loading = false;
      state.error = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },
});

export const {
  loginRequest,
  loginSuccess,
  loginFailure,
  registerRequest,
  registerSuccess,
  registerFailure,
  fetchProfileRequest,
  fetchProfileSuccess,
  fetchProfileFailure,
  updateProfileRequest,
  updateProfileSuccess,
  updateProfileFailure,
  changePasswordRequest,
  changePasswordSuccess,
  changePasswordFailure,
  logout,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;

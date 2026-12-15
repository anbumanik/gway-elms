import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  ChangePasswordValues,
  ForgotPasswordValues,
  LoginValues,
  RegisterValues,
  UpdateProfileValues,
  User,
} from '../types';

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  profileLoading: boolean;
  passwordLoading: boolean;
  forgotPasswordLoading: boolean;
  error: string | null;
}

const getSavedUser = (): User | null => {
  try {
    const saved = localStorage.getItem('user');
    return saved ? (JSON.parse(saved) as User) : null;
  } catch {
    return null;
  }
};

const initialState: AuthState = {
  user: getSavedUser(),
  accessToken: localStorage.getItem('accessToken') || null,
  loading: false,
  profileLoading: false,
  passwordLoading: false,
  forgotPasswordLoading: false,
  error: null,
};

export interface LoginRequestPayload {
  values: LoginValues;
  onSuccess?: () => void;
}

export interface RegisterRequestPayload {
  values: RegisterValues;
  onSuccess?: () => void;
}

export interface UpdateProfileRequestPayload {
  values: UpdateProfileValues;
  onSuccess?: () => void;
}

export interface ChangePasswordRequestPayload {
  values: ChangePasswordValues;
  onSuccess?: () => void;
}

export interface ForgotPasswordRequestPayload {
  values: ForgotPasswordValues;
  onSuccess?: () => void;
}

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    loginRequest: (state, _action: PayloadAction<LoginRequestPayload>) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (
      state,
      action: PayloadAction<{ user: User; accessToken: string }>,
    ) => {
      state.loading = false;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    forgotPasswordRequest: (
      state,
      _action: PayloadAction<ForgotPasswordRequestPayload>,
    ) => {
      state.forgotPasswordLoading = true;
      state.error = null;
    },
    forgotPasswordSuccess: (state) => {
      state.forgotPasswordLoading = false;
    },
    forgotPasswordFailure: (state, action: PayloadAction<string>) => {
      state.forgotPasswordLoading = false;
      state.error = action.payload;
    },

    registerRequest: (
      state,
      _action: PayloadAction<RegisterRequestPayload>,
    ) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (
      state,
      action: PayloadAction<{ user: User; accessToken: string }>,
    ) => {
      state.loading = false;
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.error = null;
    },
    registerFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    fetchProfileRequest: (state) => {
      state.profileLoading = true;
      state.error = null;
    },
    fetchProfileSuccess: (state, action: PayloadAction<User>) => {
      state.profileLoading = false;
      state.user = action.payload;
    },
    fetchProfileFailure: (state, action: PayloadAction<string>) => {
      state.profileLoading = false;
      state.error = action.payload;
    },

    updateProfileRequest: (
      state,
      _action: PayloadAction<UpdateProfileRequestPayload>,
    ) => {
      state.profileLoading = true;
      state.error = null;
    },
    updateProfileSuccess: (state, action: PayloadAction<User>) => {
      state.profileLoading = false;
      state.user = action.payload;
    },
    updateProfileFailure: (state, action: PayloadAction<string>) => {
      state.profileLoading = false;
      state.error = action.payload;
    },

    changePasswordRequest: (
      state,
      _action: PayloadAction<ChangePasswordRequestPayload>,
    ) => {
      state.passwordLoading = true;
      state.error = null;
    },
    changePasswordSuccess: (state, action: PayloadAction<User | null>) => {
      state.passwordLoading = false;
      if (action.payload) {
        state.user = action.payload;
      } else if (state.user) {
        state.user.isTemporaryPassword = false;
        state.user.tempPasswordExpires = null;
      }
    },
    changePasswordFailure: (state, action: PayloadAction<string>) => {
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
  forgotPasswordRequest,
  forgotPasswordSuccess,
  forgotPasswordFailure,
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

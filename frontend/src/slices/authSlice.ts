import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import {
  activateUserAccount,
  getMeRequest,
  loginRequest,
  resetUserPassword,
} from "../services/api.service.tsx";
import type { ILoginData } from "../models/interfaces/ILogin/ILoginData.ts";
import type { IUser } from "../models/interfaces/IUser/IUser.ts";
import { getErrorMessage, getErrorStatus } from "../utils/mapError.ts";

type AuthState = {
  me: IUser | null;
  token: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
};

const initialAuthState: AuthState = {
  me: null,
  token: localStorage.getItem("token"),
  refreshToken: localStorage.getItem("refreshToken"),
  loading: false,
  error: null,
};

export const login = createAsyncThunk<
  { accessToken: string; refreshToken: string },
  ILoginData,
  { rejectValue: string }
>("auth/login", async (data: ILoginData, { rejectWithValue }) => {
  try {
    const response = await loginRequest(data);

    if (!response.accessToken) {
      return rejectWithValue("No token returned from server");
    }

    localStorage.setItem("token", response.accessToken);
    if (response.refreshToken) {
      localStorage.setItem("refreshToken", response.refreshToken);
    }

    return {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, "Incorrect login or password"));
  }
});

export const fetchMe = createAsyncThunk<
  IUser,
  void,
  { rejectValue: { message: string; statusCode?: number } }
>("auth/fetchMe", async (_, { rejectWithValue }) => {
  try {
    return await getMeRequest();
  } catch (error) {
    return rejectWithValue({
      message: getErrorMessage(error, "Failed to load user profile"),
      statusCode: getErrorStatus(error),
    });
  }
});

export const activateAccount = createAsyncThunk<
  void,
  { token: string; password: string },
  { rejectValue: string }
>("auth/activateAccount", async ({ token, password }, { rejectWithValue }) => {
  try {
    await activateUserAccount({ token, password });
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error, "Failed to activate account"));
  }
});

export const resetPassword = createAsyncThunk<
  void,
  { token: string; password: string },
  { rejectValue: string }
>("auth/resetPassword", async ({ token, password }, { rejectWithValue }) => {
  try {
    await resetUserPassword({ token, password });
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error, "Failed to reset password"));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuthState,
  reducers: {
    setTokens(
      state,
      action: PayloadAction<{ accessToken: string; refreshToken?: string }>
    ) {
      state.token = action.payload.accessToken;
      localStorage.setItem("token", action.payload.accessToken);
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
        localStorage.setItem("refreshToken", action.payload.refreshToken);
      }
    },
    logout(state) {
      state.token = null;
      state.refreshToken = null;
      state.me = null;
      state.error = null;
      state.loading = false;
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
    },
    resetAuthState(state) {
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        login.fulfilled,
        (
          state,
          action: PayloadAction<{ accessToken: string; refreshToken: string }>
        ) => {
          state.loading = false;
          state.token = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
        }
      )
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Incorrect login or password";
      })

      .addCase(fetchMe.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMe.fulfilled, (state, action: PayloadAction<IUser>) => {
        state.loading = false;
        state.error = null;
        state.me = action.payload;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.loading = false;
        const statusCode = action.payload?.statusCode;
        if (statusCode === 401 || statusCode === 403) {
          state.token = null;
          state.refreshToken = null;
          state.me = null;
          localStorage.removeItem("token");
          localStorage.removeItem("refreshToken");
        }
        state.error = action.payload?.message ?? "Failed to load user profile";
      })

      .addCase(activateAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(activateAccount.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(activateAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to activate account";
      })

      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to reset password";
      });
  },
});

export const { setTokens, logout, resetAuthState } = authSlice.actions;
export const authActions = {
  ...authSlice.actions,
  login,
  fetchMe,
  activateAccount,
  resetPassword,
};
export default authSlice;
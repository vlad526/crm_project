import { baseUrl } from "../../components/res_constants/info.ts";
import { store } from "../../components/store/store.ts";
import { authActions } from "../../slices/authSlice.ts";
import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  const isPublicRoute =
    config.url?.includes("/auth/activate") ||
    config.url?.includes("/auth/recovery") ||
    config.url?.includes("/auth/refresh");

  if (token && !isPublicRoute) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshPromise: Promise<string> | null = null;

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const responseData = error.response?.data;

    const isAuthEndpoint =
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/refresh") ||
      originalRequest?.url?.includes("/auth/activate") ||
      originalRequest?.url?.includes("/auth/recovery");

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      const storedRefreshToken = localStorage.getItem("refreshToken");

      if (storedRefreshToken) {
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${baseUrl}/auth/refresh`, {
                refreshToken: storedRefreshToken,
              })
              .then((res) => {
                const { accessToken, refreshToken } = res.data;
                localStorage.setItem("token", accessToken);
                if (refreshToken) {
                  localStorage.setItem("refreshToken", refreshToken);
                }
                return accessToken;
              })
              .finally(() => {
                refreshPromise = null;
              });
          }

          const newAccessToken = await refreshPromise;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest);
        } catch {
          store.dispatch(authActions.logout());
          if (window.location.pathname !== "/login") {
            window.location.href = "/login";
          }
          return Promise.reject("Session expired");
        }
      }
    }

    const serverMessage =
      responseData?.messages && Array.isArray(responseData.messages)
        ? responseData.messages[0]
        : responseData?.message;

    const message =
      serverMessage ||
      (status === 401 || status === 403
        ? "Incorrect login or password"
        : error.message);

    if (status === 401 && window.location.pathname !== "/login") {
      store.dispatch(authActions.logout());
      window.location.href = "/login";
      return Promise.reject("Session expired");
    }

    return Promise.reject({
      message: message,
      statusCode: status,
      error: responseData?.error || "Error",
    });
  }
);
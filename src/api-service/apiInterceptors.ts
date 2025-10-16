import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import { toast } from "react-hot-toast";
import { API_URLS } from "@/constants/apiUrls";
import { getAuthTokens, clearAuthTokens, setAuthTokens } from "@/utils/cookies";
import { ACCESS_TOKEN } from "@/constants/appConstants";

// Create axios instance
export const axiosInstance: AxiosInstance = axios.create({
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (error?: any) => void;
}> = [];

// Process failed requests queue
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });

  failedQueue = [];
};

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Only add token if we're on the client side
    if (typeof window !== "undefined") {
      let { accessToken } = getAuthTokens();
      if (!accessToken) {
        accessToken = localStorage.getItem(ACCESS_TOKEN) || "";
      }

      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue the request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return axiosInstance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { refreshToken } = getAuthTokens();

        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        // Call refresh token endpoint
        const refreshResponse = await axios.post(
          `${process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8080/"}${API_URLS.GET_REFRESH_TOKEN_URL}`,
          { refreshToken },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          refreshResponse.data;

        if (newAccessToken && newRefreshToken) {
          // Update tokens in cookies
          setAuthTokens(newAccessToken, newRefreshToken);

          // Update the original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          }

          // Process queued requests
          processQueue(null, newAccessToken);

          // Retry the original request
          return axiosInstance(originalRequest);
        } else {
          throw new Error("Invalid refresh response");
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        processQueue(refreshError, null);
        clearAuthTokens();

        // Only show error and redirect on client side
        if (typeof window !== "undefined") {
          toast.error("Session expired. Please log in again.");

          // Redirect to login page
          window.location.href = "/login";
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle other error status codes
    if (error.response?.status) {
      const status = error.response.status;

      switch (status) {
        case 400:
          toast.error("Bad request. Please check your input and try again.");
          break;
        case 403:
          toast.error(
            "Access forbidden. You don't have permission to perform this action."
          );
          break;
        case 404:
          toast.error(
            "Resource not found. Please check the URL and try again."
          );
          break;
        case 422:
          toast.error("Validation error. Please check your input data.");
          break;
        case 500:
          toast.error("Internal server error. Please try again later.");
          break;
        case 502:
          toast.error("Bad gateway. Please try again later.");
          break;
        case 503:
          toast.error("Service unavailable. Please try again later.");
          break;
        default:
          if (status >= 400) {
            toast.error("An error occurred. Please try again later.");
          }
      }
    } else if (error.code === "NETWORK_ERROR" || !error.response) {
      toast.error("Network error. Please check your connection and try again.");
    }

    return Promise.reject(error);
  }
);

// Export the configured axios instance
export default axiosInstance;

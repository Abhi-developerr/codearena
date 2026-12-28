
import axios from "axios";
import {
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
} from "./authSession";

const baseURL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const accessToken = readAuthSession()?.accessToken;

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

let refreshRequest;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      // Server returned an HTTP error.
      console.error(
        "API error:",
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      // Request sent, but no response received.
      console.error("Backend is not responding.");
    }

    const originalRequest = error.config;
    const isAuthEndpoint = /\/users\/(login|refresh|logout)$/.test(
      originalRequest?.url ?? ""
    );

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.skipAuthRefresh &&
      !isAuthEndpoint
    ) {
      const currentSession = readAuthSession();

      if (!currentSession?.refreshToken) {
        clearAuthSession();
        window.dispatchEvent(new Event("codearena:session-expired"));
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        if (!refreshRequest) {
          refreshRequest = axios
            .post(`${baseURL}/users/refresh`, {
              refreshToken: currentSession.refreshToken,
            })
            .then(({ data }) => {
              const nextSession = {
                ...currentSession,
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
              };

              saveAuthSession(nextSession);
              return nextSession;
            })
            .finally(() => {
              refreshRequest = null;
            });
        }

        const nextSession = await refreshRequest;
        originalRequest.headers.Authorization = `Bearer ${nextSession.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearAuthSession();
        window.dispatchEvent(new Event("codearena:session-expired"));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

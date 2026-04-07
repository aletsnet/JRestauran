import { create } from "zustand";
import axios from "axios";

const DEFAULT_API_URL = "http://localhost:8080";

interface ApiConfigState {
  apiUrl: string;
  setApiUrl: (url: string) => void;
  getApi: () => ReturnType<typeof axios.create>;
}

export const useApiConfigStore = create<ApiConfigState>((set, get) => ({
  apiUrl: localStorage.getItem("apiUrl") || DEFAULT_API_URL,

  setApiUrl: (url: string) => {
    set({ apiUrl: url });
  },

  getApi: () => {
    const apiUrl = get().apiUrl;
    const api = axios.create({
      baseURL: apiUrl,
      headers: {
        "Content-Type": "application/json",
      },
    });

    api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/";
        }
        return Promise.reject(error);
      }
    );

    return api;
  },
}));

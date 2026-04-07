import axios from "axios";

const DEFAULT_API_URL = "http://localhost:8080";

const getApiInstance = () => {
  const apiUrl = localStorage.getItem("apiUrl") || DEFAULT_API_URL;
  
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
};

export const api = getApiInstance();

export interface LoginRequest {
  usuario: string;
  contrasena: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  mensaje?: string;
  error?: string;
}

export const authApi = {
  login: (data: LoginRequest) => api.post<LoginResponse>("/auth/login", data),
  register: (data: LoginRequest) => api.post<LoginResponse>("/auth/register", data),
};

export interface TableResponse {
  success: boolean;
  data?: any[];
  mensaje?: string;
  error?: string;
}

export const dataApi = {
  getTablas: () => api.get<string[]>("/tablas"),
  getTableData: (tabla: string) => api.get<TableResponse>(`/tablas/${tabla}`),
  insert: (tabla: string, data: Record<string, any>) =>
    api.post<TableResponse>("/insert", { tabla, data }),
  update: (tabla: string, id: number, data: Record<string, any>) =>
    api.put<TableResponse>("/update", { tabla, id, data }),
};

export const setAuthToken = (token: string) => {
  localStorage.setItem("token", token);
};

export const clearAuthToken = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getStoredToken = () => localStorage.getItem("token");

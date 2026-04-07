import { create } from "zustand";
import { authApi, setAuthToken, clearAuthToken, dataApi, getStoredToken } from "../lib/api";
import Swal from "sweetalert2";

interface User {
  id: number;
  usuario: string;
  role?: "ADMIN" | "CASHIER" | "SUPERVISOR";
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (usuario: string, contrasena: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  checkAuth: () => {
    const token = getStoredToken();
    const storedUser = localStorage.getItem("user");
    if (token && storedUser) {
      set({ user: JSON.parse(storedUser), isAuthenticated: true, isLoading: false });
    } else {
      set({ isLoading: false });
    }
  },

  login: async (usuario: string, contrasena: string) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login({ usuario, contrasena });
      if (response.data.success && response.data.token) {
        const user: User = { id: 1, usuario, role: "CASHIER" };
        setAuthToken(response.data.token);
        localStorage.setItem("user", JSON.stringify(user));
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        throw new Error(response.data.error || "Credenciales inválidas");
      }
    } catch (error: any) {
      set({ isLoading: false });
      Swal.fire({
        icon: "error",
        title: "Error de autenticación",
        text: error.response?.data?.error || error.message || "Credenciales inválidas",
      });
      throw error;
    }
  },

  logout: () => {
    clearAuthToken();
    set({ user: null, isAuthenticated: false });
  },
}));

export interface Producto {
  id?: number;
  nombre: string;
  precio: number;
  categoria?: string;
  sku?: string;
  activo?: boolean;
}

export interface Venta {
  id?: number;
  fecha?: string;
  total: number;
  productos?: Producto[];
}

interface DataState {
  productos: Producto[];
  isLoading: boolean;
  error: string | null;
  fetchProductos: () => Promise<void>;
  addProducto: (producto: Omit<Producto, "id">) => Promise<void>;
  updateProducto: (id: number, producto: Partial<Producto>) => Promise<void>;
  deleteProducto: (id: number) => Promise<void>;
}

export const useDataStore = create<DataState>((set, get) => ({
  productos: [],
  isLoading: false,
  error: null,

  fetchProductos: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await dataApi.getTableData("productos");
      if (response.data.success && response.data.data) {
        set({ productos: response.data.data, isLoading: false });
      } else {
        set({ productos: [], isLoading: false });
      }
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron cargar los productos",
      });
    }
  },

  addProducto: async (producto) => {
    try {
      await dataApi.insert("productos", producto);
      await get().fetchProductos();
      Swal.fire({
        icon: "success",
        title: "Éxito",
        text: "Producto agregado correctamente",
        timer: 1500,
      });
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.error || "No se pudo agregar el producto",
      });
    }
  },

  updateProducto: async (id, producto) => {
    try {
      await dataApi.update("productos", id, producto);
      await get().fetchProductos();
      Swal.fire({
        icon: "success",
        title: "Éxito",
        text: "Producto actualizado correctamente",
        timer: 1500,
      });
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.error || "No se pudo actualizar el producto",
      });
    }
  },

  deleteProducto: async (id) => {
    try {
      await Swal.fire({
        title: "¿Eliminar producto?",
        text: "Esta acción no se puede deshacer",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Sí, eliminar",
      }).then(async (result) => {
        if (result.isConfirmed) {
          await dataApi.update("productos", id, { activo: 0 });
          await get().fetchProductos();
          Swal.fire("Eliminado", "Producto eliminado", "success");
        }
      });
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo eliminar el producto",
      });
    }
  },
}));

interface VentasState {
  ventas: any[];
  isLoading: boolean;
  fetchVentas: () => Promise<void>;
  addVenta: (venta: any) => Promise<void>;
}

export const useVentasStore = create<VentasState>((set, get) => ({
  ventas: [],
  isLoading: false,

  fetchVentas: async () => {
    set({ isLoading: true });
    try {
      const response = await dataApi.getTableData("ventas");
      if (response.data.success && response.data.data) {
        set({ ventas: response.data.data, isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  addVenta: async (venta) => {
    try {
      await dataApi.insert("ventas", venta);
      await get().fetchVentas();
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo registrar la venta",
      });
    }
  },
}));

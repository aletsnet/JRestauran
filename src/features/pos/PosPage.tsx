import { useEffect, useState } from "react";
import { dataApi } from "../../lib/api";
import Swal from "sweetalert2";

interface PosPageProps {
  user: string;
  onLogout: () => void;
  onNavigateCatalog: () => void;
  onNavigateHistory: () => void;
}

interface CartItem {
  id: string;
  producto_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  iva: number;
  categoria_id: number;
  sku: string;
  barcode: string;
  activo: number;
}

export default function PosPage({ user, onLogout, onNavigateCatalog, onNavigateHistory }: PosPageProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        dataApi.getTableData("categorias"),
        dataApi.getTableData("productos"),
      ]);
      if (catRes.data.success) setCategorias(catRes.data.data || []);
      if (prodRes.data.success) setProductos(prodRes.data.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = (product: Producto) => {
    const existing = cart.find(item => item.producto_id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.producto_id === product.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        id: crypto.randomUUID(),
        producto_id: product.id,
        nombre: product.nombre,
        precio: product.precio,
        cantidad: 1,
      }]);
    }
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        const newQty = item.cantidad + delta;
        return newQty > 0 ? { ...item, cantidad: newQty } : item;
      }
      return item;
    }).filter(item => item.cantidad > 0));
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  const filteredProducts = productos.filter(p => {
    if (p.activo !== 1) return false;
    const matchesSearch = p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = !selectedCategory || p.categoria_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;

    try {
      const ventaRes = await dataApi.insert("ventas", {
        usuario: user,
        subtotal,
        iva,
        total,
        status: "COMPLETED",
      });

      if (ventaRes.data.success && ventaRes.data.data) {
        const ventaId = ventaRes.data.data[0];

        for (const item of cart) {
          await dataApi.insert("ventas_items", {
            venta_id: ventaId,
            producto_id: item.producto_id,
            nombre: item.nombre,
            precio: item.precio,
            cantidad: item.cantidad,
            total: item.precio * item.cantidad,
          });
        }

        await dataApi.insert("pagos", {
          venta_id: ventaId,
          metodo: "EFECTIVO",
          monto: total,
        });

        setCart([]);
        Swal.fire({
          icon: "success",
          title: "Venta completada",
          text: `Total: $${total.toFixed(2)}`,
          timer: 2000,
        });
      }
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.error || "No se pudo completar la venta",
      });
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Categories Sidebar */}
      <aside className="w-24 bg-white border-r border-slate-200 flex flex-col items-center py-6 gap-6">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">MX</div>
        <div className="flex flex-col gap-4 text-[10px] items-center text-slate-400 font-medium tracking-wider uppercase overflow-y-auto pb-6">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`flex flex-col items-center gap-1 transition-all ${!selectedCategory ? "text-blue-600 font-bold" : ""}`}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${!selectedCategory ? "bg-blue-50 shadow-sm" : "bg-slate-50"}`}>📦</div>
            Todo
          </button>
          {categorias.filter(c => c.activo).map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex flex-col items-center gap-1 transition-all ${selectedCategory === cat.id ? "text-blue-600 font-bold" : ""}`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${selectedCategory === cat.id ? "bg-blue-50 shadow-sm" : "bg-slate-50"}`}>
                {cat.icono || "📁"}
              </div>
              <span className="max-w-[70px] truncate text-center leading-tight">{cat.nombre}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-6 space-y-6 overflow-hidden">
        <header className="flex justify-between items-center">
          <div className="flex-1 max-w-xl">
            <h1 className="text-2xl font-bold text-slate-900">Ventas</h1>
            <div className="mt-2 relative">
              <input
                type="text"
                placeholder="Buscar por nombre o SKU..."
                className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="absolute right-4 top-3 text-slate-300">🔍</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onNavigateCatalog}
              className="text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest px-4 py-2 bg-slate-50 rounded-lg"
            >
              📦 Inventario
            </button>
            <button
              onClick={onNavigateHistory}
              className="text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest px-4 py-2 bg-slate-50 rounded-lg"
            >
              📜 Historial
            </button>
            <div className="text-right">
              <div className="text-sm font-semibold">{user}</div>
              <button onClick={onLogout} className="text-xs text-red-500 font-bold hover:underline">Salir</button>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200" />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map(p => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="bg-white p-4 rounded-2xl border border-slate-200 text-left hover:border-blue-500 hover:shadow-md transition-all active:scale-95 group"
                >
                  <div className="text-sm font-bold text-slate-900 line-clamp-2">{p.nombre}</div>
                  <div className="mt-2 text-lg font-black text-blue-600">${p.precio.toFixed(2)}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{p.sku || "Sin SKU"}</div>
                </button>
              ))}
              {filteredProducts.length === 0 && (
                <div className="col-span-full py-20 text-center text-slate-400">
                  No hay productos disponibles
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Cart Sidebar */}
      <aside className="w-96 bg-white border-l border-slate-200 flex flex-col shadow-xl overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold">Carrito ({cart.length})</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="flex flex-col gap-2 border-b border-slate-50 pb-4">
              <div className="flex justify-between items-start">
                <div className="text-sm font-semibold">{item.nombre}</div>
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors"
                >
                  ✕
                </button>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="w-6 h-6 rounded-md border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="text-sm font-bold w-4 text-center">{item.cantidad}</span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="w-6 h-6 rounded-md border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>
                <div className="text-sm font-bold">${(item.precio * item.cantidad).toFixed(2)}</div>
              </div>
            </div>
          ))}
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2">
              <span className="text-4xl">🛒</span>
              <p>El carrito está vacío</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 space-y-4 border-t border-slate-200">
          <div className="flex justify-between">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-semibold">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">IVA (16%)</span>
            <span className="font-semibold">${iva.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-2xl font-black">
            <span>Total</span>
            <span className="text-blue-600">${total.toFixed(2)}</span>
          </div>
          <button
            onClick={handleCompleteSale}
            disabled={cart.length === 0}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            Cobrar ${total.toFixed(2)}
          </button>
          {cart.length > 0 && (
            <button
              onClick={() => setCart([])}
              className="w-full text-xs text-slate-400 hover:text-red-500 font-bold py-2 transition-colors"
            >
              Vaciar carrito
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

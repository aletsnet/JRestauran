import { useState, useEffect } from "react";
import { dataApi } from "../../lib/api";
import Swal from "sweetalert2";

interface CatalogPageProps {
  onBack: () => void;
}

interface Producto {
  id?: number;
  nombre: string;
  categoria_id?: number;
  precio: number;
  iva: number;
  sku?: string;
  barcode?: string;
  activo: number;
}

interface Categoria {
  id?: number;
  nombre: string;
  icono: string;
  activo: number;
  orden: number;
}

export default function CatalogPage({ onBack }: CatalogPageProps) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Producto>>({
    nombre: "",
    categoria_id: undefined,
    precio: 0,
    iva: 16,
    sku: "",
    barcode: "",
    activo: 1,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        dataApi.getTableData("productos"),
        dataApi.getTableData("categorias"),
      ]);
      if (prodRes.data.success) setProductos(prodRes.data.data || []);
      if (catRes.data.success) setCategorias(catRes.data.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProductos = productos.filter(p => {
    const matchesSearch = p.nombre.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "active" && p.activo === 1) ||
      (statusFilter === "inactive" && p.activo === 0);
    return matchesSearch && matchesStatus;
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentProduct.id) {
        await dataApi.update("productos", currentProduct.id, currentProduct);
        Swal.fire({ icon: "success", title: "Producto actualizado", timer: 1500 });
      } else {
        await dataApi.insert("productos", currentProduct);
        Swal.fire({ icon: "success", title: "Producto creado", timer: 1500 });
      }
      setIsEditing(false);
      setCurrentProduct({ nombre: "", categoria_id: undefined, precio: 0, iva: 16, sku: "", barcode: "", activo: 1 });
      loadData();
    } catch (error: any) {
      Swal.fire({ icon: "error", title: "Error", text: error.response?.data?.error || "No se pudo guardar" });
    }
  };

  const handleEdit = (product: Producto) => {
    setCurrentProduct(product);
    setIsEditing(true);
  };

  const handleDelete = async (id: number) => {
    const confirm = await Swal.fire({
      title: "¿Eliminar producto?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
    });
    if (confirm.isConfirmed) {
      try {
        await dataApi.update("productos", id, { activo: 0 });
        loadData();
        Swal.fire("Eliminado", "Producto eliminado", "success");
      } catch {
        Swal.fire("Error", "No se pudo eliminar", "error");
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full transition-colors">←</button>
          <h1 className="text-xl font-bold text-slate-800">Catálogo de Productos</h1>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => {
              setCurrentProduct({ nombre: "", categoria_id: undefined, precio: 0, iva: 16, sku: "", barcode: "", activo: 1 });
              setIsEditing(true);
            }}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-md active:scale-95"
          >
            + Nuevo Producto
          </button>
        </div>
      </header>

      <div className="flex-1 p-8 overflow-hidden flex gap-8">
        <div className="flex-1 bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-50 flex gap-4">
            <input
              type="text"
              placeholder="Buscar por nombre o SKU..."
              className="flex-1 bg-slate-50 border-none rounded-2xl px-6 py-3 text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="flex bg-slate-50 p-1 rounded-2xl gap-1">
              {(["all", "active", "inactive"] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === status ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {status === "all" ? "Todos" : status === "active" ? "Activos" : "Inactivos"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-slate-50/50 sticky top-0 backdrop-blur-sm">
                  <tr className="text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Producto</th>
                    <th className="px-6 py-4">SKU</th>
                    <th className="px-6 py-4">Precio</th>
                    <th className="px-6 py-4">IVA</th>
                    <th className="px-6 py-4">Estado</th>
                    <th className="px-6 py-4">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredProductos.map(product => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-700">{product.nombre}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs text-slate-400 font-mono">{product.sku || "N/A"}</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-700">${product.precio.toFixed(2)}</td>
                      <td className="px-6 py-4 text-xs text-slate-500">{(product.iva * 100).toFixed(0)}%</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${
                          (product.activo as number) === 1 ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                        }`}>
                          {(product.activo as number) === 1 ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => handleEdit(product)} className="text-blue-600 hover:text-blue-700 font-bold text-xs mr-4">Editar</button>
                        <button onClick={() => product.id && handleDelete(product.id)} className="text-red-500 hover:text-red-600 font-bold text-xs">Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 animate-in slide-in-from-right-8 duration-300">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-slate-800">{currentProduct.id ? "Editar Producto" : "Nuevo Producto"}</h2>
              <button onClick={() => setIsEditing(false)} className="text-slate-300 hover:text-slate-500">✕</button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Nombre</label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500/20"
                  value={currentProduct.nombre}
                  onChange={e => setCurrentProduct({ ...currentProduct, nombre: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Categoría</label>
                <select
                  className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500/20 appearance-none"
                  value={currentProduct.categoria_id || ""}
                  onChange={e => setCurrentProduct({ ...currentProduct, categoria_id: Number(e.target.value) || undefined })}
                >
                  <option value="">Sin categoría</option>
                  {categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.icono} {cat.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Precio (MXN)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500/20 font-bold"
                    value={currentProduct.precio}
                    onChange={e => setCurrentProduct({ ...currentProduct, precio: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">IVA (%)</label>
                  <input
                    type="number"
                    step="1"
                    required
                    className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500/20 font-bold"
                    value={((currentProduct.iva || 0) * 100).toFixed(0)}
                    onChange={e => setCurrentProduct({ ...currentProduct, iva: (parseFloat(e.target.value) || 0) / 100 })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">SKU</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500/20 font-mono"
                  value={currentProduct.sku}
                  onChange={e => setCurrentProduct({ ...currentProduct, sku: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Código de Barras</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-blue-500/20 font-mono"
                  value={currentProduct.barcode}
                  onChange={e => setCurrentProduct({ ...currentProduct, barcode: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg active:scale-95"
              >
                {currentProduct.id ? "Guardar Cambios" : "Crear Producto"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

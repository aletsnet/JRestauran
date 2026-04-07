import { useState, useEffect } from "react";
import { useAuthStore } from "../../store/useStore";
import { dataApi } from "../../lib/api";

interface Venta {
  id: number;
  usuario: string;
  subtotal: number;
  iva: number;
  total: number;
  status: string;
  created_at: string;
}

interface VentaItem {
  id: number;
  venta_id: number;
  producto_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  total: number;
}

export default function SalesHistoryPage({ onBack, onLogout }: { onBack: () => void; onLogout: () => void }) {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState<Venta | null>(null);
  const [ventaItems, setVentaItems] = useState<VentaItem[]>([]);
  const { user } = useAuthStore();

  useEffect(() => {
    fetchVentas();
  }, []);

  const fetchVentas = async () => {
    setIsLoading(true);
    try {
      const res = await dataApi.getTableData("ventas");
      if (res.data.success) {
        setVentas(res.data.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchVentaItems = async (ventaId: number) => {
    try {
      const res = await dataApi.getTableData("ventas_items");
      if (res.data.success) {
        setVentaItems((res.data.data || []).filter((item: VentaItem) => item.venta_id === ventaId));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleViewDetails = async (venta: Venta) => {
    setSelectedVenta(venta);
    await fetchVentaItems(venta.id);
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <aside className="w-24 bg-white border-r border-slate-200 flex flex-col items-center py-6 gap-6">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">MX</div>
        <button
          onClick={onBack}
          className="flex flex-col items-center gap-1 text-slate-400 hover:text-blue-600 transition-colors"
        >
          <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-xl">↩</div>
          <span className="text-[10px] font-bold">Volver</span>
        </button>
      </aside>

      <main className="flex-1 flex flex-col p-8 overflow-hidden">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800">Historial de Ventas</h1>
            <p className="text-slate-500">Ventas completadas</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={fetchVentas}
              className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 font-bold hover:bg-slate-50"
            >
              🔄 Actualizar
            </button>
            <div className="text-right">
              <div className="text-sm font-semibold">{user?.usuario}</div>
              <button onClick={onLogout} className="text-xs text-red-500 font-bold hover:underline">Salir</button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-slate-50 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Fecha</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Usuario</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Subtotal</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">IVA</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Total</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">Cargando ventas...</td>
                  </tr>
                ) : ventas.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">No hay ventas registradas</td>
                  </tr>
                ) : (
                  ventas.map(venta => (
                    <tr key={venta.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">#{venta.id.toString().padStart(6, '0')}</td>
                      <td className="px-6 py-4 text-slate-600">{formatDate(venta.created_at)}</td>
                      <td className="px-6 py-4 text-slate-600">{venta.usuario}</td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-700">${venta.subtotal?.toFixed(2) || "0.00"}</td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-700">${venta.iva?.toFixed(2) || "0.00"}</td>
                      <td className="px-6 py-4 text-right font-bold text-blue-600">${venta.total?.toFixed(2) || "0.00"}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleViewDetails(venta)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                        >
                          Ver Detalle
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {selectedVenta && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedVenta(null)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Ticket #{selectedVenta.id.toString().padStart(6, '0')}</h2>
              <button onClick={() => setSelectedVenta(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="text-sm text-slate-500 mb-4">{formatDate(selectedVenta.created_at)}</div>
            <div className="border-t border-slate-100 pt-4 space-y-3">
              {ventaItems.map(item => (
                <div key={item.id} className="flex justify-between">
                  <div>
                    <div className="font-semibold">{item.nombre}</div>
                    <div className="text-xs text-slate-400">{item.cantidad} x ${item.precio.toFixed(2)}</div>
                  </div>
                  <div className="font-bold">${item.total.toFixed(2)}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 mt-4 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span>${selectedVenta.subtotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-500">
                <span>IVA</span>
                <span>${selectedVenta.iva?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-black">
                <span>Total</span>
                <span className="text-blue-600">${selectedVenta.total?.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700"
            >
              🖨️ Imprimir
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { useApiConfigStore } from "../../store/apiConfigStore";
import Swal from "sweetalert2";

interface ApiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ApiConfigModal({ isOpen, onClose }: ApiConfigModalProps) {
  const { apiUrl, setApiUrl } = useApiConfigStore();
  const [url, setUrl] = useState(apiUrl);

  useEffect(() => {
    setUrl(apiUrl);
  }, [apiUrl, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!url.trim()) {
      Swal.fire({
        icon: "error",
        title: "URL requerida",
        text: "Ingrese la URL de la API",
      });
      return;
    }

    let finalUrl = url.trim();
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      finalUrl = "http://" + finalUrl;
    }

    try {
      new URL(finalUrl);
    } catch {
      Swal.fire({
        icon: "error",
        title: "URL inválida",
        text: "Ingrese una URL válida",
      });
      return;
    }

    setApiUrl(finalUrl);
    localStorage.setItem("apiUrl", finalUrl);

    Swal.fire({
      icon: "success",
      title: "Configuración guardada",
      text: `API configurada: ${finalUrl}`,
      timer: 1500,
    }).then(() => {
      onClose();
      window.location.reload();
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">Configurar API</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              URL del Servidor
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://localhost:8080"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
            <p className="mt-2 text-xs text-slate-500">
              Ejemplo: http://localhost:8080 o https://api.miservidor.com
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

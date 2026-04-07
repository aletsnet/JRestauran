import { useState, useEffect } from "react";
import { useAuthStore } from "./store/useStore";
import AuthPage from "./features/auth/AuthPage";
import PosPage from "./features/pos/PosPage";
import CatalogPage from "./features/catalog/CatalogPage";
import SalesHistoryPage from "./features/sales_history/SalesHistoryPage";

type View = "pos" | "catalog" | "history";

function App() {
  const { user, logout, checkAuth, isLoading } = useAuthStore();
  const [view, setView] = useState<View>("pos");

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  return (
    <div className="min-h-screen">
      {view === "pos" ? (
        <PosPage 
          user={user.usuario} 
          onLogout={logout} 
          onNavigateCatalog={() => setView("catalog")}
          onNavigateHistory={() => setView("history")}
        />
      ) : view === "catalog" ? (
        <CatalogPage onBack={() => setView("pos")} />
      ) : (
        <SalesHistoryPage 
          onBack={() => setView("pos")} 
          onLogout={logout}
        />
      )}
    </div>
  );
}

export default App;

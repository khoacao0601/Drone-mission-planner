// Copyright (c) 2026 Khoa Cao. All rights reserved.

import { useEffect, useState } from "react";
import { useAuthStore } from "./store/useAuthStore";
import { authAPI } from "./services/api";
import { LoginPage } from "./components/LoginPage/LoginPage";
import { Header } from "./components/header";
import { Sidebar } from "./components/sidebar";
import { MapViewer } from "./components/MapViewer/MapViewer"
import { FleetPage } from "./components/fleetPage";
import { OrganizationPage } from "./components/organizationpage";

function App() {
  const { user, isInitializing, login, setInitializing } = useAuthStore();
  const [activePage, setActivePage] = useState<"PLANNER" | "FLEET" | "ORG">(
    () => {
      const saved = sessionStorage.getItem("flyby_active_page");
      if (saved === "FLEET" || saved === "ORG") return saved;
      return "PLANNER";
    },
  );

  const handleNavigate = (page: "PLANNER" | "FLEET" | "ORG") => {
    sessionStorage.setItem("flyby_active_page", page);
    setActivePage(page);
  };

  useEffect(() => {
    if (!user || (user.role !== "ADMIN" && activePage === "ORG")) {
      sessionStorage.removeItem("flyby_active_page");
      setActivePage("PLANNER");
    }
  }, [user, activePage]);

  // Restore session from HttpOnly cookie on first load or F5
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const data = await authAPI.refresh();
        login(data.access_token, data.user);
      } catch {
        // No valid session cookie found -> finish initializing to show Login page
        setInitializing(false);
      }
    };

    void restoreSession();
  }, [login, setInitializing]);

  if (isInitializing) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex flex-col justify-center items-center text-white select-none">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
        <h2 className="text-sm font-semibold tracking-wider uppercase text-gray-300">
          Flyby Mission Control
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Initializing tactical session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden bg-slate-950">
      <Header activePage={activePage} onNavigate={handleNavigate} />
      {user.role === "PILOT" && user.is_licensed === false && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-300 text-[18px] px-6 py-2 text-center z-20">
          Your account does not have an active license. Drone pickup and mission
          execution are disabled. Please contact your Organization Admin.
        </div>
      )}
      <main className="relative flex-1 w-full h-full overflow-hidden">
        {/* Keep MapViewer mounted at all times so WebGL/Mapbox never reloads! */}
        <MapViewer showHud={activePage === "PLANNER"} />

        {activePage === "PLANNER" && <Sidebar />}
        {activePage === "FLEET" && (
          <div className="absolute inset-0 z-20">
            <FleetPage />
          </div>
        )}
        {activePage === "ORG" && (
          <div className="absolute inset-0 z-20">
            <OrganizationPage />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

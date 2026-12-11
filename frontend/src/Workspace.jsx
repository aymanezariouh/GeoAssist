import React, { useEffect, useState } from "react";
import { apiRequest } from "./api.js";
import OverviewPage from "./pages/OverviewPage.jsx";
import SitesPage from "./pages/SitesPage.jsx";
import BreakdownsPage from "./pages/BreakdownsPage.jsx";
import MissionsPage from "./pages/MissionsPage.jsx";
import MapPage from "./pages/MapPage.jsx";
import TechnicianToolsPage from "./pages/TechnicianToolsPage.jsx";
import "./workspace.css";
import { useLocation, useNavigate } from "react-router";
import StatisticsPage from "./pages/StatisticsPage.jsx";

const clientNavigation = [
  { key: "overview", label: "Overview" },
  { key: "sites", label: "Sites" },
  { key: "breakdowns", label: "Breakdowns" },
  { key: "missions", label: "Missions" },
  { key: "map", label: "Map" },
  { key: "statistics", label: "Statistics" },
];

const technicianNavigation = [
  { key: "overview", label: "Overview" },
  { key: "missions", label: "My missions" },
  { key: "field", label: "Field settings" },
  { key: "map", label: "Map" },
];

function NavIcon({ name }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    sites: <><path d="M4 20V5l7-2v17M11 8l9-2v14M3 20h18M7 7h1m-1 4h1m-1 4h1m7-3h1m-1 4h1" /></>,
    breakdowns: <><path d="m12 3-9 16h18L12 3Z" /><path d="M12 9v4m0 3h.01" /></>,
    missions: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 10h6m-6 4h6m-6 4h4" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15" /></>,
    field: <><path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
    statistics: <><path d="M4 20V11m5 9V5m5 15v-7m5 7V8M2 20h20" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Workspace({ session, onSignOut }) {
  const role = session.user.role;
  const navigation = role === "client" ? clientNavigation : technicianNavigation;
  const location = useLocation();
  const navigateTo = useNavigate();
  const page = location.pathname.split("/")[2] || "overview";
  const navigate = (key) => navigateTo(`/${role}/${key}`);
  const [data, setData] = useState({ sites: [], breakdowns: [], missions: [], sectors: [] });
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadWorkspace() {
      setLoading(true);
      setLoadError("");
      try {
        if (role === "client") {
          const [sites, breakdowns, missions, sectors] = await Promise.all([
            apiRequest("/sites", { token: session.token, signal: controller.signal }),
            apiRequest("/breakdowns", { token: session.token, signal: controller.signal }),
            apiRequest("/missions", { token: session.token, signal: controller.signal }),
            apiRequest("/sectors", { signal: controller.signal }),
          ]);
          if (!controller.signal.aborted) {
            setData({
              sites: sites.sites || [],
              breakdowns: breakdowns.breakdowns || [],
              missions: missions.missions || [],
              sectors: sectors.sector || [],
            });
            setHasLoaded(true);
          }
        } else {
          const [missions, sectors] = await Promise.all([
            apiRequest("/missions", { token: session.token, signal: controller.signal }),
            apiRequest("/sectors", { signal: controller.signal }),
          ]);
          if (!controller.signal.aborted) {
            setData({ sites: [], breakdowns: [], missions: missions.missions || [], sectors: sectors.sector || [] });
            setHasLoaded(true);
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadWorkspace();
    return () => controller.abort();
  }, [role, session.token, refreshKey]);

  function refresh() {
    setRefreshKey((value) => value + 1);
  }

  async function perform(path, options, successMessage) {
    setActionError("");
    setNotice("");
    try {
      const result = await apiRequest(path, { ...options, token: session.token });
      setNotice(successMessage);
      refresh();
      return result;
    } catch (error) {
      setActionError(error.message);
      return null;
    }
  }

  const pageProps = { ...data, role, user: session.user, token: session.token, perform, navigate };
  const currentPage = {
    overview: <OverviewPage {...pageProps} />,
    sites: <SitesPage {...pageProps} />,
    breakdowns: <BreakdownsPage {...pageProps} />,
    missions: <MissionsPage {...pageProps} />,
    map: <MapPage {...pageProps} />,
    field: <TechnicianToolsPage {...pageProps} />,
    statistics: <StatisticsPage {...pageProps} />,
  }[page];

  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar">
        <div className="workspace-brand"><span className="workspace-brand-mark" aria-hidden="true">G</span><span>GeoAssist</span></div>
        <p className="sidebar-caption">WORKSPACE</p>
        <nav className="workspace-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.key} type="button" className={page === item.key ? "nav-button active" : "nav-button"} aria-current={page === item.key ? "page" : undefined} onClick={() => { navigate(item.key); setActionError(""); setNotice(""); }}>
              <NavIcon name={item.key} /><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-user"><span className="user-avatar" aria-hidden="true">{session.user.name?.charAt(0).toUpperCase() || "G"}</span><span><strong>{session.user.name}</strong><small>{role}</small></span></div>
      </aside>

      <div className="workspace-area">
        <header className="workspace-topbar">
          <div><span className="topbar-eyebrow">GeoAssist / {role === "client" ? "Client" : "Technician"}</span><strong>{navigation.find((item) => item.key === page)?.label || "Overview"}</strong></div>
          <div className="topbar-actions"><button type="button" className="text-button" onClick={refresh}>Refresh</button><button type="button" className="outline-button" onClick={onSignOut}>Sign out</button></div>
        </header>

        <main className="workspace-main">
          {loadError && <div className="message error" role="alert">Could not load your workspace: {loadError} <button type="button" onClick={refresh}>Try again</button></div>}
          {actionError && <div className="message error" role="alert">{actionError}</div>}
          {notice && <div className="message success" role="status">{notice}</div>}
          {loading && <p className="loading-note" role="status">Updating your workspace…</p>}
          {hasLoaded && (navigation.some((item) => item.key === page) ? currentPage : <section className="content-panel"><h1>Page not found</h1><button className="text-button" onClick={() => navigate("overview")}>Go to overview</button></section>)}
        </main>
      </div>
    </div>
  );
}

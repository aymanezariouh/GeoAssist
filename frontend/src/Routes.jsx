import React from "react";
import { Navigate, Route, Routes } from "react-router";
import App from "./App.jsx";
import Workspace from "./Workspace.jsx";
import { useAuth } from "./AuthContext.jsx";

function ProtectedWorkspace({ role }) {
  const { session, checking, logout } = useAuth();
  if (checking) return <p role="status" className="route-message">Restoring your session…</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (session.user.role !== role) return <Navigate to="/unauthorized" replace />;
  return <Workspace session={session} onSignOut={logout} />;
}

export default function AppRoutes() {
  const { session, checking } = useAuth();
  return <Routes>
    <Route path="/" element={checking ? <p role="status" className="route-message">Restoring your session…</p> : <Navigate to={session ? `/${session.user.role}/overview` : "/login"} replace />} />
    <Route path="/login" element={checking ? <p role="status" className="route-message">Restoring your session…</p> : <App />} />
    <Route path="/client/*" element={<ProtectedWorkspace role="client" />} />
    <Route path="/technician/*" element={<ProtectedWorkspace role="technician" />} />
    <Route path="/unauthorized" element={<div className="route-message"><h1>Access denied</h1><p>This page is for a different role.</p><a href={session ? `/${session.user.role}/overview` : "/login"}>Return to your workspace</a></div>} />
    <Route path="*" element={<div className="route-message"><h1>Page not found</h1><a href="/">Go home</a></div>} />
  </Routes>;
}

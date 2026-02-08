import React from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { DashboardPage } from "./pages/DashboardPage";
import { AlertTriagePage } from "./pages/AlertTriagePage";
import { CaseInvestigationPage } from "./pages/CaseInvestigationPage";
import { DataProvider } from "./state/DataContext";

function WithProviders({ children }: { children: React.ReactNode }) {
  return <DataProvider>{children}</DataProvider>;
}

function AppShell() {
  return (
    <div className="app">
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <WithProviders>
        <AppShell />
      </WithProviders>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "alerts", element: <AlertTriagePage /> },
      { path: "cases/:caseId", element: <CaseInvestigationPage /> }
    ]
  }
]);

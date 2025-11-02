import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

// Clerk (Auth)
import { SignedIn, SignedOut, SignIn, RedirectToSignIn } from "@clerk/clerk-react";

// Refine Framework
import { Refine, GitHubBanner } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import { ErrorComponent, ThemedLayout, ThemedTitle } from "@refinedev/antd";
import "@refinedev/antd/dist/reset.css";

// Ant Design
import { App as AntdApp } from "antd";

// Pages (barrel file exports everything)
import {
  Home,
  Login,
  Register,
  ForgotPassword,
  Tasks,
  Deliveries,
} from "./pages";
import Profile from "./components/layout/profile";

// Data Provider
import { dataProvider } from "./providers/data";

// Optional: Resources for Refine sidebar if you use it
import { resources } from "./auth/config/resources";

// Layout
import Header from "./components/layout/header";

const AppLayout: React.FC = () => (
  <ThemedLayout
    Header={Header}
    Title={(props) => <ThemedTitle {...props} text="Firm Dashboard" />}
  >
    <Outlet />
  </ThemedLayout>
);

export default function App() {
  return (
    <BrowserRouter>
      <GitHubBanner />
      <RefineKbarProvider>
        <AntdApp>
          <DevtoolsProvider>
            <Refine
              dataProvider={dataProvider}
              resources={resources}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
                projectId: "IdPDIf-77yAzs-qIlBQU",
                liveMode: "off",
              }}
            >
              <Routes>
                {/* ================= AUTHENTICATED AREA ================= */}
                <Route
                  path="/*"
                  element={
                    <>
                      <SignedIn>
                        <AppLayout />
                      </SignedIn>
                      <SignedOut>
                        <RedirectToSignIn />
                      </SignedOut>
                    </>
                  }
                >
                  {/* default inside layout → /home */}
                  <Route index element={<Navigate to="/home" replace />} />

                  {/* Main routes */}
                  <Route path="home" element={<Home />} />
                  <Route path="profile" element={<Profile />} />

                  {/* ✅ Task Management */}
                  <Route path="tasks" element={<Tasks />} />

                  {/* ✅ Deliveries Page */}
                  <Route path="deliveries" element={<Deliveries />} />

                  {/* 404 inside app shell */}
                  <Route path="*" element={<ErrorComponent />} />
                </Route>

                {/* ================= PUBLIC / AUTH ROUTES ================= */}
                <Route
                  element={
                    <SignedOut>
                      <Outlet />
                    </SignedOut>
                  }
                >
                  <Route
                    path="/"
                    element={
                      <div
                        style={{
                          display: "grid",
                          placeItems: "center",
                          minHeight: "100vh",
                        }}
                      >
                        <SignIn afterSignInUrl="/home" />
                      </div>
                    }
                  />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="*" element={<Navigate to="/login" replace />} />
                </Route>
              </Routes>

              <RefineKbar />
            </Refine>

            <DevtoolsPanel />
          </DevtoolsProvider>
        </AntdApp>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

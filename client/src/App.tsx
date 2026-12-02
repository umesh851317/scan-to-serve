import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import ProtectCustomerRoute from "./components/ProtectedRoute/ProtectCustomerRoute";
import { useAuth } from "./context/AuthContext";
import { CustomerProvider } from "./context/CustomerContext";
import PageLoader from "./Ui/Loader/PageLoader";

// Lazy-loaded pages
const Home = lazy(() => import("./pages/Home"));
const Auth = lazy(() => import("./pages/Auth"));                                    // authentication page 
const Admin = lazy(() => import("./pages/Admin"));                                  // Admin page
const Kitchen = lazy(() => import("./pages/Kitchen"));                              // kitchen pages
const ConfirmTable = lazy(() => import("./pages/customer/ConfirmTable"));           // for join table session
const CustomerHome = lazy(() => import("./pages/customer/CustomerHome"));           // customer Home Page

function App() {
  const { isAuthenticated, loading, authUser } = useAuth();
  if (loading) {
    return <PageLoader />;
  }
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/auth"
          element={
            isAuthenticated ? (
              authUser.role === "Admin" ? (
                <Navigate to="/admin" replace />
              ) : (
                <Navigate to="/kitchen" replace />
              )
            ) : (
              <Auth />
            )
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/kitchen"
          element={
            <ProtectedRoute allowedRoles={["Kitchen"]}>
              <Kitchen />
            </ProtectedRoute>
          }
        />

        {/* Customer routes */}
        <Route
          path="/confirmTable/:tableId"
          element={<ConfirmTable />}
        />

        <Route
          path="/customerMenu/:restaurantId"
          element={
            <CustomerProvider>
              <ProtectCustomerRoute>      {/* Protected routes for customer */}
                <CustomerHome />
              </ProtectCustomerRoute>
            </CustomerProvider>
          }
        />
      </Routes>
    </Suspense>
  );
}

export default App;
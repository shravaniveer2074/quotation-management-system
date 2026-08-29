import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateQuotation from "./pages/CreateQuotation";
import QuotationList from "./pages/QuotationList";
import ViewQuotation from "./pages/ViewQuotation";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />


        {/* ================= PROTECTED ROUTES ================= */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-quotation"
          element={
            <ProtectedRoute>
              <CreateQuotation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/quotations"
          element={
            <ProtectedRoute>
              <QuotationList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/quotations/:id"
          element={
            <ProtectedRoute>
              <ViewQuotation />
            </ProtectedRoute>
          }
        />
        <Route
  path="*"
  element={<NotFound />}
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
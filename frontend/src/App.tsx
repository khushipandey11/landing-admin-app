import { Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import AdminSignup from "./pages/AdminSignup";
import AdminProjects from "./pages/AdminProjects";
import AdminClients from "./pages/AdminClients";
import AdminContacts from "./pages/AdminContacts";
import AdminNewsletter from "./pages/AdminNewsletter";
import LandingPage from "./pages/LandingPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<AdminLogin />} />
      <Route path="/home" element={<LandingPage />} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/signup" element={<AdminSignup />} />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard/projects"
        element={
          <ProtectedRoute>
            <AdminProjects />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard/clients"
        element={
          <ProtectedRoute>
            <AdminClients />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard/contacts"
        element={
          <ProtectedRoute>
            <AdminContacts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard/newsletter"
        element={
          <ProtectedRoute>
            <AdminNewsletter />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;

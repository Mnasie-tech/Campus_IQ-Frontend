import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Announcements from "./pages/Announcements";
import Materials from "./pages/Materials";
import LostFound from "./pages/LostFound";
import Clubs from "./pages/Clubs";
import Schedule from "./pages/Schedule";
import Gpa from "./pages/Gpa";
import Assistant from "./pages/Assistant";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import Discussions from "./pages/Discussions";

function Protected({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AdminOnly({ children }) {
  const { user } = useAuth();
  if (user?.role !== "admin") return <Navigate to="/" replace />;
  return children;
}

function RoleHome() {
  const { user } = useAuth();
  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  return <Dashboard />;
}

function AppRoutes() {
  const { ready } = useAuth();
  if (!ready) return null;
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route path="/" element={<RoleHome />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/materials" element={<Materials />} />
        <Route path="/lost-found" element={<LostFound />} />
        <Route path="/clubs" element={<Clubs />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/gpa" element={<Gpa />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/discussions" element={<Discussions />} />
        <Route path="/profile" element={<Profile />} />
        <Route
          path="/admin"
          element={
            <AdminOnly>
              <Admin />
            </AdminOnly>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
}
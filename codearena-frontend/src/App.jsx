
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { useAuth } from "./context/authContext";
import AppShell from "./components/AppShell";
import AuthPage from "./pages/AuthPage";
import ProblemsPage from "./pages/ProblemsPage";
import ProblemWorkspacePage from "./pages/ProblemWorkspacePage";
import MySubmissionsPage from "./pages/MySubmissionsPage";
import SubmissionDetailsPage from "./pages/SubmissionDetailsPage";
import "./App.css";

function RequireAuth({ children }) {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from: returnTo }} />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/problems" replace />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />

      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/:problemId" element={<ProblemWorkspacePage />} />
        <Route path="/submissions/:submissionId" element={<SubmissionDetailsPage />} />
        <Route path="/my-submissions" element={<MySubmissionsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/problems" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

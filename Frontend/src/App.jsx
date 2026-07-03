import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicLayout from "./components/PublicLayout.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AdminAccessPage from "./pages/AdminAccessPage.jsx";
import CollegeDashboard from "./pages/CollegeDashboard.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MainAdminDashboard from "./pages/MainAdminDashboard.jsx";
import MatchSchedulePage from "./pages/MatchSchedulePage.jsx";
import PerformancePage from "./pages/PerformancePage.jsx";
import PlayerRegistrationPage from "./pages/PlayerRegistrationPage.jsx";
import PublicDashboard from "./pages/PublicDashboard.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import WinnersPage from "./pages/WinnersPage.jsx";

const App = () => (
  <Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/admin-panel" element={<AdminAccessPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/matches" element={<MatchSchedulePage />} />
      <Route path="/performance" element={<PerformancePage />} />
      <Route path="/player-registration" element={<PlayerRegistrationPage />} />
      <Route path="/winners" element={<WinnersPage />} />
    </Route>
    <Route path="/dashboard" element={<PublicDashboard />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route
      path="/main-admin"
      element={
        <ProtectedRoute allowedRoles={["MainAdmin"]}>
          <MainAdminDashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/college-dashboard"
      element={
        <ProtectedRoute allowedRoles={["CollegeAdmin"]}>
          <CollegeDashboard />
        </ProtectedRoute>
      }
    />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;

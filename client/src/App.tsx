// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import ClaimForm from "./pages/ClaimForm/ClaimForm";
import CheckPage from "./pages/CheckPage";
import ApprovePage from "./pages/ApprovePage";
import ChakConflictForm from "./pages/ChakConflictForm";
import ConflictFormAdmin from "./pages/ConflictFormAdmin";
import LoginPage from "./pages/LoginPage";
import ConflictLoginPage from "./pages/ConflictLoginPage";
import BoardIssuesForm from "./pages/BoardIssuesForm";
import Registrations from "./pages/Registrations";

function App() {
  return (
    <Router basename="/chak-claims-form">
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/claims/new" element={<ClaimForm />} />
        <Route path="/check" element={<CheckPage />} />
        <Route path="/approve" element={<ApprovePage />} />
        <Route path="/conflict-login" element={<ConflictLoginPage />} />
        <Route path="/conflictform" element={<ChakConflictForm />} />
        <Route path="/conflictform/admin" element={<ConflictFormAdmin />} />
        <Route path="/board-issues" element={<BoardIssuesForm />} />
        <Route path="/register" element={<Registrations />} />
        {/* Optional: details route for viewing a single claim (you can implement later) */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

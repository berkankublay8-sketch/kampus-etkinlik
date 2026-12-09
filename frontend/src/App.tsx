import { Route, Routes } from "react-router-dom";
import "./App.css";
import PageLayout from "./components/layout/PageLayout";
import RequireAuth from "./components/RequireAuth";
import AddEventPage from "./pages/AddEventPage";
import AdminPage from "./pages/AdminPage";
import EditEventPage from "./pages/EditEventPage";
import EventDetailPage from "./pages/EventDetailPage";
import EventsPage from "./pages/EventsPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
        <Route path="/admin/new" element={<RequireAuth><AddEventPage /></RequireAuth>} />
        <Route path="/admin/:id/edit" element={<RequireAuth><EditEventPage /></RequireAuth>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/events/:id" element={<EventDetailPage />} />
    </Routes>
  );
}

export default App;

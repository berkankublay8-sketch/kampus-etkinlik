import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading, error } = useAuth();
  if (loading) return <p role="status">Yükleniyor…</p>;
  if (error) return <p className="hata-metni" role="alert">{error}</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

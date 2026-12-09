import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export interface HeaderContent {
  title: string;
  subtitle?: string;
}

function getHeaderContent(pathname: string): HeaderContent {
  if (pathname === "/") {
    return {
      title: "Kampüs Etkinlikleri",
      subtitle: "Fakültedeki seminer, atölye ve söyleşileri tek yerden takip edin.",
    };
  }

  if (pathname === "/events") {
    return {
      title: "Tüm Etkinlikler",
      subtitle: "Kampüste düzenlenen etkinlikleri keşfedin.",
    };
  }

  if (/^\/events\/[^/]+$/.test(pathname)) return { title: "Etkinlik Detayı" };

  if (pathname === "/admin") return { title: "Etkinlik Yönetimi" };
  if (pathname === "/admin/new") return { title: "Etkinlik Ekle" };

  if (/^\/admin\/[^/]+\/edit$/.test(pathname)) return { title: "Etkinlik Güncelle" };

  if (pathname === "/login") return { title: "Giriş Yap" };
  if (pathname === "/register") return { title: "Kayıt Ol" };
  if (pathname === "/forgot-password") return { title: "Şifremi Unuttum" };

  return { title: "Sayfa bulunamadı" };
}

function Header({ content }: { content?: HeaderContent }) {
  const { pathname } = useLocation();
  const { title, subtitle } = content ?? getHeaderContent(pathname);

  useEffect(() => {
    document.title =
      pathname === "/" ? "Kampüs Etkinlikleri" : `${title} — Kampüs Etkinlikleri`;
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname, title]);

  return (
    <header className="site-baslik">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>
  );
}

export default Header;

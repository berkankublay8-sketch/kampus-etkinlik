import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const menu = [
  { to: "/", label: "Ana Sayfa" },
  { to: "/events", label: "Etkinlikler" },
];

function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="menu" aria-label="Ana menü">
      {menu.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === "/"}>
          {item.label}
        </NavLink>
      ))}
      {!loading && (user ? (
        <>
          <NavLink to="/admin">Yönetim</NavLink>
          <div className="menu-oturum">
            <span>{user.name}</span>
            <button type="button" onClick={() => { logout(); navigate("/"); }}>Çıkış</button>
          </div>
        </>
      ) : (
        <>
          <NavLink to="/login">Giriş</NavLink>
          <NavLink to="/register">Kayıt</NavLink>
        </>
      ))}
    </nav>
  );
}

export default Navigation;

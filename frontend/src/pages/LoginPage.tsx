import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { useAuth } from "../context/AuthContext";

interface LoginErrors {
  email?: string;
  password?: string;
}

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [requestError, setRequestError] = useState("");
  const [sending, setSending] = useState(false);
  const locked = useRef(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (locked.current) return;
    const found: LoginErrors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";

    setErrors(found);
    setRequestError("");
    if (Object.keys(found).length > 0) return;

    locked.current = true;
    setSending(true);
    try {
      await login({ email: email.trim(), password });
      navigate("/admin", { replace: true });
    } catch (error) {
      setRequestError(getErrorStatus(error) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(error));
    } finally {
      locked.current = false;
      setSending(false);
    }
  }

  return (
    <section className="auth-kutu">
      {requestError && <p className="hata-metni" role="alert">{requestError}</p>}

      <form className="etkinlik-formu" onSubmit={handleSubmit} noValidate>
        <label htmlFor="email">E-posta</label>
        <input
          id="email"
          name="email"
          autoComplete="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? true : undefined}
        />
        {errors.email && <span className="hata-metni">{errors.email}</span>}

        <label htmlFor="password">Şifre</label>
        <input
          id="password"
          name="password"
          autoComplete="current-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={errors.password ? true : undefined}
        />
        {errors.password && (
          <span className="hata-metni">{errors.password}</span>
        )}

        <div className="form-butonlari">
          <button type="submit" disabled={sending}>{sending ? "Giriş yapılıyor…" : "Giriş yap"}</button>
        </div>
      </form>

      <p className="auth-links">
        <Link to="/forgot-password">Şifremi unuttum</Link>{" "}
        <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
      </p>
    </section>
  );
}

export default LoginPage;

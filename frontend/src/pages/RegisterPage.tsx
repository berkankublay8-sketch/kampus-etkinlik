import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth-service";
import { getErrorMessage, getErrorStatus } from "../api/client";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [requestError, setRequestError] = useState("");
  const [sending, setSending] = useState(false);
  const locked = useRef(false);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (locked.current) return;
    const found: RegisterErrors = {};

    if (name.trim().length < 3) found.name = "Ad soyad en az 3 karakter olmalı.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== password) found.password2 = "Şifreler aynı değil.";

    setErrors(found);
    setRequestError("");
    if (Object.keys(found).length > 0) return;

    locked.current = true;
    setSending(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate("/login", { replace: true });
    } catch (error) {
      setRequestError(getErrorStatus(error) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(error));
    } finally {
      locked.current = false;
      setSending(false);
    }
  }

  return (
    <section className="auth-kutu">
      {requestError && <p className="hata-metni" role="alert">{requestError}</p>}

      <form className="etkinlik-formu" onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Ad Soyad</label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={errors.name ? true : undefined}
        />
        {errors.name && <span className="hata-metni">{errors.name}</span>}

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
          autoComplete="new-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={errors.password ? true : undefined}
        />
        {errors.password && (
          <span className="hata-metni">{errors.password}</span>
        )}

        <label htmlFor="register-password2">Şifre (tekrar)</label>
        <input
          id="register-password2"
          name="password2"
          autoComplete="new-password"
          type="password"
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
          aria-invalid={errors.password2 ? true : undefined}
        />
        {errors.password2 && (
          <span className="hata-metni">{errors.password2}</span>
        )}

        <div className="form-butonlari">
          <button type="submit" disabled={sending}>{sending ? "Kayıt yapılıyor…" : "Kayıt ol"}</button>
        </div>
      </form>

      <p className="auth-links">
        Zaten hesabın var mı? <Link to="/login">Giriş yap</Link>
      </p>
    </section>
  );
}

export default RegisterPage;

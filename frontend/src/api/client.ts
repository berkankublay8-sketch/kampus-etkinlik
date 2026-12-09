import axios from "axios";

export const tokenKey = "token";
const baseURL = import.meta.env.VITE_API_BASE_URL?.trim();

export const client = axios.create({ baseURL, timeout: 10000 });

client.interceptors.request.use((config) => {
  if (!baseURL) throw new Error("VITE_API_BASE_URL ayarı eksik.");

  const token = localStorage.getItem(tokenKey);
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

export function getErrorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ error?: { message?: string } }>(error)) {
    if (!error.response) return "Sunucuya ulaşılamadı.";
    if (error.response.status === 401) return "Giriş yapmalısınız.";
    if (error.response.status === 403) return "Bu etkinlik size ait değil.";
    if (error.response.status === 404) return "Kayıt bulunamadı.";
    return error.response.data?.error?.message ?? "İstek tamamlanamadı.";
  }

  return error instanceof Error ? error.message : "İstek tamamlanamadı.";
}

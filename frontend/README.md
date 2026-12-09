https://berkankublay-frontend.vercel.app

# Kampüs Etkinlikleri — Sprint 11

## Yerel kurulum

Backend ve frontend için ayrı terminal açın. Proje kökünden her terminalde ilgili klasöre girin.

```powershell
cd backend
Copy-Item .env.example .env
npm install
```

İlk kurulumda `.env` içindeki MongoDB bağlantısını ve rastgele bir `JWT_SECRET` değerini ayarlayın. `CORS_ORIGIN` tarayıcıda açacağınız adresle aynı olmalı. Yerel varsayılan `http://localhost:5173`. Mevcut bir `.env` varsa üzerine kopyalamadan eksik ayarları ekleyin.

Temiz bir deneme veritabanına örnek kayıtları eklemek için `npm run seed`, ardından API’yi açmak için `npm run dev` çalıştırın. Seed seçili veritabanındaki kullanıcı ve etkinlikleri sıfırlar.

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Frontend API adresini `VITE_API_BASE_URL` değerinden okur. Ortam dosyasında değişiklik yaparsanız ilgili sunucuyu yeniden başlatın. Arayüzü `http://localhost:5173` adresinde açın.

## Route listesi

- `/` → HomePage
- `/events` → EventsPage
- `/events/:id` → EventDetailPage
- `/login` → LoginPage
- `/register` → RegisterPage
- `/forgot-password` → ForgotPasswordPage
- `/admin` → AdminPage
- `/admin/new` → AddEventPage
- `/admin/:id/edit` → EditEventPage
- `*` → NotFoundPage

Liste, detay, yaklaşan etkinlikler, arama, kategori, kayıt, giriş ve etkinlik işlemleri ortak Axios istemcisini kullanır. Yönetim, ekleme ve düzenleme oturum gerektirir. Düzenleme ve silme yalnızca etkinliğin sahibine açıktır.

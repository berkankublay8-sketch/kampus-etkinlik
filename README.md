# 🎓 Kampüs Etkinlikleri

Kampüsteki seminer, atölye ve söyleşileri listeleyen bir web uygulaması. Ziyaretçiler yaklaşan etkinlikleri görebilir, listeyi süzebilir ve etkinlik detaylarını açabilir. Kayıtlı kullanıcılar kendi etkinliklerini oluşturabilir, düzenleyebilir ve silebilir.

Web Teknolojileri ve Programlama dersi · **Berkan Kublay**

[Yerel kurulum](#yerel-kurulum) · [Uygulamayı kullanma](#uygulamayı-kullanma) · [API](#api) · [Testler](#testler) · [Vercel demosu](#vercel-demosu)

## Sprint 11 · Frontend ve backend

Frontend, etkinlik ve oturum işlemlerini ortak bir Axios istemcisi üzerinden Express API’ye gönderir. API, kullanıcıları ve etkinlikleri MongoDB’de saklar. Liste ve detay ekranları yüklenme, boş sonuç ve hata durumlarını gösterir.

| Bölüm | Teknolojiler | Rehber |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, React Router, Axios | [Frontend kurulumu ve sayfa adresleri](frontend/README.md) |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT | [Backend kurulumu ve API sözleşmesi](backend/README.md) |
| API kontrolleri | Postman ve Newman | [Sprint 10 API koleksiyonu](backend/requests/kampus-api-sprint10.json) |

## Yerel kurulum

Node.js ve npm ile erişilebilir bir yerel MongoDB sunucusu veya MongoDB Atlas bağlantısı gerekir. Proje Node.js 24 ile doğrulandı.

```powershell
git clone https://github.com/berkankublay8-sketch/kampus-etkinlik.git
cd kampus-etkinlik
```

### 1. Backend terminali

```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
```

`backend/.env` dosyasında `MONGODB_URI` değerini kendi bağlantınıza göre ayarlayın ve `JWT_SECRET` için uzun, rastgele bir değer girin. `CORS_ORIGIN` tarayıcıda açacağınız frontend adresiyle aynı olmalı. Varsayılan adres `http://localhost:5173`.

İlk kurulumda **boş bir deneme veritabanına** altı örnek etkinlik eklemek için `npm run seed` çalıştırın. Bu komut seçili veritabanındaki kullanıcı ve etkinlik kayıtlarını sıfırlar.

```powershell
npm run dev
```

API varsayılan olarak `http://localhost:3000` adresinde açılır. [Sağlık kontrolü](http://localhost:3000/health), API durumunu ve öğrenci numarasını gösterir.

### 2. Frontend terminali

Proje kökünde ikinci bir terminal açın.

```powershell
cd frontend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run dev
```

[Uygulamayı tarayıcıda açın](http://localhost:5173). Frontend, API adresini `frontend/.env` içindeki `VITE_API_BASE_URL` değerinden okur. Varsayılan değer `http://localhost:3000`. Ortam ayarlarını değiştirince ilgili sunucuyu yeniden başlatın. Gerçek `.env` dosyaları yerelde tutulur.

## Uygulamayı kullanma

1. **Ana Sayfa** yaklaşan etkinlikleri gösterir. **Etkinlikler** sayfasında arama yapabilir, kategori seçebilir ve detay açabilirsiniz.
2. **Kayıt** sayfasından hesap oluşturup **Giriş** yapın. Menüye **Yönetim**, kullanıcı adınız ve **Çıkış** eklenir. Sayfayı yenilediğinizde oturumunuz geri yüklenir.
3. **Yönetim** sayfasından yeni etkinlik ekleyin. Kendi etkinlikleriniz için **Düzenle** ve **Sil** seçenekleri görünür. Başarılı bir işlemden sonra liste sayfa yenilemeden güncellenir.

## API

| İstek | İşlem | Erişim |
| --- | --- | --- |
| `GET /health` | API durumu ve öğrenci numarası | Herkese açık |
| `POST /auth/register`, `POST /auth/login` | Kayıt ve giriş | Herkese açık |
| `GET /auth/me` | Oturumdaki kullanıcı | Bearer token |
| `GET /events` | Etkinlik listesi. `search` ve `category` parametrelerini destekler | Herkese açık |
| `GET /events/upcoming`, `GET /events/:id` | Yaklaşan etkinlikler ve etkinlik detayı | Herkese açık |
| `POST /events` | Etkinlik oluşturma | Bearer token |
| `PATCH /events/:id`, `DELETE /events/:id` | Etkinliği düzenleme ve silme | Bearer token ve etkinlik sahipliği |

Yanıt kodları ve istek ayrıntıları [backend rehberinde](backend/README.md) yer alır.

## Testler

- **Frontend:** `frontend` klasöründe `npm run build` komutuyla TypeScript kontrolünü ve Vite derlemesini çalıştırın.
- **Backend:** `backend` klasöründe `npm test` komutuyla kayıt, JWT, etkinlik sahipliği ve seed kontrollerini çalıştırın. Testler için MongoDB bağlantısı ve `JWT_SECRET` ayarlı olmalıdır.
- **Postman / Newman:** Backend çalışırken koleksiyonu Postman’e aktarın veya `backend` klasöründe `newman run requests/kampus-api-sprint10.json` çalıştırın. Koleksiyon 19 istek ve 41 doğrulama içerir.

## Vercel demosu

[Kampüs Etkinlikleri — Vercel](https://berkankublay-frontend.vercel.app/)

Canlı demoda etkinlik verileri şu anda yüklenmiyor. Sprint 11’i denemek için [yerel kurulum adımlarını](#yerel-kurulum) izleyin.

## Önceki çalışmalar

[ Sprint 1 ](sprint1/) · [ Sprint 2 ](sprint2/) · [ Sprint 3 ](sprint3/) · [ Sprint 10 API ve test rehberi ](backend/README.md)

© 2026 Berkan Kublay · Bilgisayar Mühendisliği

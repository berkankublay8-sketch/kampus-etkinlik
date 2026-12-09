# Kampüs Etkinlik API — Sprint 10

Etkinlikler MongoDB'deki `events` koleksiyonunda saklanır. API'de etkinlik tarihi `GG-AA-YYYY`, MongoDB'de BSON Date olarak tutulur. `createdAt` ve `updatedAt` zaman damgaları ISO biçimindedir.

## Kurulum ve çalıştırma

```powershell
cd backend
npm install
```

İlk kurulumda `.env.example` dosyasını `.env` olarak kopyalayın. Mevcut `.env` varsa kopyalamayın. Atlas için kendi `MONGODB_URI` değerinizi yalnızca yerel `.env` dosyasında saklayın. Ortamdan verilen `MONGODB_URI` önceliklidir. `.env` içine uzun, rastgele bir `JWT_SECRET` ve `JWT_EXPIRES_IN=1h` yazın. Gerçek secret'ı veya Atlas parolasını repoya koymayın. `JWT_SECRET` yoksa sunucu başlamaz.

Sprint 8 veritabanını kullanmaya devam ediyorsanız, sunucuyu başlatmadan önce `npm run migrate:dates` çalıştırın. Bu komut eski metin tarihlerini dönüştürür ve mevcut kayıtları, kimlikleri ve tarih değerlerini korur.

**Yalnızca örnek veriyle sıfırlamak istediğiniz veritabanında** `npm run seed` çalıştırın. Komut, seçili veritabanının kullanıcılarını ve etkinliklerini temizler; rastgele parolası hash olarak saklanan bir örnek kullanıcıyla altı örnek etkinlik ekler. Mevcut kayıtları korumak istiyorsanız seed komutunu çalıştırmayın. Sunucuyu `npm run dev` ile başlatın.

## API istekleri ve erişim

| İstek | Erişim | Başarılı yanıt | Beklenen hatalar |
| --- | --- | --- | --- |
| `GET /health` | Herkese açık | `200` · Sunucu durumu ve öğrenci numarası | — |
| `POST /auth/register` | Herkese açık | `201` · `{ _id, name, email }` | `400` eksik alan veya kısa parola · `409` kayıtlı e-posta |
| `POST /auth/login` | Herkese açık | `200` · `{ token, user }` | `401` yanlış parola veya kayıtsız e-posta |
| `GET /auth/me` | Bearer token | `200` · Oturumdaki kullanıcının `{ _id, name, email }` bilgileri | `401` eksik veya geçersiz token |
| `GET /events` | Herkese açık | `200` · Tarihe göre sıralanan etkinlikler | — |
| `GET /events?search=atölye&category=Atölye` | Herkese açık | `200` · Başlık ve kategoriye göre filtrelenen etkinlikler | — |
| `GET /events/upcoming` | Herkese açık | `200` · Bugün ve sonrasındaki etkinlikler, tarih ve saat sırasıyla | — |
| `GET /events/:id` | Herkese açık | `200` · Tek etkinlik | `404` geçersiz veya bulunmayan kimlik |
| `POST /events` | Bearer token | `201` · Kaydedilen etkinlik. `owner` token sahibinin kimliğidir | `400` geçersiz veri · `401` eksik veya geçersiz token |
| `PATCH /events/:id` | Bearer token ve etkinlik sahipliği | `200` · Güncellenen etkinlik | `400` geçersiz veri · `401` eksik veya geçersiz token · `403` başkasının etkinliği · `404` geçersiz veya bulunmayan kimlik |
| `DELETE /events/:id` | Bearer token ve etkinlik sahipliği | `204` · Boş yanıt | `401` eksik veya geçersiz token · `403` başkasının etkinliği · `404` geçersiz veya bulunmayan kimlik |

Korumalı isteklerde `Authorization: Bearer <token>` başlığını gönderin. Kullanıcı yanıtlarında `passwordHash` bulunmaz. Hata yanıtları `{ "error": { "message": "..." } }` biçimindedir.

`PATCH` yalnızca gönderilen etkinlik alanlarını değiştirir. Boş gövde, geçersiz alan değeri veya korunan alanları değiştirme girişimi `400` döndürür.

## Postman ve Newman

`requests/kampus-api.json` Sprint 9 koleksiyonudur; geçmiş çalışma için korunmuştur. Sprint 10 için `requests/kampus-api-sprint10.json` dosyasını Postman'e aktarın. Yerel backend çalışırken koleksiyonu sırayla çalıştırın; iki kullanıcı, token'lar ve test etkinliği otomatik oluşturulur. İsterseniz tek tek istekleri de açıp yanıt kodlarını gösterebilirsiniz.

```powershell
newman run requests/kampus-api-sprint10.json
```

Bu koleksiyonda 19 istek ve 41 doğrulama vardır. `npm test` ayrı bir test veritabanında aynı auth ve sahiplik davranışlarını, ayrıca seed'in tekrar çalışmasını sınar. Yerel veritabanına gerçek kullanıcılara ait bilgi koymadan önce demo kullanıcıların test amaçlı oluşturulduğunu unutmayın.

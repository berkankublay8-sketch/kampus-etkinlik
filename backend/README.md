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

## Herkese açık etkinlik istekleri

Hata yanıtları `{ "error": { "message": "..." } }` biçimindedir.

| İstek | Başarı | İstemci hatası |
| --- | --- | --- |
| `GET /health` | 200, hizmet durumu ve öğrenci numarası | — |
| `GET /events` | 200, tarihe göre sıralı etkinlikler | — |
| `GET /events?search=atölye&category=Atölye` | 200, başlık araması ve kategori filtresi birlikte uygulanır | — |
| `GET /events/upcoming` | 200, bugün ve sonrasındaki etkinlikler, tarih ve saat sırasıyla | — |
| `GET /events/:id` | 200, tek etkinlik | 404 |

## Sprint 10: kayıt, giriş ve yetki

| İstek | Başarı | İstemci hatası |
| --- | --- | --- |
| `POST /auth/register` | 201, `{ _id, name, email }` | eksik alan veya kısa parola 400; kayıtlı e-posta 409 |
| `POST /auth/login` | 200, `{ token, user }` | yanlış parola veya kayıtlı olmayan e-posta 401 |
| `GET /auth/me` | 200, `{ _id, name, email }` | token yoksa veya geçersizse 401 |
| `POST /events` | 201, owner token sahibinin `_id` değeri | token yoksa 401; geçersiz veri 400 |
| `PATCH /events/:id` | 200, güncellenen etkinlik | geçersiz veri 400; geçersiz veya eksik token 401; başkasının etkinliği 403; kayıt yoksa 404 |
| `DELETE /events/:id` | 204 | token yoksa 401; başkasının etkinliği 403; kayıt yoksa 404 |

Korumalı isteklerde `Authorization: Bearer <token>` başlığını gönderin. `GET /events`, `GET /events/:id`, arama ve yaklaşan etkinlikler herkese açıktır. Etkinlik `owner` alanı yalnızca doğrulanmış token'dan belirlenir. Kullanıcı yanıtlarında `passwordHash` bulunmaz.

`PATCH` yalnızca gönderilen etkinlik alanlarını değiştirir. Boş gövde, geçersiz alan değeri veya korunan alanları değiştirme girişimi `400` döndürür.

## Postman ve Newman

`requests/kampus-api.json` Sprint 9 koleksiyonudur; geçmiş çalışma için korunmuştur. Sprint 10 için `requests/kampus-api-sprint10.json` dosyasını Postman'e aktarın. Yerel backend çalışırken koleksiyonu sırayla çalıştırın; iki kullanıcı, token'lar ve test etkinliği otomatik oluşturulur. İsterseniz tek tek istekleri de açıp yanıt kodlarını gösterebilirsiniz.

```powershell
newman run requests/kampus-api-sprint10.json
```

Bu koleksiyonda 19 istek ve 41 doğrulama vardır. `npm test` ayrı bir test veritabanında aynı auth ve sahiplik davranışlarını, ayrıca seed'in tekrar çalışmasını sınar. Yerel veritabanına gerçek kullanıcılara ait bilgi koymadan önce demo kullanıcıların test amaçlı oluşturulduğunu unutmayın.

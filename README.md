# Randevu API

## 🇹🇷 Türkçe
Berber, kuaför gibi küçük işletmeler için randevu API'si. TypeScript + Node.js, sıfır bağımlılık.

**Özellikler:** boş saatleri listeleme, randevu alma, çifte rezervasyon engeli, yönetici listeleme/iptal, testler.

**Kurulum** (Node.js 22.18+):
```bash
ADMIN_TOKEN=gizli-anahtar npm start   # http://localhost:3000
npm test
```
**Kurallar:** 09:00-18:00 arası 30 dakikalık randevular, Türkiye saati. Veriler `data.json` dosyasında tutulur (tek sunucu için).

**Yol haritası:** web arayüzü, PostgreSQL, hizmet/personel seçimi, hız sınırlama.

## 🇬🇧 English
Appointment booking API for small businesses such as barbers and hair salons. TypeScript + Node.js, zero dependencies.

**Features:** free slot listing, booking, double-booking protection, admin list/cancel, tests.

**Setup** (Node.js 22.18+):
```bash
ADMIN_TOKEN=your-secret npm start   # http://localhost:3000
npm test
```
**Rules:** 30-minute slots between 09:00 and 18:00, Türkiye time. Data is stored in `data.json` (single server only).

**Roadmap:** web UI, PostgreSQL, service/staff selection, rate limiting.

## API
| Method | Path | Auth | Açıklama / Description |
|---|---|---|---|
| GET | `/slots?date=YYYY-MM-DD` | - | Boş saatler / Free slots |
| POST | `/appointments` | - | Randevu al / Book (`name`, `phone`, `date`, `time`) |
| GET | `/appointments` | Bearer | Tümü / List all |
| DELETE | `/appointments/:id` | Bearer | İptal / Cancel |

## Author / Geliştirici
- GitHub: [@cankulyas](https://github.com/cankulyas)
- Discord: @cankulyas

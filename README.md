# Var mı Artıran?

Herkesin 20 lirası var. Parçalar tek tek satılır, en iyi 5 parçalık takımı kuran kazanır. 2-6 kişi, her biri kendi telefonunda.

## Kurulum
1. **Supabase:** `supabase/kurulum.sql` dosyasının tamamını SQL Editor'a yapıştır, Run'a bas.
2. **Vercel:** Bu depoyu bağla. İki ayar ekle, sonra yeniden yayınla (Redeploy):
   - `SUPABASE_URL`: Project URL (`https://....supabase.co`)
   - `SUPABASE_KEY`: **Publishable key** (`sb_publishable_...`). Gizli anahtarı (`sb_secret_...`) girme, girersen yayın durur.

## Dosyalar
- `kaynak/themes.js`: hazır temalar. Her parça `["ad", gizli puan 5-10]`.
- `kaynak/main.js`: ekranlar ve tek telefon oyunu. `kaynak/oda.js`: gerçek odalar.
- `kaynak/gorunum.js`, `kaynak/style.css`: sahne, mezatçı ve görünüş.
- `supabase/kurulum.sql`: oda kuralları (teklif, süre, para, oy). Oyunun gerçek hakemi burasıdır.
- `derle.mjs`: Vercel'in çalıştırdığı birleştirme adımı.

Uygulama henüz arama motorlarına kapalı: `kaynak/app.html` içindeki `noindex` satırı herkese açılınca silinecek.

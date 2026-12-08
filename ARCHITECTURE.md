# Tap Məni — Arxitektura

Funksiyalar üçün `PRD.md`, görünüş üçün `DESIGN.md` faylına əməl et.

## 1. Texnologiyalar
Next.js (son stabil, App Router), TypeScript, Tailwind CSS, `next-intl`, `next-themes`, Supabase (PostgreSQL, Auth, Storage), Resend, `qrcode`, `zod`, Vercel, Vercel Web Analytics (cookie-siz), Vercel Cron.

## 2. Qovluq strukturu
```
app/            səhifələr, manifest
components/     UI komponentləri
messages/       az.json (sonra en.json, ru.json)
lib/supabase/   brauzer və server müştəriləri
lib/validation/ zod sxemləri
lib/actions/    server əməliyyatları
lib/email/
supabase/migrations/
tests/
```
Bütün interfeys mətnləri `messages/az.json` faylında olsun.

## 3. Verilənlər bazası

### profiles
user_id uuid (əsas açar, `auth.users`, cascade), display_name text (1–50), email_notifications boolean default true, consented_at timestamptz, deletion_requested_at timestamptz null.

### items
| Sahə | Tip | Qeyd |
|---|---|---|
| id | uuid | əsas açar |
| owner_id | uuid | `auth.users`, cascade |
| code | text | unikal, təsadüfi, ən azı 10 simvol |
| name | text | 1–50 |
| type | text | `pet`, `key`, `bag`, `wallet`, `electronics`, `documents` |
| note | text | maks. 200 |
| photo_path | text | null |
| phone | text | null |
| show_call, show_whatsapp | boolean | default false |
| breed, color | text | maks. 40, yalnız `pet` |
| age_text | text | maks. 20, yalnız `pet` |
| temperament | text | maks. 200, yalnız `pet` |
| is_active | boolean | default true |
| is_lost | boolean | default false |
| lost_date | date | null |
| lost_message | text | maks. 300 |
| reward_note | text | maks. 100 |
| scan_count | integer | default 0 |
| created_at, updated_at | timestamptz | |

### conversations
id, item_id (`items`, cascade), token_hash (unikal, SHA-256), finder_name (maks. 50), status (`open`, `closed`, `reported`), last_notified_at, created_at, updated_at.

### messages
id, conversation_id (cascade), sender (`owner`, `finder`), body (1–500), latitude, longitude (yalnız tapan, null), read_at, created_at.

### reports
id, conversation_id (cascade), reason (`spam`, `abuse`, `fraud`, `other`), note (maks. 300), created_at.

Məhdudiyyətlər bazada `check` ilə də yazılsın. 10 əşya limiti bazada trigger ilə qorunsun (eyni anda göndərilən sorğular limiti keçməsin). İndekslər: `items.owner_id`, `items.code`, `conversations.item_id`, `conversations.token_hash`, `messages(conversation_id, created_at)`.

## 4. Server əməliyyatları
| Əməliyyat | Kim |
|---|---|
| completeOnboarding, updateProfile | Sahib |
| createItem, updateItem, deleteItem | Sahib |
| setItemActive, regenerateCode, setLostMode | Sahib |
| recordScan(code) | Açıq |
| startConversation(code, body, name?, location?) | Tapan |
| sendFinderMessage(token, body, location?) | Tapan |
| getFinderConversation(token) | Tapan |
| sendOwnerReply, markRead, setConversationStatus, deleteConversation | Sahib |
| reportConversation(id, reason, note?) | Sahib |
| requestAccountDeletion, restoreAccount | Sahib |
| purgeDeletedAccounts | Cron, gündə 1 dəfə |

Hər əməliyyat serverdə `zod` ilə yoxlanılır, sahiblik və çat statusu da yoxlanılır. Cron `CRON_SECRET` ilə qorunur.

## 5. Təhlükəsizlik
- Bütün cədvəllərdə Row Level Security aktiv.
- Sahib yalnız öz sətirlərini görür. Anonim rolun cədvəllərə çıxışı yoxdur.
- `scan_count`, `code` və çat statusu `reported` brauzerdən birbaşa dəyişdirilə bilməz.
- Token ən azı 32 təsadüfi bayt, bazada yalnız hash.
- `/t/*` və `/c/*` səhifələri `noindex`, `Referrer-Policy: no-referrer`.
- Statistikaya `/t/[code]`, `/c/[token]` və panel ID-ləri real dəyərlə göndərilməsin.
- Tapan səhifəsi yalnız göstəriləcək sahələri alır. Nömrə yalnız düymə açıq olanda.
- Şəkil private bucket-də, vaxtı məhdud keçidlə. Serverdə tipi yoxlanılır, yenidən kodlaşdırılır (EXIF/GPS silinir). Platformanın sorğu ölçüsü limiti nəzərə alınsın: böyük şəkil yükləmədən əvvəl kiçildilsin.
- Limitlər: etiket üçün saatda 5 yeni yazışma, çatda saatda 20 tapan mesajı, honeypot sahəsi.
- Mətnlər HTML kimi icra edilmir.
- Gizli açarlar yalnız serverdə.
- Gözləmədə olan hesabın etiketləri və çatları serverdə bağlı sayılır.

## 6. Çat və e-poçt
- Açıq çat hər 10 saniyədə yenilənir, arxa planda dayanır.
- Sahibə bildiriş: yazışma üçün 10 dəqiqədə maks. 1, ayar açıqdırsa.
- Şikayət e-poçtu `SUPPORT_EMAIL` ünvanına gedir.
- E-poçt xətası mesajın saxlanmasına mane olmur.
- `https://wa.me/<rəqəmlər>` və `tel:+994...`.

## 7. PWA və görünüş
- Manifest: ad "Tap Məni", ikonlar 192 və 512px, `standalone`, `start_url` = `/dashboard`.
- Şəxsi məlumat və çat oflayn keşlənmir.
- Tema: sistem ayarı ilkin, istifadəçi dəyişə bilər.

## 8. Mühit dəyişənləri
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
RESEND_API_KEY=
EMAIL_FROM=
SUPPORT_EMAIL=
CRON_SECRET=
NEXT_PUBLIC_SITE_URL=
```

## 9. Qurulma ardıcıllığı
Hər mərhələni test et, sonra növbətiyə keç.
1. Layihə, dizayn komponentləri, tema, `az.json`
2. Baza, RLS, limit trigger-i
3. Giriş və ilk giriş təsdiqi
4. Əşyalar, şəkil, QR, söndürmə, yeni kod
5. Tapan səhifəsi, itirilib rejimi, skan sayı
6. Çat, məkan, hazır mesajlar, bağlama, şikayət
7. E-poçt, ayarlar, hesab silmə və cron
8. Ana səhifə, məxfilik, PWA, statistika
9. Tam test: PRD-dəki yoxlama siyahısı, Android və iPhone

## 10. Domen və e-poçt (vacib)
- Hazırda pulsuz Vercel ünvanı istifadə olunur.
- `destek@...` ünvanı və istifadəçilərə e-poçt göndərmək üçün öz domeni lazımdır.
- Domen alınana qədər: giriş Google ilə test edilsin, e-poçt yalnız test ünvanında yoxlanılsın, `SUPPORT_EMAIL` mövcud şəxsi ünvan olsun.
- QR ünvanı `NEXT_PUBLIC_SITE_URL/t/[code]`. Real etiketləri daimi domen seçildikdən sonra çap et.
- Məkan yalnız HTTPS ilə işləyir.

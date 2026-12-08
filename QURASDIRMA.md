# Tap Məni — qurulma və yoxlama

Bu layihənin canlı işləməsi üçün ayrıca Supabase layihəsi, HTTPS üzərində yerləşdirmə və e-poçt xidməti lazımdır. `.env.example` əsasında `.env.local` yaradın. Gizli açarları paylaşmayın və Git-ə əlavə etməyin.

1. Supabase layihəsi yaradın; URL, publishable key və yalnız serverdə saxlanılan secret/service role key dəyərlərini mühit dəyişənlərinə əlavə edin.
2. SQL Editor və ya migration aləti ilə `supabase/migrations` qovluğundakı SQL fayllarını nömrə sırası ilə tətbiq edin. Bunları əvvəlcə test layihəsində yoxlayın.
3. Supabase Authentication-da Google və e-poçt girişini qurun; Site URL və redirect siyahısına saytın HTTPS ünvanını və `/auth/callback` ünvanını əlavə edin.
4. `NEXT_PUBLIC_SITE_URL` üçün daimi HTTPS ünvanını yazın. Real QR etiketləri yalnız bu ünvan hazır olduqdan sonra çap edin: localhost başqa cihazların özünə işarə edir.
5. Bildirişlər üçün Resend açarı və təsdiqlənmiş göndərən ünvanı (`RESEND_API_KEY`, `EMAIL_FROM`), şikayətlər üçün `SUPPORT_EMAIL` təyin edin.
6. Avtomatik silmə üçün uzun təsadüfi `CRON_SECRET` təyin edin və gündəlik cron-un `/api/cron/purge-accounts` ünvanını `Authorization: Bearer <CRON_SECRET>` başlığı ilə çağırdığını təsdiqləyin. `vercel.json` Vercel cron üçün nümunədir. Plan limitlərini və cron qeydlərini yoxlayın.
7. İki ayrı test hesabı və iki cihazla giriş, əşya yaratma, QR oxuma, yazışma, bildiriş, məkan, şəkil, şikayət, 7 günlük bərpa və silmə, eləcə də başqa hesaba girişin rəddini yoxlayın. Cron üçün ayrıca test layihəsində tarixləri idarə edərək sınaq aparın.

Canlı açılışdan əvvəl məxfilik mətnini hüquqi baxımdan yoxlayın. Demo yalnız brauzer daxilində nümunədir və məlumatlar paylaşılmır.

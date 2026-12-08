# Tap Məni — Məhsul Tələbləri (PRD)

Dizayn üçün `DESIGN.md`, texniki qaydalar üçün `ARCHITECTURE.md` faylına əməl et.

## 1. Ümumi təsvir
Tap Məni ağıllı QR etiket sistemidir. Sahib əşyasına QR etiket yapışdırır. Tapan şəxs kodu oxudur, sahiblə sayt daxilində yazışır və istəsə məkanını paylaşır.

- Dil: Azərbaycan dili (struktur sonradan `en` və `ru` əlavə etməyə hazır)
- Müraciət tərzi: bütün mətnlərdə rəsmi "siz"
- Qiymət: pulsuz
- Platforma: telefona uyğun veb sayt, ana ekrana əlavə edilə bilən (PWA)
- Açıq və qaranlıq rejim
- Əşya növləri: ev heyvanı, açar, çanta, pul qabı, telefon və ya qulaqlıq, sənəd qovluğu

## 2. Rollar
| Rol | Hesab | Nə edə bilir |
|---|---|---|
| Sahib | Google və ya e-poçt keçidi, 16 yaşdan yuxarı | Əşyaları və yazışmaları idarə edir |
| Tapan | Yoxdur | QR oxudur, yazışır, məkan paylaşır, icazə varsa zəng edir və ya WhatsApp yazır |
| Sayt sahibi | Yoxdur (admin paneli yoxdur) | Şikayət və əlaqə e-poçtlarını alır |

İlk girişdə sahib "16 yaşım tamam olub və məxfilik qaydaları ilə razıyam" qutusunu işarələməlidir. İşarələmədən davam etmək olmur.

## 3. Səhifələr
| Ünvan | Məzmun |
|---|---|
| `/` | Tanıtım, 3 addım, suallar, əlaqə |
| `/login` | Giriş |
| `/welcome` | Ad və yaş təsdiqi (ilk giriş) |
| `/dashboard` | Əşyalar, oxunmamış mesaj və skan sayı |
| `/dashboard/new` | Yeni əşya |
| `/dashboard/items/[id]` | Redaktə, QR, rejimlər, yazışmalar, silmə |
| `/dashboard/chats/[id]` | Sahibin çatı |
| `/dashboard/account` | Ad, bildirişlər, görünüş, çıxış, hesabı silmə |
| `/t/[code]` | Tapan səhifəsi |
| `/c/[token]` | Tapanın gizli çatı |
| `/privacy` | Məxfilik qaydaları |

Giriş etməyən `/dashboard` açsa, `/login` səhifəsinə yönləndirilir.

## 4. Əşya sahələri
Bir sahibdə maksimum **10** əşya. Limit dolanda: "Maksimum 10 əşya əlavə edə bilərsiniz".

| Sahə | Qayda |
|---|---|
| Ad | Məcburi, 1–50 simvol |
| Növ | Məcburi |
| Qeyd | İstəyə bağlı, maks. 200 |
| Şəkil | İstəyə bağlı, 1 ədəd, JPG, PNG, WebP, maks. 5 MB |
| Telefon | `+994` və 9 rəqəm. Düymə açılarsa məcburi |
| Zəng, WhatsApp | Ayrıca açılır, ilkin olaraq bağlı |
| Cins, rəng | Yalnız heyvan, istəyə bağlı, hər biri maks. 40 |
| Yaş | Yalnız heyvan, istəyə bağlı, maks. 20 (məsələn "3 yaş") |
| Xarakter qeydi | Yalnız heyvan, istəyə bağlı, maks. 200 |

Nömrəni açanda: "QR-ı oxudan hər kəs nömrənizi görə bilər".

## 5. QR etiket
- Yalnız tək PNG yüklənir.
- **Söndürmək:** tapan "Bu etiket aktiv deyil" görür və yeni yazışma aça bilmir. Mövcud yazışmalar davam edir. Yenidən açmaq olur.
- **Yeni QR yaratmaq:** təsdiq istənilir: "Köhnə çap olunmuş etiket işləməyəcək". Əşya və yazışmalar qalır.

## 6. İtirilib rejimi
Sahələr: itirildiyi tarix (məcburi, gələcək olmaz), xüsusi mesaj (maks. 300), mükafat qeydi (maks. 100). Tapan səhifəsinin yuxarısında "Bu əşya itirilib!" bloku görünür.

## 7. Skan sayı
Tapan səhifəsinin açılışları sayılır və yalnız sahibə göstərilir. Sahibin öz açılışı sayılmır. Eyni brauzer 30 dəqiqədə bir dəfə sayılır. Skan barədə e-poçt göndərilmir. Skan edənin kimliyi saxlanılmır.

## 8. Yazışma
- Tapan ilk mesajı yazır (maks. 500), istəsə adını (maks. 50) və məkanını əlavə edir.
- Hazır mesajlar (toxunanda sahəyə yazılır, redaktə olunur):
  - "Salam, əşyanız məndədir."
  - "Onu harada təhvil verə bilərəm?"
  - "Onu təhlükəsiz yerə qoymuşam."
- Göndərdikdən sonra: "Cavabı görmək üçün bu keçidi saxlayın" və "Keçidi kopyala". Eyni brauzerdə "Çata qayıt" görünür.
- Sahib: cavab yazır, **bağlayır**, **şikayət edir** və ya silir.
- Bağlı çat: tarixçə görünür, heç kim yaza bilmir: "Bu yazışma bağlanıb". Sahib yenidən aça bilər (şikayət edilmiş çat istisna).
- Şikayət: səbəb seçilir (spam, təhqir, fırıldaq, digər), qeyd (maks. 300). Çat avtomatik bağlanır və sayt sahibinə e-poçt gedir.

## 9. Bildirişlər
Yeni tapan mesajında sahibə e-poçt gedir. Hesab ayarlarından söndürmək olur. Giriş e-poçtları söndürülmür.

## 10. Hesab
- Profil: görünən ad (1–50). Tapana çatda bu ad göstərilir.
- Hesabı silmək: təsdiq istənilir. Hesab **7 gün** gözləmədə qalır, bu müddətdə etiketlər aktiv deyil və çatlar bağlıdır.
- 7 gün ərzində daxil olan sahib "Hesabı bərpa et" seçə bilər.
- 7 gündən sonra bütün məlumat və şəkillər birdəfəlik silinir.
- Gözləmə olmadan saxlanma: yazışma və məkan sahib silənə qədər qalır.

## 11. Ana səhifə
Sıra: başlıq və "Başla" → 3 addım → suallar → əlaqə.

Tez-tez verilən suallar:
| Sual | Cavab |
|---|---|
| Xidmət pulludur? | Xeyr, pulsuzdur. |
| Tapan tətbiq yükləməlidir? | Xeyr, telefon kamerası kifayətdir. |
| Nömrəm görünəcək? | Yalnız siz icazə versəniz. |
| Bu GPS izləyicisidir? | Xeyr. Məkan yalnız tapan paylaşanda gəlir. |
| Etiket zədələnsə? | Paneldən QR-ı yenidən yükləyib çap edin. |

Əlaqə: dəstək e-poçtu keçidi.

## 12. Xəta və boş vəziyyətlər
| Hal | Mətn |
|---|---|
| Etiket yoxdur, söndürülüb və ya silinib | "Bu etiket aktiv deyil" |
| Yanlış çat keçidi | "Bu yazışma mövcud deyil" |
| Boş mesaj | "Mesaj yazın" |
| Yanlış şəkil | "JPG, PNG və ya WebP, maksimum 5 MB" |
| Yanlış nömrə | "Nömrəni +994XXXXXXXXX formatında yazın" |
| Məkan alınmadı | "Məkan alınmadı. Mesajı onsuz da göndərə bilərsiniz" |
| Limit aşılıb | "Bir az sonra yenidən cəhd edin" |
| İnternet yoxdur | "İnternet bağlantısını yoxlayın" (yazılan mətn itmir) |
| Əşya yoxdur | "Hələ əşyanız yoxdur" |
| Yazışma yoxdur | "Hələ mesaj yoxdur" |

## 13. Məxfilik səhifəsi
Hansı məlumat toplanır (e-poçt, ad, əşya məlumatı, şəkil, nömrə, mesaj, məkan, skan sayı), nə üçün, kim görür, nə qədər saxlanılır, necə silinir, tapanın silinmə üçün müraciət ünvanı. Göndərməzdən əvvəl tapan görür: "Mesajınız və məkanınız sahib silənə qədər saxlanılır". Mətn yayımdan əvvəl hüquqi baxımdan yoxlanılmalıdır.

## 14. İlk versiyaya daxil DEYİL
Ödəniş, SMS, push bildiriş, admin paneli, native tətbiq, çatda fayl, A4 PDF və dairəvi etiket, heyvanın sağlamlıq qeydi.

## 15. Hazır olma yoxlaması
- [ ] 11-ci əşya yaradılmır
- [ ] Söndürülmüş və köhnə QR işləmir
- [ ] İtirilib bloku açılıb-bağlanır
- [ ] Bağlı nömrə tapan səhifəsinin mənbəyində yoxdur
- [ ] İki telefon arasında yazışma işləyir
- [ ] Bağlanmış və şikayət edilmiş çata yazmaq olmur
- [ ] Bildiriş söndürüləndə e-poçt getmir
- [ ] Başqa sahibin məlumatını açmaq mümkün deyil
- [ ] 7 günlük bərpa və sonrakı silinmə işləyir
- [ ] Açıq və qaranlıq rejimdə mətnlər oxunur

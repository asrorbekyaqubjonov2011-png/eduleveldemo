# Master V13 davom etmoqda

| № | Band | Holat | Dalil | Qolgan qabul mezoni |
|---|---|---|---|---|
| 01 | Bosh sahifa premium redesign | IMPLEMENTED | Yangi optik hero, CTA, SSR va Chromium ekranlari | Site Builder tahrirlash oqimi va oldin/keyin vizual qabul |
| 02 | Apple-inspired Liquid Glass | IMPLEMENTED | Light/dark glass tokenlari, header, avatar, Mini App, Student/Owner atmosfera hamda 95+ SSR o‘quv sahifasining hero/section/CTA materiallari | Kontrast va qolgan ichki komponentlar auditi |
| 03 | Scrolling animatsiyalar | IMPLEMENTED | CSS scroll timeline, native fallback, sahifa almashuvi; ichki route-stage/nav mikromotionlari scroll paytida pauza qiladi, reduced-motion rejimida bekor qilinadi | Touch qurilmada kadr va scroll o‘lchovi |
| 04 | Mobil va desktop | IMPLEMENTED | Chromium, WebKit, Firefox va Linux Microsoft Edge public holatlari; yangi o‘quv shabloni 390/1440 px light/dark’da overflow’siz | Haqiqiy Android va qolgan interaktiv holatlar |
| 05 | EduBek avatar | LOCAL_VERIFIED | SVG visor, tana va EduLevel identifikatsiyasi. Voice PNG | — |
| 06 | EduBek mimika/lip-sync | IMPLEMENTED | Bosh, blink, playback va browser word-boundary | Haqiqiy mikrofon va fonema bo‘yicha sinov |
| 07 | AI real streaming | IMPLEMENTED | Stream unit testlari; Writing/Speaking va Owner AI browser request→provider `AbortSignal`; Owner Stop/Retry Chromium kontrakti | Jonli tasdiqlangan bepul provayderda matn oqimi |
| 08 | AI bo‘sh/error javob | IMPLEMENTED | Empty/reasoning-only unit va no-key 503 regression | Jonli limit xatti-harakati va barcha retry holatlari |
| 09 | AI tezligi | BLOCKED | Gemini model katalogiga qisqa cold discovery budjeti | Tasdiqlangan bepul hisoblar va jonli TTFT p50/p95 |
| 10 | 8 AI provider benchmark | BLOCKED | Sakkiz adapter sintetik kontrakt sinovidan o‘tdi | Hisob va model bo‘yicha bepul limit dalili |
| 11 | Free-only mode | IMPLEMENTED | Gemini katalogi va Jev OpenRouter fail-closed | Hisob eligibility va barcha entry point auditi |
| 12 | Ovozli suhbat | IMPLEMENTED | Bekor qilish, barge-in, bosqichli timing, mikrofon cleanup, STT network va ishga tushish xatolaridan tiklanish Chromium fixture sinovi; delayed auto-listen stop/yopish/unmountda bekor qilinadi | Qurilma mikrofon va real TTS bilan sinov |
| 13 | IELTS | IMPLEMENTED | IELTS Reading/Listening grading fixture; Mashqlar serverda track bo‘yicha ajratiladi; Writing AI review cancellation/retry va submitdan keyingi mobil oqim Chromium’da o‘tdi | Jonli tasdiqlangan bepul Writing/Speaking bahosi hamda real audio ijrosi |
| 14 | CEFR | INVENTORIED | CEFR Reading/Listening grading fixture; barcha Mashqlar endi serverda IELTS/CEFR/General track bo‘yicha ajratiladi | A1–B2 haqiqiy kontent, audio va natijalar |
| 15 | General English | IMPLEMENTED | Reading, Listening, Grammar, Tarjima, Mock va lug‘at: track ruxsati, transkript himoyasi, autosave/resume, server grading, 6-skill progress, server-tasdiqli flashcard va race-safe Blitz; ochiq tarjimaga soxta ball berilmaydi | Haqiqiy audio/kontent va jonli AI bahosi bilan yakuniy ssenariylar |
| 16 | Placement Test | LOCAL_VERIFIED | 44 lokal API, 17 brauzer, XLSX/DOCX, autosave retry va oxirgi urinish expiry | Production smoke release bilan bog‘liq |
| 17 | Mock Test | IMPLEMENTED | Draft, sessiya, grading, general track ruxsati, mehmon identifikatori, tartibli autosave va Chromium mobil brauzer sinovi; mavzuli paketlarda qat’iy answer-key validatsiyasi va student projection | Expiry va barcha ochiq/cheklangan testlar |
| 18 | Kutubxona | IMPLEMENTED | Tarifni joyida yangilash, serverda kontentni cheklash, xavfsiz URL/strukturaviy validatsiya va minimal legacy payload CI kontrakti | Tarixiy tashqi public PDF URL va to‘liq brauzer oqimi |
| 19 | Video darslar | INVENTORIED | 15 lesson API tekshiruvi; native progress pause/timeupdate bilan birga unmountda ham saqlanadi, YouTube API timeout retryable | Haqiqiy YouTube/Bunny video, subtitle va resume playback |
| 20 | VIP tizimi | IMPLEMENTED | Parallel VIP xaridi, Edu Coin mukofoti, depozit qarori, stale update; Owner tarif narxi/ID validatsiyasi, mobil create/reject sinovi | Barcha tarif va moliya amallari bo‘yicha yakuniy qamrov |
| 21 | Profil tizimi | IMPLEMENTED | HTTPS profil, server session, guest-only cache, bloklangan browser storage va refresh paytida oxirgi o‘quvchi holatini olish; boshqa o‘quvchi proyeksiyasi reyting maydonlari bilan cheklangan | Google OAuth, Telegram account link va barcha profil amallari |
| 22 | Owner Panel | IMPLEMENTED | Owner qidiruvi/logout/session; ustoz rasmi/Site Builder; stale-balance, kutubxona/VIP/Edu Coin validatsiyasi; kurs/test/natija va EduBek sozlamalari server reject holatini saqlaydi; Global analitika real yozuvlarni qayta hisoblaydi; Owner AI Stop/Retry CI’da o‘tgan | Qolgan boshqaruv amallari va real integratsiyalar |
| 23 | Telegram bot | BLOCKED | 33 Telegram fake API tekshiruvi: webhook secret/idempotency, atomik account link, owner identity, direct/broadcast failure truthfulness, preference persistence, sayt bilan parallel depozit tasdiqlash va privacy delete | BotFather, haqiqiy opt-in chat va webhook |
| 24 | Telegram Mini App | IMPLEMENTED | Mini App HMAC route va oltita browser shortcut | Haqiqiy Telegram ilovasi hamda link oqimi |
| 25 | Supabase | IMPLEMENTED | 7 migration: barcha app jadvallarida RLS va server-only Data API grant lockdown; production read-only agregat | Yangi migration CI va production backup/restore gate |
| 26 | Firebase | BLOCKED | Firebase token verifikatsiyasi kodda | Firebase Console va Google OAuth |
| 27 | Server optimizatsiyasi | LOCAL_VERIFIED | `db/all` snapshot proyeksiyasi, 24 MiB byte-limitli TTS LRU, lokal RSS/CPU/latency o‘lchovi | Renderda uzluksiz ishlash profili |
| 28 | DB pooling | LOCAL_VERIFIED | 8 connection pool, 3 faol snapshot, 32 FIFO queue, bounded connection/statement/query timeout; Supabase health read-only wait 0 | Production Render pool telemetriyasi |
| 29 | Load test | LOCAL_VERIFIED | Ketma-ket 2×2800 so‘rov, 0 HTTP 503, recovery 200; 24 parallel p95 222/241 ms, RSS 453864/408320 KiB | Uzoq soak, Render profil va production sig‘imi |
| 30 | SEO | IMPLEMENTED | Canonical, sitemap, robots, preview cheklovi; Owner IndexNow 503/retry va SEO mutation recovery Chromium’da o‘tdi | Search Console va production indeks dalili |
| 31 | Har bir tugma/funksiya | INVENTORIED | 100 public route va 40 role/tab ssenariysi | Har bir tugma, role va mutatsiya |
| 32 | Regression tests | CI_VERIFIED | `70856af`: 248/248 unit va barcha disposable-DB/browser/bot suite’lari yashil | Production release SHA uchun yakuniy smoke |
| 33 | Production build | CI_VERIFIED | `70856af`: TypeScript, ESLint 0/0, unit va 110 sahifali Next.js build | Production release SHA uchun qayta tekshiruv |
| 34 | Screenshotlar | IMPLEMENTED | Public va protected desktop/tablet/mobile PNG | Qolgan modallar, to‘liq bir xil before/after va real qurilmalar |
| 35 | GitHub source-code handoff | CI_VERIFIED | `70856af` ikki CI tekshiruvi, lockfile, konfiguratsiya, migratsiya va assetlar; barcha kod PR #1 da | Production release SHA faqat tashqi gate ochilgach belgilanadi |
| 36 | Render production deploy | BLOCKED | www CNAME va production sitemap fingerprint edu-level.onrender.com bilan mos | Render production service ID, branch, deploy SHA, backup va ruxsat |

Jadvaldagi status tegishli dalil darajasini bildiradi. Hozirgi checkout va CI dalillari yakuniy release SHA uchun qayta tekshiriladi. Production tasdiqlangan bandlar 0/36.

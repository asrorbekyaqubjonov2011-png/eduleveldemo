# Izolyatsiyalangan yuklama va dependency xavfsizligi

Bazaviy commit `2cff976`. Oldingi 24 parallel mijoz sinovi 168 so‘rovdan 23 ta 503 qaytargan. Joriy muhitdagi qayta sinovda 24 mijoz bosqichida 7 ta 503 kuzatildi. Barchasidan `SERVER_BUSY` qaytdi. Admission beshta snapshot ishlayotganida yangi so‘rovni ulanish navbatiga yetmasdan rad etgan. [Bazaviy sinov](evidence/load-baseline.json)

Snapshotning faol limiti 5. Pool sig‘imi 8. Navbat qisqa parallel burstdan 24 tagacha so‘rovni 1.8 soniyagacha ushlab turadi. U javob kutish tartibini saqlaydi va bekor qilingan so‘rovni chiqaradi. Navbat sig‘imi yoki deadline tugaganda `Retry-After` bilan 503 saqlanadi. Telegram webhook tashqi retry mexanizmi va alohida ikki faol so‘rov limitidan foydalanadi. Keshdagi snapshot alohida klonlanadi. Keshdagi o‘qish uchun fingerprint qayta hisoblanmaydi.

Lokal harness queue, pool, query, cache, handler va persist bosqichlarini o‘lchaydi. Isolated serverda `EDULEVEL_FIXTURE_TIMING=1` bilan HTTP timing yoqildi. RSS va CPU namunalari Next jarayoni uchun olinadi. Aralash yukda public HTML, sitemap, snapshot API, auth session, Placement ro‘yxati va kutilgan Mini App 401 ishlatiladi. Production ish yukining sig‘imi alohida tasdiq talab qiladi.

Yuqori ogohlantirishlar PostCSS va Firestore gRPC yo‘llaridan kelgan. Next deklaratsiyasidagi PostCSS versiyasi lockfile override orqali 8.5.32 ga o‘tdi. Amaldagi Firebase App 0.16.4 va Auth 1.13.8 versiyalari bevosita dependency qilib olindi. Ilova Firebase Auth orqali Google login ishlatadi. Uning Firebase Firestore importi bo‘lmagan. Firebase CLI saqlandi. Auditda yuqori va kritik daraja 0, o‘rtacha daraja 5. Google OAuth production domenida alohida sinov talab qiladi. [Yangi audit](evidence/dependency-audit.json)

## O‘lchangan natija

| 24 mijoz | So‘rovlar | HTTP 503 | p95 | Navbat p95 | Pool p95 | Next CPU | Kuzatilgan RSS cho‘qqisi |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baza | 168 | 7 | 344 ms | — | — | — | 203 984 KiB |
| Takror 1 | 168 | 0 | 160 ms | 35 ms | 1 ms | 740 ms | 257 852 KiB |
| Takror 2 | 168 | 0 | 203 ms | 66 ms | 1 ms | 900 ms | 337 012 KiB |
| Takror 3 | 168 | 0 | 194 ms | 53 ms | 1 ms | 700 ms | 347 460 KiB |
| Ro‘yxatdan o‘tish bilan aralash | 192 | 0 | 495 ms | 357 ms | 1 ms | 1890 ms | 386 232 KiB |

O‘qish bosqichlarida kutilgan 24 ta Mini App 401 javobi bor. Har bir yugurishdan keyin sog‘liq tekshiruvi 200. Ro‘yxatdan o‘tish bilan aralash bosqichda query p95 65 ms, persist p95 97 ms. Qisqa sinovlar RSS yuqori chegarasini yoki production trafik sig‘imini aniqlamaydi. Pool acquire p95 sovuq ulanishda 107 ms gacha va iliq 24 mijozli bosqichlarda 1 ms bo‘ldi. Alohida uzun yuklama va Render monitoringi ochiq.

Uzunroq mahalliy ramp jami 2240 so‘rov yubordi. 24 parallel mijoz bosqichida 1344 so‘rov, 0 ta 503, p95 183 ms, navbat p95 67 ms, pool p95 1 ms va sog‘liq holati 200. Butun rampda Next RSS cho‘qqisi 387 640 KiB. [Davomli sinov](evidence/sustained.json)

Owner va moliya regressiyasidan keyingi lokal rampda 2240 so‘rovning hech biri 503 qaytarmadi. 24 mijoz bosqichida p95 208 ms, navbat p95 67 ms, pool p95 1 ms va Next CPU 6670 ms. 320 ta kutilgan Mini App 401 qaytdi, yakuniy health 200. O‘lchangan RSS cho‘qqisi 532 240 KiB bo‘ldi. Bu 512 MiB dan yuqori, shuning uchun bepul Render xotira chegarasi bo‘yicha alohida profil kerak. [O‘lchov](evidence/finance-load.json)

`GET /api/db/all` yangi snapshotni klonlash va qayta fingerprint qilishni kesh mavjud bo‘lganda faqat VIP gift o‘zgarishi talab etilsa bajaradi. Owner, o‘quvchi va mehmon bir xil keshdan parallel javob olganda kutubxona ruxsatlari saqlanishi tekshirildi.

## 2026-12-04 xotira xavfsizligi qayta sinovi

EduBek Gemini TTS keshi ilgari 300 ta WAV `Buffer`ni umumiy byte limitisiz saqlardi. U 48 entry, 24 MiB umumiy va 4 MiB/entry limitli LRU bilan almashtirildi; katta audio javob ishlaydi, lekin RAM keshiga olinmaydi. Snapshot admission defaulti 5 dan 3 ga tushirildi, navbat 32 so‘rov/2,5 soniyaga kengaydi. Pool 8 ulanishni saqlaydi va auth/Telegram/storage uchun kamida uchta spare ulanish qoladi. Pool, active snapshot, queue, connection/idle, statement va client query timeoutlar qat’iy diapazonli environment sozlamalariga ega.

Bir xil lokal Next jarayonida ketma-ket ikkita rampning har biri 2 800 so‘rov yubordi. Har rampda 24 parallel mijoz bosqichi 1 680 so‘rov bo‘ldi. Ikkalasida ham HTTP 503 soni 0, yakuniy recovery 200. 24 mijoz p95 222 va 241 ms, throughput 219,5 va 208,2 req/s. RSS cho‘qqilari 453 864 va 408 320 KiB; oldingi moliya rampidagi 532 240 KiB natijadan past. 240 unit test, TypeScript va 110 sahifali production build o‘tdi. Bu production sig‘imi kafolati emas; Render telemetriyasi va uzoq soak test tashqi release gate bo‘lib qoladi. [Ramp 1](evidence/memory-safe-load-1.json) · [Ramp 2](evidence/memory-safe-load-2.json)

Production Supabase read-only tekshiruvida loyiha `ACTIVE_HEALTHY`, DB hajmi 18 585 267 byte, cache hit 99,99%, kutilayotgan lock 0, faol connection wait 0 bo‘ldi. 33 public jadvalda RLS yoqilgan; policy yo‘qligi Data API uchun fail-closed, server esa alohida pool orqali ishlaydi. 24 soatlik agregat logda bitta idle `08006` uzilishidan boshqa Postgres error-state kuzatilmadi. Production ma’lumotlari o‘zgartirilmadi.

2026-11-30 qayta audit: `bun audit --production` 228 production paketida advisory topmadi. To‘liq 936 paketli tree’da 5 ta moderate transitive advisory qoldi; high va critical 0. `bun audit fix --dry-run` xavfsiz range ichida 0 ta fix topdi: zarur versiyalar `firebase-tools`, `@google-cloud/pubsub`, `gaxios`, `glob` va typography dependent range’lari bilan to‘silgan. Majburiy major override qo‘llanmadi.

Yangidan ishga tushirilgan ikki lokal jarayonda 2240 tadan so‘rov yuborildi. RSS cho‘qqisi 433 264 KiB dan 418 240 KiB gacha, 24 mijoz bosqichining p95 ko‘rsatkichi 250 ms dan 210 ms gacha tushdi. Shu bosqichda CPU vaqti 5410 ms dan 6710 ms gacha ko‘tarildi. Ikkala sinovda 503 soni 0 va health 200. Bu bitta oldin/keyin juftligi. Uzoq vaqt ishlagan instance xotirasi va production Render telemetriyasi hali tekshiriladi. [Oldin](evidence/projection-before.json) · [Keyin](evidence/projection-after.json)

# Test natijalari

## 2026-12-12 Owner AI cancellation va retry

- `70856af07f95a9da0837d4106bed95c3592126db` uchun [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/48936231305) va [disposable-DB Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/48936231276) yashil.
- Verification frozen install, TypeScript, ESLint 0 xato/0 ogohlantirish, 57 faylda 248/248 unit/regression test va 110 sahifali production buildni tasdiqladi.
- Integration barcha migrationlarni izolyatsiyalangan PostgreSQL’ga qo‘lladi va browser/auth/burst, EduBek, Placement, voice/Mini App, ta’lim, Telegram hamda Owner suite’larini o‘tkazdi. Yangi Chromium ssenariysi Owner AI so‘rovini Stop bilan bekor qilish va aynan oxirgi savolni Retry orqali muvaffaqiyatli qaytarishni tekshirdi.

## 2026-12-06 AI cancellation, premium Mashqlar va Owner SEO recovery

- `fc4ff62be3792060213e39b78b09fa921accc2bd` uchun [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47604172223) va [disposable-DB Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47604172193) yashil.
- Verification frozen install, TypeScript, ESLint 0 xato/0 ogohlantirish, 56 faylda 245 unit/regression test va 110 sahifali production buildni tasdiqladi. Ikki yangi unit test Writing/Speaking grader caller `AbortSignal`ini provider executor’iga aynan uzatishini tekshiradi.
- Integration mobil Writing’da 0→100 progress, cancellation, retry, submitdan keyingi AI review va overflow’ni; Owner SEO’da majburiy IndexNow 503, ochiq xato, retry va tiklangan real statusni tekshirdi. Yangilangan haqiqiy ilova PNGlari artifact’da saqlandi.
- IndexNow GET/POST va SEO save/generate/delete network xatolari endi yashirin/yolg‘on success bo‘lmaydi; draft yoki ro‘yxat server tasdig‘isiz o‘zgarmaydi.

## 2026-12-05 Writing/Speaking AI review va mashq yaxlitligi

- `030b6b21bb60219e435c3ac8b6015482a44759b1` uchun [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47526392705) va [disposable-DB Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47526392601) yashil.
- Verification frozen install, TypeScript, ESLint 0 xato/0 ogohlantirish, 243 unit/regression va 110 sahifali production buildni tasdiqladi.
- Chromium Writing ssenariysi mobil 390 px’da AI so‘rovini haqiqiy `AbortSignal` bilan to‘xtatish, retry, ochiq javob submitidan keyin AI review tugmasi saqlanishi, band/dimension izohi va overflow yo‘qligini tekshirdi. Fixture natijasi real provayder benchmarki sifatida ko‘rsatilmaydi.
- Mashq submit API ochiq javobning reference answer/izohini bermaydi, to‘liq bo‘lmagan urinishni `INCOMPLETE_EXERCISE` bilan rad etadi va `0/0` o‘rniga baholash kutilayotganini ko‘rsatadi. `smoke-exercises` disposable PostgreSQL’da yangi kontrakt bilan o‘tdi.

## 2026-12-05 Telegram reliability va Listening recovery

- `5c42f5d38596a0e8271ed3b6e98c52991b7ba5f2` uchun [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47497799135) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47497799122) yashil.
- Verification: frozen dependency install, TypeScript, ESLint 0 xato/0 ogohlantirish, 55 faylda 243 unit/regression test va 110 sahifali production build.
- Integration: disposable PostgreSQL migration/build, browser/auth/burst, EduBek Dock, Placement, voice/Mini App/accessibility, education, 33 ta Telegram fake API tekshiruvi hamda Owner CRUD suite’lari o‘tdi. Haqiqiy Telegram chatiga xabar yuborilmadi.
- Telegram yangi tekshiruvlari owner direct-message success/failure farqi, partial broadcast failure, account-link kodining bir martalik atomik ulanishi va eslatma/broadcast preference’larining DB’da saqlanishini qamraydi.
- Production dependency audit Bun 1.4.5 bilan 228 paketda 0 vulnerability qaytardi.

## 2026-12-04 server xotirasi va Supabase health

- TypeScript muvaffaqiyatli; ESLint 0 xato va 26 ta mavjud dinamik tashqi `<img>` ogohlantirishi.
- 241 unit/regression test 54 faylda o‘tdi; Telegram uzun xabar segmentatsiyasi, byte-limitli TTS LRU va DB runtime limitlari tekshirildi.
- 2026-12-04: TypeScript va 110 sahifali production build muvaffaqiyatli; ESLint 0 xato, 0 ogohlantirish. `bun audit --production`: 0 vulnerability (228 paket).
- `c19bf34` uchun GitHub Verification va Isolated Integration yashil: disposable Postgres’ga barcha 7 migration, browser/auth/burst, EduBek Dock, Placement, voice/Mini App, ta’lim kontraktlari, Telegram va Owner CRUD suite’lari o‘tdi.
- Telegram webhook `update_id` atomik claim bilan takroriy delivery’dan himoyalandi; haqiqiy Telegram yuborishsiz lokal fixture testi CI suite’iga qo‘shildi. Yangi Supabase migration RLS bilan birga `anon/authenticated` Data API grantlarini server-only arxitektura uchun bekor qiladi; production’ga hali qo‘llanmagan.
- Next production build 110 sahifani muvaffaqiyatli yaratdi.
- Ketma-ket ikki lokal ramp: har biri 2 800 so‘rov, 24 parallel bosqichda 1 680 so‘rov, 0 HTTP 503, recovery 200. 24 parallel p95 222/241 ms; RSS 453 864/408 320 KiB.
- Supabase production read-only: `ACTIVE_HEALTHY`, 99,99% cache hit, 0 waiting lock, 0 active connection wait. Hech qanday production write/migration bajarilmadi.
- `bun audit --production`: 228 production paketida 0 advisory. Yangi `ws@8.22.0` memory-exhaustion DoS advisory xavfsiz `8.23.0` override bilan yopildi va lockfile yangilandi.

- `31af4ea` checkpointida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47109680990) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47109680952) yashil. Verification frozen install, TypeScript, ESLint, 234 unit/regression va 110 sahifali buildni; integration disposable Postgres migration/build, browser-auth/load burst, Dock, Placement, voice/Mini App/accessible navigation, thematic tez-refresh + lost-response idempotent retry, ta’lim kontraktlari, Telegram va Owner CRUD suite’larini tasdiqladi.
- `ffc4a51` [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47107933099) yashil: frozen install, TypeScript, ESLint 0 xato/26 tahlil qilingan tashqi-rasm ogohlantirishi, 52 faylda 234 unit/regression test va 110 sahifali production build muvaffaqiyatli.
- `e691d3a` [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47109089834) yashil. Integration Smart Navigator’ning 50 ms fokus lifecycle’i tugashidan oldingi darhol assertionni aniqladi; browser testi endi dialog ko‘ringani bilan fokus o‘rnatilganini alohida kutadi, so‘ng activeElement/focus-restore kontraktini tekshiradi.
- `1f82054` [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47106735957) yashil. [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47106735952) yangi mobil resume assertionida yiqilib, tez refreshdan oldin 350 ms draft debounce hali tugamaganini haqiqiy regressiya sifatida ochdi; darhol persist tuzatishi va stored option qiymatini kutadigan kuchaytirilgan browser assertion qo‘shildi. `ffc4a51` integrationida restore assertioni o‘tdi, keyingi retry UI tekshiruvi esa bir martalik transport handlerining olib tashlanganini va ikkinchi javob `duplicate: true` ekanini alohida isbotlaydigan qilib kuchaytirildi.
- CSP hardening: smoke suite public `object-src 'none'`/`frame-ancestors 'self'`, Google Fonts hostlari yo‘qligi va `/miniapp` uchun alohida Telegram script/frame ruxsatini haqiqiy response headerlarda tekshiradigan 3 assertion bilan kengaydi.
- `995a98d` thematic idempotency commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46934446627) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46934446624) yashil. Integration bir submission retry’ida bitta attempt saqlanishini va mukofot takrorlanmasligini disposable DB’da tasdiqladi.
- `77fd44d` Owner thematic UI/CI trigger commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46934196463) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46934196448) yashil. Verification 246 unit testni, integration kengaytirilgan Owner Forms va 503 retry browser oqimini tasdiqladi.
- Test paketlari CRUD/data integrity: Owner Forms suite’ga obyekt title, duplicate option, invalid answer index, student authorization, valid create, student answer-key isolation, idempotent submit/retry, bitta attempt, delete va fixture catalog restore tekshiruvlari qo‘shildi. Owner browser ssenariysi majburiy 503da alert va title input saqlanishini tekshiradi. Mobil student browser ssenariysi esa localStorage’da tanlangan option qiymati yozilganini kutadi, javobni reload’dan tiklaydi, birinchi server successini transportda 503ga almashtiradi, aynan shu submission’ni retry qilib saqlangan natijani oladi va draft o‘chganini tekshiradi. Shu ssenariy 350 ms debounce sabab tez refreshda bo‘sh draft tiklanishi regressiyasini aniqladi; draft yozuvi darhol bajariladigan qilib tuzatildi. Student UI bo‘sh paketni bloklaydi va repeat/retry mukofot matnini ajratadi. Draft parser uchun scope/round-trip, 7 kunlik expiry, unknown question, invalid option va malformed submission ID bo‘yicha 3 unit test qo‘shildi. TypeScript, maqsadli ESLint, script syntax, diff tekshiruvi va 110 sahifali production build lokal o‘tdi; disposable Postgres ssenariysi CI’da bajariladi.
- `d41bf7e` Owner Global analitika commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46886953244) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46886952727) yashil. 246 unit/regression test va Chromium vaqt/track UI ssenariysi o‘tdi.
- `e2c7bf7` Owner EduBek settings commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46885975145) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46885975135) yashil. Browser integration 503 alert, inputni saqlash, retry success va fixture restore oqimini tasdiqladi.
- Owner Global analitika: 7/30/90 kunlik zero-fill, bir o‘quvchini kuniga bir marta sanash, track isolation hamda invalid/future yozuvlarni chiqarish uchun 3 unit test qo‘shildi. Browser ssenariysi 7 kun va General filtrining jonli UI holatini, `aria-pressed`ni hamda majburiy AI 503 xatosi yashil success bannerga aylanmasligini tekshiradi. TypeScript, maqsadli ESLint, diff tekshiruvi va 110 sahifali production build lokal o‘tdi.
- `01305fd` media/reliability commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46885060998) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46885061012) yashil. Integration kunlik so‘z va tarjima 503/retry ssenariylarini, mavjud ta’lim, Owner, Placement, Telegram va EduBek regressiyalarini saqladi.
- Owner EduBek settings browser regressioni: Owner Sozlamalar kartasida majburiy 503, alert, greeting input saqlanishi, retry success va disposable fixture qiymatini asl holatga tiklash ssenariysi qo‘shildi. TypeScript, maqsadli ESLint, browser script syntax va diff tekshiruvi lokal o‘tdi.
- Leksika/video reliability: TypeScript va maqsadli ESLint o‘tdi (LessonVideo’dagi 2 ta tarixiy dinamik poster `<img>` ogohlantirishi saqlandi, qoida yashirilmadi), browser script syntax hamda diff tekshiruvi o‘tdi. Integration browser endi tarjima 503 alertini ham screenshot/assert qiladi; haqiqiy tashqi video playback deb ko‘rsatilmaydi.
- Student leksika reliability: TypeScript, StudentDashboard/SmartTranslator maqsadli ESLint, browser script syntax va diff tekshiruvi lokal o‘tdi. Integration browser suite kunlik karta uchun majburiy 503ni, retry tugmasi saqlanishini, keyingi haqiqiy API successini hamda 6 ta quick-launch modulidan yangi Mock/Level tugmalarini tekshiradi.
- `6ee8d02` premium learning-pages commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46882743769) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46882743664) yashil. Integration artifact yangi IELTS/CEFR/Grammar light/dark mobil va desktop PNGlarni saqladi.
- Premium o‘quv shabloni: IELTS/CEFR/Grammar haqiqiy lokal Chromium’da 390 px, IELTS/Grammar 1440 px va CEFR 390 px dark mode’da render qilindi; gorizontal overflow yo‘q. Mobil ichki katalog 416 px viewport/2871 px scroll content bilan ishladi. TypeScript, maqsadli ESLint, diff tekshiruvi va 110 sahifali production build o‘tdi. CI browser suite’ga beshta yangi PNG va light/dark/overflow assertion qo‘shildi.
- `b2391dd` EduBek lifecycle commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46796721311) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46796721400) yashil. Unit suite 243 testni, integration esa voice cancellation/Mini App/EduBek Dock va barcha mavjud disposable-DB ssenariylarini saqladi.
- EduBek voice lifecycle patchi: takroriy `end()` faqat bitta drained callback berishini tekshiruvchi unit regression qo‘shildi. `tsc --noEmit`, o‘zgargan komponent/kutubxonalar uchun ESLint, `git diff --check` va 110 sahifali production build lokal o‘tdi; to‘liq unit suite yuqoridagi CI’da tasdiqlandi. Real mikrofon/audio tasdiqlangani deb ko‘rsatilmaydi.
- Mashqlar Progress analytics: boshqa student urinishini va o‘chirilgan mashq yozuvini chiqarish, oxirgi urinishni birinchi saralash, graded average/best hamda `maxScore=0` ochiq javobni foizdan chiqarish uchun 2 regression testi qo‘shildi. TypeScript, maqsadli ESLint va diff tekshiruvi lokal o‘tdi; to‘liq suite CI’da bajariladi.
- Mashq autosave/resume: browser payload uchun user/exercise scope, round-trip whitelist, noto‘g‘ri variant/tur/uzunlik va 7 kundan eski draftni rad etuvchi 3 regression testi qo‘shildi. TypeScript, maqsadli ESLint va diff tekshiruvi lokal o‘tdi; to‘liq suite CI’da bajariladi.
- `5deacfb` Grammar/Tarjima va track-isolation batchi: [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46793970534) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46793970562) yashil. `smoke-exercises` Grammar yaratish/baholash, Tarjima exact/open-text farqi, General mashqining IELTS student snapshotidan yashirilishi va direct submit 403 kontraktlarini disposable DB’da tasdiqladi.
- Student/Owner premium atmosphere batchi: `tsc --noEmit`, o‘zgargan fayllar ESLint’i, to‘liq ESLint (0 xato/26 tahlil qilingan dinamik rasm ogohlantirishi), `git diff --check` va 110 sahifali Next production build lokal o‘tdi. Managed browser preview Next CLI uchun noto‘g‘ri `--host` argumenti sabab ishga tushmadi; bu holat vizual dalil sifatida ko‘rsatilmaydi va CI browser suite bilan qayta tekshiriladi.
- `ad11aba` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46561694995) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46561694871) o‘tdi. Verification locked install, TypeScript, 237 unit/regression test, ESLint va 110 sahifali production buildni; Integration disposable Postgres, browser/auth/burst, EduBek Dock, Placement, voice cancellation, Mini App, kutubxona/Mock, Telegram hamda Owner formalarini qamradi. Lokal ESLint 0 xato/26 tahlil qilingan dinamik rasm ogohlantirishini qaytardi.

- Sakkiz provayderli Owner AI konsoli: TypeScript va `OwnerAiRouting`, `OwnerAiProviders`, `OwnerAiModelCatalog` uchun maqsadli ESLint o‘tdi. Hech bir lint qoidasi o‘chirilmadi; real chaqiruvlar kalit va tasdiqlangan bepul model siyosati bilan yopiq qoladi.
- Owner Forms disposable-DB suite legacy VIP tahririda noma’lum tier va manfiy muddatni rad etishni tekshiradi; rad javobidan oldin student yozuvi o‘zgarmaydi.
- Owner Forms suite kutubxonada faol-sxemali PDF havolasi va noto‘g‘ri ichki sahifa strukturasini rad etishni tekshiradi; hech qanday test kitobi yaratilmaydi.
- Owner Forms suite Edu Coin katalogidagi takroriy ID va faol-sxemali fayl URLini rad etishni tekshiradi. AppContext faqat muvaffaqiyatli server javobidan keyin DB snapshotni yangilaydi.
- Kutubxona validatsiyasi legacy minimal payload (`title`, `track`, `requiredVIP`, `pdfUrl`, `pages`) uchun oldingi xavfsiz defaultlarni saqlaydi; CI kontrakti aniqlagan 400 regressiyasi shu moslik bilan yopildi.

| Suite | Qamrov | Natija |
|---|---|---|
| `bun run verify` | 1106f68 build qilgan dastur kodi | tsc, ESLint 0 xato va 93 ogohlantirish, 202 unit test, Next.js build o‘tdi |
| Browser smoke | 1106f68, Chromium va HTTPS | 48 o‘tdi |
| EduBek Dock | c2dd060, Chromium | 10 o‘tdi |
| Placement browser | c2dd060, Chromium | 15 o‘tdi |
| Placement API | c2dd060 dasturi va yangilangan skript, lokal Postgres | 34 o‘tdi |
| Telegram fake transport | c2dd060 | 18 o‘tdi |
| Ovoz, Mini App, Owner navigatsiyasi | 1106f68, Chromium | 3 ssenariy o‘tdi. STT/AI/TTS va Telegram SDK fixture |
| Kutubxona va Mock | 1106f68, HTTPS va lokal Postgres | 2 ssenariy o‘tdi |
| Chromium viewport | c2dd060 | 9 width va 3 route, 27 holat o‘tdi |
| WebKit | 9 width va 3 route sinovi | 25/27 birinchi urinishda. Landing 320 va 360 alohida qayta sinovda o‘tdi |
| Firefox | Playwright headless | Runner 180 soniyada browserga ulanolmadi |
| Aralash yuklama | 1106f68, lokal HTTPS | 4/12/24 mijoz, 280 so‘rov. 25 ta 503, 40 ta kutilgan 401. Recovery 200 |
| GitHub Actions | 1106f68 | Verification o‘tdi. Integration workflow ishlamoqda |

[Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46127620988) · [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46127620989)

## 9a64002 dastur kodi

Locked install, TypeScript, 204 unit test va Next production build o‘tdi. ESLint 0 error va 88 warning ko‘rsatdi. 48 smoke, 10 Dock, 15 Placement browser, 34 Placement API, 18 Telegram simulyatsiya va 2 education API ssenariysi o‘tdi. Yangi EduBek testida qo‘lda Tinglash, auto voice o‘chiq holati va ovozli suhbatga o‘tganda bekor qilish tasdiqlandi. Audio vositalari browser fixture bilan almashtirilgan.

[Yuklama va dependency](OVERLOAD_AND_DEPENDENCIES.md)

- `524c192` commitida ikkala GitHub Actions workflow muvaffaqiyatli yakunlandi.
- Kengaytirilgan lokal sinovda IELTS, CEFR va General English Reading bo‘yicha yaratish, o‘z yo‘nalishida kirish, javob kalitini berkitish va server grading o‘tdi. Bir o‘quvchining parallel Edu Coin mukofot so‘rovlarida ledgerga bir marta yozildi.
- Owner Forms 19, DB 12, mashqlar 20, darslar 15, yangiliklar 24 va ikki ketma-ket promo sinovining har biri 15 ta tekshiruvdan o‘tdi.
- Mobil va desktopda reduced-motion parametrini sahifani qayta yuklamasdan almashtirish counter animatsiyasini to‘xtatdi va qiymatni ko‘rsatdi. TypeScript, 204 unit test va build o‘tdi. ESLint 85 ogohlantirish va 0 xato qaytardi.

[Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46137497928) · [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46137497905)

- `3c4bf53` commitida ikkala GitHub Actions workflow o‘tdi. Lokal yangi brauzer sinovida chatdan chiqish davom etayotgan AI so‘rovini bekor qildi.
- Firebase server token tekshiruvi uchun Bitta unit test qo‘shildi va suite jami 205 ta testdan iborat bo‘ldi. Sintetik imzolovchi bilan parallel Google login Firebase X.509 sertifikatlari uchun bitta fetch ishlatishi, keyingi tekshiruv keshni ishlatishi va noto‘g‘ri loyiha auditi tarmoq chaqiruvisiz qaytishi tekshirildi. Public Google sertifikat endpointi HTTP 200 qaytardi. Jonli Google user login ochiq.
- 100 public sahifa hamda 27 Owner va 13 Student tab 3 o‘lchamda ochildi. 420 ta full-page tasvir va alohida interaktiv holatlar mavjud.

[Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46138393778) · [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46138393792)


## Placement va GitHub handoff

- `0b0ad7d` kodida ikkala GitHub Actions run muvaffaqiyatli. Owner brauzer testi standart barcha urinishlar eksportini, saralangan Excelni va 390 px mobil o‘lchamini tekshirdi. Kengaytirilgan API suite 39 ta tekshiruvdan o‘tdi.
- XLSX va DOCX saralash hisob IDsi bo‘yicha ishlaydi. Hisob IDsi yo‘q yoki balli tasdiqlanmagan yozuvlar tekshirish uchun saqlanadi. Cheklangan Git pattern tekshiruvida private key, GitHub token, OpenAI token yoki Google API key formatlariga mos tracked kod topilmadi.
- Test boshlanganidan keyin qo‘shilgan savol mavjud urinish bahosiga kirmasligi va resume avvalgi javobni saqlashi tekshirildi.

[Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46157471210) · [Integration va screenshot artifact](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46157471220)

Lokal Placement brauzer sinovi 17 ta tekshiruvdan o‘tdi. Ikki yangi tekshiruv uzilgan javob yuborilishini qurilmada saqlash va retry orqali haqiqiy fixture APIga yozishni qamrab oldi. Grading validatsiyasining yangi unit testi bilan jami 208 test o‘tdi.

Firefox qayta sinovda 9 viewport bo‘yicha landing, IELTS va Mini App uchun 27/27 HTTP 200 va overflow tekshiruvidan o‘tdi. Bu desktop runner emulyatsiyasi.

Izolyatsiyalangan IELTS va CEFR Listening fixturelari transcriptni sessiyagacha berkitish, track ruxsati, autosave, resume va server bahosini tekshirdi. Writing/Speaking fixtureda provayder konfiguratsiyasi yo‘q holatda aniq xato qaytdi va submission tarixi o‘zgarmadi. Jonli model bahosi va real audio qamrovi ochiq.

Oxirgi muddati tugagan urinish ochilganda baho tranzaksiyada saqlanadi. Keyingi start 409 qaytaradi. Test faqat loopback fixture bazasidagi sintetik urinish vaqtini o‘zgartiradi. Placement API 44 ta tekshiruvdan o‘tdi. Yangilangan kodda TypeScript, Next.js build va 208 unit test o‘tdi. ESLint 0 xato va 85 ogohlantirish. Dependency auditda 5 moderate advisory qaytdi.

`e417e98` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46158214111) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46158214095) o‘tdi.

`e143d16` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46158628974) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46158629088) o‘tdi. Linux Microsoft Edge 142 da landing, IELTS va Mini App 9 viewport bo‘yicha 27/27 tekshiruvdan o‘tdi.

## Depozit va VIP tranzaksiyalari

- 210 unit, 11 ta education/API ssenariysi, 20 Telegram simulyatsion tekshiruvi, TypeScript va Next.js build o‘tdi. ESLint 0 xato va 85 ogohlantirish.
- Izolyatsiyalangan Postgresda to‘rtta parallel VIP xarididan bittasi balansni yechdi va ledgerga yozildi. Bir xil chek URLi uchun bitta so‘rov qabul qilindi. Owner huquqi va qayta tasdiqlash tekshirildi.
- Sayt va Telegramdan bir vaqtda yuborilgan bir depozit tasdig‘i bitta balans va XP kreditini berdi. Ikkita alohida depozit parallel tasdiqlanganda ikkala kredit ham saqlandi. Telegram chaqiruvlari fake transportda bajarildi.

`dcd6fce` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46159561864) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46159561880) o‘tdi.

- Owner paneldagi bir vaqtdagi manual balans so‘rovlaridan faqat bittasi yozildi. Chromiumda haqiqiy fixture API desktopda 409 qaytardi, panel yangi balansni oldi va mobil o‘lchamda qayta yuborilgan amal muvaffaqiyatli o‘tdi. Desktop ogohlantirish va mobil tasdiq PNG dalillari integration artifact tarkibida.
- 210 unit, 12 ta education/API ssenariysi, 19 Owner Forms, 12 DB, 20 mashqlar, 15 darslar, 24 yangilik/VIP gift va 15 promo tekshiruvi lokal o‘tdi. ESLint 0 xato va 84 ogohlantirish. TypeScript va production build o‘tdi.

Snapshot keshining `3fe5c79` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46160372219) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46160372209) o‘tdi. SEO preview uchun IndexNow tarmoq va bazaga chiqmasligi unit testda tekshirildi. SEO manager ssenariysi navbatdagi CI ga qo‘shildi.

`013e112` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46182249651) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46182249590) o‘tdi. EduBek ovozli xabari uchun Chromium fixture sinovi suhbatdan chiqishda sintetik mikrofon oqimi yopilishini tasdiqladi. Mahalliy 211 unit, TypeScript, build va ESLint 0 xato, 84 ogohlantirish o‘tdi. Haqiqiy qurilma mikrofoni tekshirilmadi.

`2d7ab66` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46183454054) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46183454104) o‘tdi. EduBek chatidan chiqishda sintetik mikrofon oqimi yopilishi brauzerda tekshirildi.

`8a6d96d` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46183760522) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46183760591) o‘tdi. Mock Test mehmon identifikatori bo‘yicha unit test bilan mahalliy 212 test, TypeScript va build o‘tdi. ESLint 0 xato, 84 ogohlantirish.

Keyingi Mock Test autosave o‘zgarishlari uchun mahalliy 213 unit test, TypeScript, lint (0 xato, 84 ogohlantirish) va production build o‘tdi. Izolyatsiyalangan Chromium fixture’da birinchi saqlash so‘rovi kechiktirildi, ikkinchi javobdan so‘ng server sessiyasida oxirgi javob saqlandi. Keyingi 503 fixture javobidan so‘ng mobil “Qayta urinish” tugmasi bilan javob serverga yozildi. 320/390 px mobil headerda “Topshirish” tugmasi ekrandan chiqmaydi va gorizontal overflow yo‘q. Haqiqiy ilova screenshotlari `EDULEVEL_V13_STRICT_EVIDENCE/mock-autosave-final/v13-mock-autosave-{320,390}.png` da. Production sinovi emas.

`369098a` commitida [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46184664725) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46184664687) o‘tdi.

Keyingi auth/cache va Student Dashboard o‘zgarishlari bilan 213 unit test, TypeScript, production build va ESLint (0 xato, 81 ogohlantirish) mahalliy o‘tdi. Izolyatsiyalangan Chromium’da soxta owner localStorage flag’i Owner Panel’ni ochmadi; eski private DB va profil cache’i o‘chirildi; bloklangan browser storage bilan o‘quvchi dashboardi ochildi; owner logout 503 qaytganda sessiya saqlandi va takroriy logout muvaffaqiyatli bo‘ldi. Yangi o‘quvchida bo‘sh dars/mashq/test katalogi “bajarildi” deb ko‘rsatilmagani tekshirildi. Yakuniy mobil ko‘rinish PNG dalili `EDULEVEL_V13_STRICT_EVIDENCE/today-plan-final-2/v13-student-blocked-storage-390.png` da. Bu production dalili emas.

General English Listening sintetik kontenti faqat izolyatsiyalangan test fixture’iga qo‘shildi. 15 ta education/API ssenariysi lokal o‘tdi; General Listening bo‘yicha transcript imtihon boshlanguncha yashirildi, begona track 403 oldi, javob autosave/resume va server bahosi tasdiqlandi. General Mock uchun alohida track ruxsati, autosave/resume va server bahosi o‘tdi. Lug‘at kartochkasi uchun boshqa o‘quvchidan izolyatsiya, SM-2 review, noto‘g‘ri bahoni rad etish, tahrirlash va o‘chirish tekshirildi. Production o‘quv kontenti va haqiqiy audio hali tasdiqlanmagan.

`7fd36a4` [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46222313935) o‘tdi. [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46222313931) eski cache tekshiruvi hydration tugashidan oldin o‘qilgani sabab yiqildi. Tekshiruv React tozalashini kutib, so‘ng cache va owner huquqini tasdiqlashga tuzatildi; yangilangan brauzer ssenariysi lokal qayta o‘tdi. Yangi SHA bo‘yicha CI natijasi alohida tekshiriladi.

Mock imtihoni 320 px Chromium fixture’da internet xatosidan keyin qayta saqlanib, browser storage bloklanganidan so‘ng yopildi va xuddi shu server sessiyasidagi oxirgi javob bilan qayta ochildi. Bu lokal browser/API sinovi; production recovery tasdig‘i emas.

`e24b73d` [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46222670736) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46222670688) muvaffaqiyatli o‘tdi.

`af9b0ac` [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46222975081) va [Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/46222975105) muvaffaqiyatli o‘tdi. Keyingi EduBek o‘zgarishlari bilan lokal 213 unit, TypeScript, build va 0 lint xatosi o‘tdi. Chromium fixture’da STT network, recognition constructor va start xatolaridan keyin ovoz paneli qayta boshlashga tayyor idle holatiga qaytdi. Haqiqiy mikrofon yoki audio qurilmasi tekshirilmadi. Screenshot `EDULEVEL_V13_STRICT_EVIDENCE/voice-error-final/v13-voice-network-error-390.png` da.

Ustoz profili uchun mahalliy izolyatsiyalangan Chromium browser/API sinovi: `data:` URL rad etildi va DB o‘zgarmadi; PNG `/api/upload` bilan saqlandi, rasm URL’i public GET 200 qaytardi, 390 px mobil ko‘rinish olindi. Original profil fixture oxirida qayta tiklandi. PNG dalillari `EDULEVEL_V13_STRICT_EVIDENCE/teacher-profile-final/` da. `bun run verify`: 213 unit, TypeScript, ESLint 0 xato/81 ogohlantirish va Next production build o‘tdi. Bu production tekshiruvi emas.

Mashqlar lokal fixture ssenariysi: Listening transkripti ownerda ko‘rindi, mehmon va ikki o‘quvchida urinishdan oldin yashirildi; topshirgandan so‘ng faqat topshirgan o‘quvchida ochildi. `scripts/smoke-exercises.mjs` barcha 29 tekshiruvi o‘tdi. TypeScript, 213 unit, ESLint 0 xato/81 ogohlantirish, production build muvaffaqiyatli. Izolyatsiyalangan lokal baza; production sinovi emas.

Boshqa o‘quvchi proyeksiyasi lokal HTTPS fixture’da tekshirildi: 15 ta avvalgi education ssenariysi va yangi privacy ssenariysi o‘tdi; o‘z profilidagi email saqlandi, begona profilning telefon/email, balans, dars IDlari va moderatsiya maydonlari yo‘q. 390 px reyting sahifasi haqiqiy Chromium’dan `EDULEVEL_V13_STRICT_EVIDENCE/leaderboard-projection-390.png` ga olindi. Build va reduced-motion browser sinovi yangi SHA uchun alohida qayd qilinadi.

Reduced-motion Chromium fixture (`VISION_CASE=motion`) o‘tdi: OS media sozlamasi jonli o‘zgarganda va profil tanlovi eventida `motion-off` qo‘llandi; yangi ochilgan mobil reytingning 3-bandida opacity 1, aktiv reveal animatsiyasi 0 va gorizontal overflow yo‘q. PNG `EDULEVEL_V13_STRICT_EVIDENCE/motion-final/v13-reduced-leaderboard-390.png`. Yangi kod uchun TypeScript, 213 unit, ESLint 0 xato/81 ogohlantirish va production build o‘tdi. Haqiqiy Android FPS o‘lchovi hali ochiq.

EduBek Kunlik so‘z: lokal 390 px Chromium’da vosita ochildi, so‘z hydration’dan keyin ko‘rindi, “Keyingi so‘z” yangi so‘zga o‘tdi, gorizontal overflow kuzatilmadi. PNG `EDULEVEL_V13_STRICT_EVIDENCE/word-final/v13-daily-word-390.png`. TypeScript va production build o‘tdi; tegishli ESLint faylida bitta impure-render ogohlantirishi bartaraf etildi, mavjud ikkita timer effect ogohlantirishi qoldi.

VIP tariflar: 216 unit test, TypeScript, ESLint 0 xato va production build lokal o‘tdi. `owner-forms-test.mjs` 25 tekshiruvdan o‘tdi; manfiy narx, noma’lum tier, student ruxsati rad etildi, asl tariflar o‘zgarmadi, yangi qo‘llanadigan tier yaratilib fixture’da tiklandi. Izolyatsiyalangan Chromium’da rad etilgan save alert’i va mobil yaratish ko‘rinishi tekshirildi; PNG `EDULEVEL_V13_STRICT_EVIDENCE/vip-final/`. Production tariflari o‘zgartirilmadi.

Site Builder: 218 unit test, TypeScript, ESLint 0 xato va production build lokal o‘tdi. Izolyatsiyalangan API’da qisman payload 400 qaytardi; student 403 oldi; to‘liq save Books va News bo‘limlarini saqladi; `owner-forms-test.mjs` 30 tekshiruvdan o‘tdi va fixture tiklandi. Chromium 1440/390 px’da rad etilgan save xatosi, keyingi muvaffaqiyatli save va mobil overflow tekshirildi. PNG `EDULEVEL_V13_STRICT_EVIDENCE/site-builder-final/`. Production tekshiruvi emas.

Owner mukofoti: `d6aa711` da TypeScript, 233 unit test, ESLint 0 xato va production build lokal o‘tdi; GitHub Verification va Integration workflow’lari yashil. Keyingi izolyatsiyalangan API ssenariysi student ruxsatini, XP/points/EduCoinning bir marta qo‘llanishini, stale retry 409 javobini va fixture qiymatlari tiklanishini tekshiradi.

Owner tema/Telegram sozlamalari: noma’lum tema va mavjud bo‘lmagan bonus dars uchun 400 kontrakti, rad etilgan so‘rovdan keyin saqlangan konfiguratsiya o‘zgarmasligi `owner-forms-test.mjs` ga qo‘shildi. Klient faqat muvaffaqiyatli server javobidan keyin kontekstni yangilaydi.

Student profil kontrakti: obyekt ko‘rinishidagi ism va noto‘g‘ri Telegram username 400 qaytarishi, rad etilgan kiritishdan keyin ism/username o‘zgarmasligi izolyatsiyalangan `owner-forms-test.mjs` ssenariysiga qo‘shildi. Profil UI server xabarini ko‘rsatadi.

Lint/performance: AppContext effect dependency va sinxron setState ogohlantirishlari, Header/Owner/Promo impure time hamda Reviews dependency ogohlantirishlari kodni yashirmasdan tuzatildi. To‘liq ESLint: 0 xato, 67 ogohlantirish.

Effect lifecycle: Owner AI/SEO/Environment/IndexNow yuklanishlari, Command Palette reset, EduBek voice tiklash va Levels animatsiyasi targeted TypeScript/ESLint tekshiruvidan 0 ogohlantirish bilan o‘tdi. Animatsiya timerlari unmount paytida bekor qilinadi.

Student lifecycle/lint: Dashboard, Today Plan, Stats, flashcard Blitz, VIP handoff, FAQ sync va Mock flag hydration targeted TypeScript/ESLint tekshiruvidan o‘tdi. To‘liq ESLint: 0 xato, 41 ogohlantirish; qoidalar o‘chirilmagan.

Placement/Level Test lifecycle: attempt/flag/fullscreen/clock/warning/deadline va Owner polling targeted TypeScript/ESLint tekshiruvidan 0 ogohlantirish bilan o‘tdi. To‘liq ESLint: 0 xato, 30 ogohlantirish; mavjud test assertionlari yoki lint qoidalari o‘chirilmagan.

Font/image va dependency: self-host Google font hamda statik Next Image o‘zgarishlari TypeScript, ESLint va production build’dan o‘tdi. ESLint 0 xato/26 ogohlantirish. `bun audit --production`: 228 production paketida 0 advisory; to‘liq tree’da 5 moderate dev/transitive advisory bor, `bun audit fix --dry-run` ularni dependent range sabab avtomatik yangilamadi. High/critical 0.

Profil identity regression: boshqa mavjud akkaunt e-mailini o‘z profiliga yozish 409 qaytarishi `owner-forms-test.mjs` ga qo‘shildi; rad javobidan keyin profil o‘zgarmaydi.

Owner student editor regression: obyekt ism, noma’lum VIP tier va stale expected balance rad qilinishi; rad javoblaridan keyin balans va tier o‘zgarmasligi izolyatsiyalangan API suite’ga qo‘shildi.

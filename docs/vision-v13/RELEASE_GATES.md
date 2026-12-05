# Release mezonlari

- Source checkpoint. `5c42f5d38596a0e8271ed3b6e98c52991b7ba5f2` uchun [Verification](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47497799135) va [disposable-DB Integration](https://github.com/asrorbekyaqubjonov2011-png/eduleveldemo/actions/runs/47497799122) workflow’lari yashil; `main` ga merge qilinmagan.
- Target. PR #1 va routing fingerprint mavjud. 2026-12-02 Render MCP ulangan workspace’da faqat `srv-dc4k2anf3r2c73bm1350` demo xizmatini ko‘rsatdi (`main`, autoDeploy `yes`, live SHA `76f317964250bb0ac662153014c6fb96e23e525e`). `edulevel.uz` sitemap fingerprinti boshqa `edu-level.onrender.com` hosti bilan teng. Production service ID, repo, branch, deploy commit va backup/rollback ruxsati olinmaguncha demo servisga deploy yoki `main` merge yo‘q.
- Kod. Lokal build o‘tdi. Joriy branch workflow natijalari test hisobotida.
- Funksiya. Mavjud lokal oqimlar o‘tdi. Haqiqiy integratsiyalar, WebKit va o‘quv bo‘limlarining to‘liq ssenariylari ochiq.
- Data. Production data va schema ga yozish bajarilmadi. Supabase backup va restore rehearsal dalili kerak. Kutubxonaning oldingi tashqi URLlari saqlandi.
- Barqarorlik. Lokal 24 parallel mijozli testlarda 503 kuzatilmadi. Aralash yukda p95 495 ms, yakuniy health 200. Uzun muddatli va production profil alohida ochiq.
- Production. Merge va deploy bosqichi ochiq. Target tasdiqlangach avvalgi sog‘lom deploy SHA va backup qaydi olinadi. Tasdiqlangan builddan so‘ng cheklangan smoke ishlaydi. Kritik muammoda Render avvalgi sog‘lom deployga qaytariladi va health qayta tekshiriladi.

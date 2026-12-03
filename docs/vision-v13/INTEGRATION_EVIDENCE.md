# Integratsiya dalillari

- 2026-12-03 read-only Supabase connector tekshiruvida `qavdumqcxmauvgllplik` (`EduLevel`) `ACTIVE_HEALTHY`, Postgres 17.12 holatida qaytdi. Olti migratsiya mavjud. Placement bo‘yicha 91 ta urinish saqlangan; public sxemadagi 33 ta jadvalning barchasida RLS yoqilgan. Hech qanday SQL yozuvi yoki migration bajarilmadi. [Supabase loyiha](https://supabase.com/dashboard/project/qavdumqcxmauvgllplik)
- Security advisor 33 ta jadvalni RLS yoqilgan va client policy mavjud bo‘lmagan INFO sifatida qayd etdi. Data API mijozlariga policy berilmagan; ilova server-side Postgres sessiyasi va o‘z authorization qatlami orqali ishlaydi. Anon policy qo‘shib ma’lumot doirasini kengaytirish xavfsiz emas. [Supabase RLS advisor](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)
- Performance advisorda 17 ta ishlatilishi qayd qilinmagan indeks INFO sifatida belgilandi; Health advisor 0 finding qaytardi. Ishlab turgan workload tarixi yetarli bo‘lmasdan indekslar o‘chirilmadi. [Supabase indeks advisori](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index)
- 2026-12-02 Render MCP yagona workspace qaytardi. Undagi `eduleveldemo` uchun `srv-dc4k2anf3r2c73bm1350`, repo `asrorbekyaqubjonov2011-png/eduleveldemo`, `main`, autoDeploy va live deploy SHA `76f317964250bb0ac662153014c6fb96e23e525e` ko‘rindi. Public `edulevel.uz` va `edu-level.onrender.com` sitemap fayllari bir xil SHA-256 (`e3972fd4e7de2c80fffc4dd9c56583ec942044e51f4afa9dbe7057539a54a684`) berdi; demo host 20 soniyada timeout bo‘ldi. Connector production `edu-level` servis ID/repo/branchini ko‘rsatmaydi, shuning uchun deploy qilinmadi.
- OpenRouter public katalogida 476 ta model, ulardan 10 ta nol narxli `:free` variant qaytdi. Jonli generatsiya uchun hisob ruxsati va kvota alohida kerak. [OpenRouter katalogi](https://openrouter.ai/api/v1/models)
- Chromium va WebKit’da 320 dan 1920 pikselgacha bo‘lgan 9 viewport bo‘yicha landing, IELTS va Mini App sahifalari ochildi. Har engine uchun 27 holatda HTTP 200 va gorizontal overflow yo‘qligi qayd etildi.

## Web va navigatsiya

- Sitemapdagi 99 ta sahifada HTTP 200, bittadan H1 va `edulevel.uz` canonical domeni bor. [HTTP hisobot](evidence/seo-http.json)
- Brauzer crawler 100 sahifadagi 9 622 ta ichki havolani o‘qidi. Audit FAQ bo‘limi bo‘sh bo‘lganda menyudagi nishonsiz savollar tugmasini aniqladi. Menyu endi ko‘rinadigan FAQ mavjud bo‘lganda ushbu tugmani ko‘rsatadi. Browser regression bo‘sh fixture bilan o‘tdi. [Tuzatishdan oldingi audit](evidence/link-audit-before-faq-fix.json)

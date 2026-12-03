# Tashqi tasdiq talab qiladigan bandlar

- 09–12. Jonli AI benchmark uchun sakkiz hisobda model va bepul tarif mosligi tekshirilishi kerak. Browser TTS callback ishlashi sinovdan o‘tdi. Haqiqiy mikrofon, audio chiqishi va qurilma testi ochiq.
- 23–24. BotFather va opt-in Telegram chat ochiq. Mahalliy bot simulyatsiyasi, Mini App imzo va havola sinovlari ishlaydi.
- 25–26. Supabase connector `EduLevel` production loyihasini read-only ko‘radi va RLS/advisor/migration holati tekshirildi. Ammo production backup/restore rehearsal va Firebase Console domen sozlamalari ko‘rinmaydi; yozuvli tekshiruvlar uchun izolyatsiyalangan Postgres ishlatilgan.
- 30. Search Console va IndexNow dashboard tasdig‘i ochiq.
- 36. 2026-12-02 read-only Render MCP qayta tekshiruvida yagona workspace `tea-dc4jkp6c6qcc73dr5kag` va faqat `srv-dc4k2anf3r2c73bm1350` ko‘rindi: `eduleveldemo.onrender.com`, repo `asrorbekyaqubjonov2011-png/eduleveldemo`, branch `main`, autoDeploy `yes`, live deploy `dep-dc4kcprbc2fs739safdg` / SHA `76f317964250bb0ac662153014c6fb96e23e525e`. `edulevel.uz/sitemap.xml` va `edu-level.onrender.com/sitemap.xml` SHA-256’i aynan `e3972fd4e7de2c80fffc4dd9c56583ec942044e51f4afa9dbe7057539a54a684`; `eduleveldemo.onrender.com` shu 20 soniyalik tekshiruvda timeout bo‘ldi. Production `edu-level.onrender.com` servisi bu connector workspace’ida yo‘q. Uning Render workspace/IDsi, branch, deploy SHA, backup va rollback yozuvi kerak; demo servisga deploy taqiqlangan.

OpenRouter public katalogida 476 model va 10 ta nol narxli `:free` varianti kuzatildi. Build bu hisoblarning kvotasi yoki login ruxsatini tasdiqlamaydi.

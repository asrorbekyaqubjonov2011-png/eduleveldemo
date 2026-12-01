# Joriy checkpoint — V13 davom etmoqda

- Branch: `vision-v12-reliability`; PR #1; so‘nggi ikki-workflow CI tasdiqlangan push: `be51cf3bcb5e43f7370797dbabbdc9e7a3ca5da3`. `main` ga merge qilinmadi.
- Shu bosqichda Owner student balans concurrency/identity tekshiruvi, sakkiz provayderli AI konsoli, kutubxona/VIP/do‘kon server validatsiyasi, server-tasdiqli Owner formalar va self-host font/statik rasm optimizatsiyasi qo‘shildi. CI topgan minimal kitob payload regressiyasi backward-compatible defaultlar bilan tuzatildi.
- Lokal: 237 unit, TypeScript, ESLint 0 xato/26 ogohlantirish va 110 sahifali production build o‘tdi. 26 ogohlantirish dinamik foydalanuvchi yoki tashqi rasmlarga tegishli; qoidalar o‘chirilmadi. Real Android/audio va production sinovi o‘rniga o‘tmaydi.
- `be51cf3` uchun Verification va Integration workflow’lari yashil. Owner dars tahririda tavsif, subtitr, PDF, materiallar va nashr holati to‘g‘ri modalda mavjud; kurs modalidan darsga tegishli chalg‘ituvchi maydonlar olib tashlangan. Kurs/dars va test mutationlari serialize qilinadi, noaniq javob muvaffaqiyat deb ko‘rsatilmaydi.
- Render connector faqat `srv-dc4k2anf3r2c73bm1350` demo xizmatini (`main`, autoDeploy `yes`) ko‘rsatadi; `edulevel.uz` production service ID/branch/backup tasdiqlanmagan. Deploy qilinmadi.
- 36/36 yakunlanmagan: production service mapping, haqiqiy audio/qurilma, tasdiqlangan bepul AI hisoblari, real Telegram/Firebase/Search Console va production backup/deploy tashqi ruxsat talab qiladi. [Bandlar](EXECUTION_CHECKLIST.md), [testlar](TEST_RESULTS.md), [blockerlar](BLOCKERS.md).

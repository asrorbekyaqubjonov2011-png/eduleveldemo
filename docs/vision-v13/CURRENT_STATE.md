# Joriy checkpoint — V13 davom etmoqda

- Branch: `vision-v12-reliability`; PR #1; so‘nggi ikki-workflow CI tasdiqlangan push: `581c5ec2e9b55c3bf6318b65d80b436d26eaa3cd`. `main` ga merge qilinmadi.
- Shu bosqichda Owner student balans concurrency/identity tekshiruvi, sakkiz provayderli AI konsoli, kutubxona/VIP/do‘kon server validatsiyasi, server-tasdiqli Owner formalar va self-host font/statik rasm optimizatsiyasi qo‘shildi. CI topgan minimal kitob payload regressiyasi backward-compatible defaultlar bilan tuzatildi.
- Lokal: 237 unit, TypeScript, ESLint 0 xato/26 ogohlantirish va 110 sahifali production build o‘tdi. 26 ogohlantirish dinamik foydalanuvchi yoki tashqi rasmlarga tegishli; qoidalar o‘chirilmadi. Real Android/audio va production sinovi o‘rniga o‘tmaydi.
- `581c5ec` uchun Verification va Integration workflow’lari yashil. Owner katalog mutationlari, CSV import, test/dars nusxalash, Telegram sozlamalari va jonli efir server natijasini tekshiradi; qisman yozuvlar rollback qilinadi, bot mass-assignment hamda xavfsiz bo‘lmagan efir URLlari bloklangan.
- Render connector faqat `srv-dc4k2anf3r2c73bm1350` demo xizmatini (`main`, autoDeploy `yes`) ko‘rsatadi; `edulevel.uz` production service ID/branch/backup tasdiqlanmagan. Deploy qilinmadi.
- 36/36 yakunlanmagan: production service mapping, haqiqiy audio/qurilma, tasdiqlangan bepul AI hisoblari, real Telegram/Firebase/Search Console va production backup/deploy tashqi ruxsat talab qiladi. [Bandlar](EXECUTION_CHECKLIST.md), [testlar](TEST_RESULTS.md), [blockerlar](BLOCKERS.md).

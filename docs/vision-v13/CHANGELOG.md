# V13 o‘zgarishlari

- `c2dd060` Hero va glass material, klaviatura navigatsiyasi, route transition, EduBek animatsiyasi va abort, Owner so‘rov filtri va logout, Telegram HMAC, Gemini fail-closed va sakkiz adapter sinovi.
- `1106f68` So‘z chegarasidagi TTS animatsiyasi va browser timing, student progress tuzatishi, kutubxona ruxsati va PDF, Mock sessiyasi, Placement eksport skripti, aralash yuklama.

- `9a64002` Kutish navbati va snapshot fingerprint, xavfsiz dependency daraxti, React hydration lint tuzatishlari va EduBek chat playback lifecycle.
- `0302706` Reduced-motion parametrini jonli kuzatish, track grading va coin ledger kontrakti, takrorlanuvchi promo fixture.
- Keyingi o‘zgarishlar mobil hero CTA o‘lchovi, bo‘sh FAQ navigatsiyasi va chat yopilganda AI oqimini bekor qilishni qamrab oladi.
- Firebase sertifikat yuklashiga 3,5 soniya timeout qo‘yildi va parallel so‘rovlar bitta sertifikat yuklashni kutadi. Noto‘g‘ri audience va issuer tarmoqqa chiqishdan oldin rad etiladi.
- Placement hisobotida hisob IDsi asosida saralangan XLSX va DOCX, tayinlangan savollar bo‘yicha baholash, autosave retry va yakuniy expiry tuzatildi.
- Sayt va Telegram depozit tasdig‘i bitta tranzaksiya qulfidan foydalanadi. Owner panel balansni saqlash oldidan ko‘rilgan summani tekshiradi. Xato va muvaffaqiyat holatlari alohida ko‘rsatiladi.
- IndexNow preview domenidan yuborilmaydi. SEO sahifa muvaffaqiyatli saqlangandan keyingina xabar beriladi. SEO manager sinovi CI ga qo‘shildi.
- EduBek chatidan chiqishda ovozli xabar recorderi, mikrofon track’lari va speech recognition yopiladi. Ruxsat dialogi kech qaytsa yangi ochilgan stream darhol yopiladi.
- Mock imtihonida browser storage vaqtincha ishlamasa, mehmon identifikatori joriy sahifa davomida barqaror saqlanadi.
- Mock imtihon autosave so‘rovlari navbat bilan yuboriladi; kech javob eski holatni qaytarmaydi. Internet qaytganda yoki “Qayta urinish” bosilganda oxirgi javob yuboriladi. Mobil imtihon headeri 320/390 px ekranda ikki qatorga o‘tkazildi.
- Owner va o‘quvchi ro‘yxatining 4 soniyalik refresh callback’i barqarorlashdi; o‘quvchi profili yangilanishida eski render qiymatiga tayanilmaydi. Browser storage bloklanganida profil, owner holati, mavzu va DB cache o‘qish/yozish xatoni ushlaydi. Maxfiy owner/student DB snapshot’i browser storage’ga qayta yozilmaydi; eski scope’siz cache o‘chiriladi. Owner huquqi server session tekshiruvidan keyingina ochiladi, logout muvaffaqiyatsiz bo‘lsa UI sessiyani saqlaydi. EduBek Dock unmount paytida joriy timerlar ro‘yxatini yopadi.
- Student Dashboard “Bugungi reja” bo‘sh katalogni bajarilgan vazifa deb belgilamaydi; dars, mashq, kartochka va mock test yo‘qligini alohida ko‘rsatadi.
- General English Listening, Mock va lug‘at kartochkalari izolyatsiyalangan fixture/API testiga qo‘shildi: track ruxsati, transcript sirligi, autosave, resume, grading, SM-2 va boshqa o‘quvchidan izolyatsiya tekshiriladi.
- EduBek ovozli suhbatida STT network, qurilma va constructor/start xatolari recognition’ni yopib, tushunarli xabar bilan qayta boshlashga tayyor idle holatiga qaytadi. Kutmagan turn xatosi ham javobsiz loading’da qolmaydi.
- Owner Panel ustoz profili rasmi endi tekshirilgan upload API orqali saqlanadigan URL oladi. Server rad etgan saqlash forma va AppContext’da muvaffaqiyat sifatida ko‘rsatilmaydi; `0` statistika qiymatlari saqlanadi. FileReader xatosi va yuklash holati foydalanuvchiga ko‘rsatiladi.
- Published Listening mashqining transkripti `db/all` katalogida javob topshirishdan oldin oshkor bo‘lishi tuzatildi. Endi u faqat o‘sha o‘quvchining urinishidan so‘ng ko‘rinadi; owner ko‘rishi saqlandi.
- Boshqa o‘quvchilarning `db/all` profili endi faqat reyting maydonlari bilan proyeksiya qilinadi. Telefon/email, balans, dars IDlari, moderatsiya va xarid tarixi chiqarilmaydi; dars soni alohida hisob sifatida beriladi. O‘z profilini to‘liq o‘qish va Owner ko‘rinishi saqlandi.
- Reduced-motion rejimida scroll reveal bandlari yashirin navbatda kutmaydi. Profil tanlovi va OS media o‘zgarishi sahifani yangilamasdan qo‘llanadi; faol animatsiyalar yopiladi.
- EduBek “Kunlik so‘z” vositasi server/client sanasi farqi sabab noto‘g‘ri so‘z ko‘rsatmasligi uchun barqaror hydration snapshot bilan ishlaydi; so‘z Toshkent yarim tunida almashadi va ochiq panelda ham yangilanadi.
- VIP tarif API endi faqat kirish huquqi tizimi taniydigan noyob IDlarni va xavfsiz narx/muddat/AI limitlarini qabul qiladi. Owner forma rad etilgan saqlashni muvaffaqiyat deb ko‘rsatmaydi; yangi tarif tanlovi mavjud qo‘llanadigan kodlardan tuziladi. Noto‘g‘ri yangi paket uchun pul yechilib, kontent ochilmay qolish xavfi yopildi.
- Sayt konstruktori boshqarmaydigan Books, News va boshqa bo‘limlarni nashr paytida saqlaydi. API mavjud bo‘lim yo‘qolgan yoki takrorlangan so‘rovni rad etadi; xato xabari muvaffaqiyat sifatida ko‘rsatilmaydi. Ko‘chirish harakati eski obyektlarni o‘zgartirmaydi.
- Owner Panel XP/EduCoin mukofoti serverda kutilgan joriy qiymatlar bilan atomik qo‘llanadi; tarmoqdan keyingi takroriy so‘rov ikkinchi marta hisoblanmaydi. Profil va mukofot formasi server rad javobini ko‘rsatadi. AI tahlili ishlamasa uydirma tahlil o‘rniga aniq vaqtinchalik xato chiqadi.
- Platforma foni va Telegram kanal sozlamalari server tasdig‘idan keyingina lokal holatga qo‘llanadi. Noma’lum fon va mavjud bo‘lmagan bonus dars rad etiladi; rad javobi “saqlandi” sifatida ko‘rsatilmaydi. Bonus dars tanlovini bo‘shatish endi serverga yetib boradi.
- Student profil, depozit va Owner o‘chirish oqimlari server tasdig‘idan oldin lokal ma’lumotni o‘zgartirmaydi. Profil matnlari, e-mail, Telegram username, avatar va kitob IDlari serverda tur va uzunlik bo‘yicha tekshiriladi; rad javobi formadagi aniq xato sifatida ko‘rinadi.

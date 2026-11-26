# SmartMaktab (React)

Maktab uchun oltita modulli oflayn veb-ilova. Backend va internet talab qilinmaydi — barcha
ma'lumotlar brauzerning `localStorage`ida (`smartmaktab.v2`) saqlanadi.

## Imkoniyatlar

### Bosh sahifa
- **«Bugun» rejimi** — haqiqiy vaqt bo'yicha hozir ketayotgan dars, keyingi dars va unga qolgan
  daqiqalar; sinfni tanlash mumkin.
- Jonli ko'rsatkichlar: jadval, test natijalari, kutubxona, kechikishlar, o'qituvchilar.

### Dars jadvali
- **Kuniga 6 soat** (08:30–13:50); **5–11-sinflar haftada 6 kun** (dushanbadan shanbagacha),
  **1–4-sinflar 5 kun** — mos ravishda 36 va 30 slot; fan soatlari shu chegaraga taqsimlanadi
  (`src/lib/helpers.js` dagi `HOURS`, `LESSON_SLOTS` va `classDays()`).
- Haftalik jadvalni avtomatik tuzish: o'qituvchi, sinf va xona konfliktlarisiz.
- Ikki darsni almashtirish va konfliktlarni darhol qayta tekshirish.
- Xona nomidan maktab rejasiga o'tish; jadvalni **chop etish (A4)**.
- Jadval faqat **sinf bo'yicha** ko'rsatiladi; o'qituvchi rejimida **sinf jadvalidan oldin (chapda)
  alohida panel** — tanlangan o'qituvchining haftalik jadvali (kunlar bo'yicha, dars vaqtlari, sinf va
  xona bilan). Tor ekranda panel yuqoriga tushadi.
- **Panellar ajratilgan:** o'quvchi faqat **o'z sinfi** jadvalini ko'radi (sinf tanlash,
  «Jadvalni tuzish» va konflikt tahlili unga ko'rinmaydi);
  bu boshqaruv oynalari faqat o'qituvchida.

### Elektron jurnal
- Sana, sinf va darsni tanlab, **davomat** (keldi / yo'q / kechikdi) va **baholarni** (2–5)
  belgilash; uy vazifasini yozish.
- Bir dars uchun yozuv qayta saqlansa yangilanadi; sinf bo'yicha davomat foizi va o'rtacha baho
  avtomatik hisoblanadi.
- So'nggi yozuvlar jadvali, o'quvchilar kesimi va chop etish.

### Baholar va reyting
- O'quvchining oxirgi **1 haftadagi baholari** — fan kartalari ko'rinishida («Bugun», «Kecha»,
  sana bo'yicha guruhlangan).
- Kartani bosish shu fan bo'yicha **sinf reytingini** ochadi.
- **Sinf reytingi**: o'rtacha baho, baholar soni va davomat foizi; top-3 podium va to'liq jadval.
- Namuna tariqasida oxirgi 3 o'quv kuni uchun jurnal yozuvlari avtomatik yaratiladi.

### TestLab
- 11 fandan 15 savolli testlar, 5 daqiqalik taymer; vaqt tugasa avtomatik yakunlanadi.
- Test va savollarni **tahrirlash / o'chirish**, savollarni **ommaviy kiritish**
  (`mavzu | savol | A | B | C | D | to'g'ri`).
- Savollar 15 tadan ko'p bo'lsa, har urinishda **tasodifiy 15 tasi** va aralash variantlar.
- Natijadan keyin **faqat xato qilgan savollarni takrorlash**.
- Tahlil: mavzular bo'yicha zaif joylar, o'quvchilar kesimi, **5 ballik baho**, filtr va chop etish.
- **Test reytingi**: eng ko'p ball to'plagan o'quvchilar — top-3 podium (🥇🥈🥉), so'ng
  `#` bilan jadval: urinishlar, to'g'ri javoblar, o'rtacha foiz, baho va oxirgi sana.

### Navigatsiya
- Maktab rejasida Dijkstra algoritmi bilan eng qisqa yo'l, metr va qadamlar soni.

### Kutubxona
- Katalog: qidiruv, holat/janr filtri, saralash, kitob qo'shish va tahrirlash.
- **O'quvchilar daftori** — har bir o'quvchining qo'lidagi kitoblari va kechikishlari.
- Nusxalar tugaganda **navbatga yozish** va navbatni bekor qilish.
- **Jarima hisobi** — kechikkan kun × 1000 so'm, kitob kartasida va yakuniy jamida.

### Oflayn (PWA)
Ishlab chiqarish yig'ilmasida `manifest.webmanifest` va service worker ro'yxatdan o'tadi:
ilovani brauzerga o'rnatib, internetsiz ochish mumkin.

## Talablar

- Node.js 18 yoki yuqori versiya
- npm

## O'rnatish

```bash
cd SmartMaktab-react
npm install
```

## Ishga tushirish

```bash
npm run dev
```

Brauzerda oching: **http://127.0.0.1:5173/**

## Ishlab chiqarish (production) yig'ish

```bash
npm run build
```

Natija `dist/` papkasida bo'ladi; uni statik server orqali ochish kerak (PWA shu rejimda ishlaydi).

## Serverga ulamasdan ishlash (bitta fayl)

```bash
npm run build:single
```

Natija: **`dist-standalone/SmartMaktab.html`** — CSS va JS ichiga joylangan bitta fayl.
Uni ikki marta bosib brauzerda ochish kifoya: server, internet va o'rnatish shart emas.
Barcha ma'lumot (`smartmaktab.v2`, `smartmaktab.session`) shu brauzerning `localStorage`
ida saqlanadi, hech qanday tashqi so'rov yuborilmaydi.
Faylni boshqa kompyuterga ko'chirsangiz — ma'lumot ham yangi brauzerda bo'sh boshlanadi.

## Ma'lumotni tozalash

Brauzer konsolida:

```js
localStorage.removeItem("smartmaktab.v2");
location.reload();
```

## Kirish nazorati va rollar

Sayt endi ochiq emas: ilova ochilganda **kirish ekrani** chiqadi va faqat maktab a'zolari ichkariga kiradi.

- **O'quvchi**: sinf va o'z ismini tanlaydi, keyin 4 xonali kirish kodini kiritadi.
  Hozir kod **tekshirilmaydi** — istalgan 4 xonali kod bilan kirish mumkin (namoyish rejimi).
  `src/lib/auth.js` dagi `studentCode()` funksiyasi har bir o'quvchi uchun doimiy kod hisoblab
  beradi va u faqat ma'lumot sifatida (Profil, «🔑 Kodlar») ko'rsatiladi; kodni qayta
  tekshirish uchun `LoginForm.jsx` dagi `studentCode` solishtiruvini qaytarish kifoya.
- **O'qituvchi**: parol — `maktab2026` (seed'dagi `meta.teacherCode`).
  O'qituvchi rejimida yuqori paneldagi **🔑 Kodlar** tugmasi barcha o'quvchilar kodlarini
  ko'rsatadi (ism yoki sinf bo'yicha qidirish bilan).
- Sessiya `localStorage` dagi `smartmaktab.session` kalitida saqlanadi; **Chiqish** tugmasi uni o'chiradi.
- **👤 Profil** bo'limida hisob kartasi (ism, sinf, rol, o'quvchi kirish kodi, kirgan vaqt) va
  **«Boshqa hisob bilan kirish»** formasi bor — hisobni saytdan chiqmasdan almashtirish mumkin.
  Yuqori paneldagi ism/avatar belgisi ham shu bo'limni ochadi.
- O'qituvchi profilida qo'shimcha **«Mening dars jadvalim»** bloki: o'qituvchini tanlab,
  uning haftalik jadvali (6 kun × 6 soat) **dars vaqtlari** (08:30–09:15 …), fan, sinf va xona
  bilan ko'rsatiladi.
- Panellar ajratilgan: o'quvchida **Jurnal** yo'q, o'qituvchida esa **Testlar** bo'limi,
  «TestLab» kartasi va «Testni yechish» tugmasi ko'rinmaydi (testlar faqat o'quvchilar uchun).
  **Baholar**da o'quvchi uchun sinf va ism o'ziga qulflangan.
- **Cheklov:** bu brauzerdagi mahalliy nazorat (ma'lumotlar baribir `localStorage` da).
  Haqiqiy himoya uchun server va haqiqiy autentifikatsiya kerak.

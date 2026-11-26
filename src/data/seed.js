/* ============================================================
   Namunaviy ma'lumotlar — birinchi ochilishda yaratiladi.
   ============================================================ */

import { addDays, mulberry32, todayISO } from "../lib/helpers.js";

export function defaultDB() {
  const subjects = [
    { id: "s-ona", name: "Ona tili", hours: 2, room: "" },
    { id: "s-adab", name: "Adabiyot", hours: 2, room: "" },
    { id: "s-mat", name: "Matematika", hours: 5, room: "" },
    { id: "s-ing", name: "Ingliz tili", hours: 3, room: "" },
    { id: "s-fiz", name: "Fizika", hours: 2, room: "room-fizika" },
    { id: "s-kim", name: "Kimyo", hours: 2, room: "room-kimyo" },
    { id: "s-bio", name: "Biologiya", hours: 2, room: "" },
    { id: "s-tar", name: "Tarix", hours: 2, room: "" },
    { id: "s-geo", name: "Geografiya", hours: 2, room: "" },
    { id: "s-inf", name: "Informatika", hours: 2, room: "room-komp" },
    { id: "s-jt", name: "Jismoniy tarbiya", hours: 2, room: "room-sport" },
  ];

  const classes = Array.from({ length: 11 }, (_, i) => i + 1).map((grade) => ({
    id: "c-" + grade,
    name: grade + "-sinf",
  }));

  const teachers = [
    { id: "t1", name: "Nodira Karimova", subjectId: "s-ona" },
    { id: "t2", name: "Saodat Yusupova", subjectId: "s-ona" },
    { id: "t3", name: "Aziza Rahimova", subjectId: "s-adab" },
    { id: "t4", name: "Dilshod Ergashev", subjectId: "s-adab" },
    { id: "t5", name: "Botir Aliyev", subjectId: "s-mat" },
    { id: "t6", name: "Kamola Sattorova", subjectId: "s-mat" },
    { id: "t7", name: "Malika Tosheva", subjectId: "s-ing" },
    { id: "t8", name: "Jasur Normatov", subjectId: "s-ing" },
    { id: "t9", name: "Rustam Qodirov", subjectId: "s-fiz" },
    { id: "t10", name: "Zulfiya Ismoilova", subjectId: "s-kim" },
    { id: "t11", name: "Gulnora Xolmatova", subjectId: "s-bio" },
    { id: "t12", name: "Sardor Umarov", subjectId: "s-tar" },
    { id: "t13", name: "Feruza Mirzayeva", subjectId: "s-geo" },
    { id: "t14", name: "Ulugbek Nazarov", subjectId: "s-inf" },
    { id: "t15", name: "Dilshod Yusupov", subjectId: "s-jt" },
  ];

  const rooms = [
    { id: "room-101", name: "101-xona" },
    { id: "room-102", name: "102-xona" },
    { id: "room-103", name: "103-xona" },
    { id: "room-104", name: "104-xona" },
    { id: "room-105", name: "105-xona" },
    { id: "room-201", name: "201-xona" },
    { id: "room-202", name: "202-xona" },
    { id: "room-203", name: "203-xona" },
    { id: "room-fizika", name: "Fizika xonasi" },
    { id: "room-kimyo", name: "Kimyo xonasi" },
    { id: "room-komp", name: "Kompyuter xonasi" },
    { id: "room-sport", name: "Sport zali" },
  ];

  /* --- O'quvchilar: har bir sinfda 8 nafar --- */
  const STUDENT_NAMES = [
    "Ali Valiyev",
    "Dilnoza Karimova",
    "Javohir Tursunov",
    "Malika Yusupova",
    "Sardor Nazarov",
    "Nilufar Qodirova",
    "Bekzod Ismoilov",
    "Zarina Sattorova",
    "Aziz Rahimov",
    "Gulnora Xolmatova",
    "Temur Ergashev",
    "Shahzoda Mirzayeva",
    "Jasur Normatov",
    "Kamola Tosheva",
    "Rustam Qodirov",
    "Feruza Umarova",
    "Ulugbek Nazarov",
    "Sevinch Alimova",
    "Doston Yo'ldoshev",
    "Madina Salimova",
    "Ibrohim Xasanov",
    "Nodira Sobirova",
    "Shohruh Abdullayev",
    "Zulfiya Ismoilova",
    "Davron Sultonov",
    "Aziza Norboyeva",
    "Sanjar Xudoyberdiyev",
    "Mexribon Qosimova",
    "Anvar Toshpulatov",
    "Dildora Yoqubova",
    "Islom Rustamov",
    "Zebo Fayziyeva",
    "Kamron Berdiyev",
    "Nargiza Ergasheva",
    "Firdavs Rahimov",
    "Ozoda Sharipova",
    "Alisher Mirzayev",
    "Sitora Yusupova",
    "Farrux G'ulomov",
    "Mohira Karimova",
  ];

  const students = classes.flatMap((cls, ci) =>
    Array.from({ length: 8 }, (_, k) => ({
      id: "st-" + cls.id + "-" + (k + 1),
      classId: cls.id,
      name: STUDENT_NAMES[(ci * 8 + k) % STUDENT_NAMES.length],
    }))
  );

  /* --- TestLab: tayyor test --- */
  const testId = "test-mat-1";
  const questions = [
    {
      id: "q1",
      topic: "Algebra",
      text: "(x + 3)(x - 3) ni soddalashtiring.",
      options: ["x² - 9", "x² + 9", "x² - 6x + 9", "x² + 6x + 9"],
      correct: 0,
    },
    {
      id: "q2",
      topic: "Algebra",
      text: "2x + 7 = 19 tenglamaning ildizini toping.",
      options: ["4", "6", "7", "12"],
      correct: 1,
    },
    {
      id: "q3",
      topic: "Geometriya",
      text: "To'g'ri to'rtburchakning tomonlari 6 va 9. Yuzi qancha?",
      options: ["15", "30", "54", "60"],
      correct: 2,
    },
    {
      id: "q4",
      topic: "Geometriya",
      text: "Uchburchak ichki burchaklari yig'indisi necha gradus?",
      options: ["90", "180", "270", "360"],
      correct: 1,
    },
    {
      id: "q5",
      topic: "Foizlar",
      text: "200 ning 15% i qancha?",
      options: ["15", "20", "30", "35"],
      correct: 2,
    },
    {
      id: "q6",
      topic: "Foizlar",
      text: "Kitob narxi 40 000 so'm edi, 25% arzonlashdi. Yangi narx?",
      options: ["28 000", "30 000", "32 000", "35 000"],
      correct: 1,
    },
  ];

  /* --- Har bir fan uchun tayyor testlar --- */
  const tests = [
    { id: testId, title: "Matematika testlari", subject: "Matematika", questions },
    {
      id: "test-ona-1",
      title: "Ona tili testlari",
      subject: "Ona tili",
      questions: [
        { id: "ona-q1", topic: "So'z turkumlari", text: "Qaysi so'z ot turkumiga mansub?", options: ["yugurmoq", "kitob", "chiroyli", "tez"], correct: 1 },
        { id: "ona-q2", topic: "So'z turkumlari", text: "Fe'l qanday savolga javob beradi?", options: ["Kim? Nima?", "Nima qildi? Nima qilmoqchi?", "Qanday? Qanaqa?", "Necha? Qancha?"], correct: 1 },
        { id: "ona-q3", topic: "Morfologiya", text: "«Kitoblar» so'zida qaysi qo'shimcha bor?", options: ["-lar (ko'plik)", "-ning (qaratqich)", "-ga (jo'nalish)", "-dan (chiqish)"], correct: 0 },
        { id: "ona-q4", topic: "Imlo", text: "Qaysi gapda bosh harflar to'g'ri qo'llangan?", options: ["biz Toshkentga bordik.", "Biz toshkentga bordik.", "Biz Toshkentga bordik.", "biz toshkentga bordik."], correct: 2 },
        { id: "ona-q5", topic: "Leksika", text: "Sinonim so'zlar qaysi qatorda berilgan?", options: ["katta — kichik", "chiroyli — go'zal", "tez — sekin", "issiq — sovuq"], correct: 1 }
      ]
    },
    {
      id: "test-adab-1",
      title: "Adabiyot testlari",
      subject: "Adabiyot",
      questions: [
        { id: "adab-q1", topic: "Mualliflar", text: "«O'tkan kunlar» romanining muallifi kim?", options: ["Abdulla Qodiriy", "Cho'lpon", "Abdulla Qahhor", "G'afur G'ulom"], correct: 0 },
        { id: "adab-q2", topic: "Mualliflar", text: "«Shum bola» qissasini kim yozgan?", options: ["Abdulla Qahhor", "G'afur G'ulom", "Oybek", "Pirimqul Qodirov"], correct: 1 },
        { id: "adab-q3", topic: "Mualliflar", text: "«Kecha va kunduz» romani muallifi kim?", options: ["Abdulla Qodiriy", "Zulfiya", "Cho'lpon", "Hamid Olimjon"], correct: 2 },
        { id: "adab-q4", topic: "Mualliflar", text: "Alisher Navoiyning besh dostondan iborat turkumi qanday nomlanadi?", options: ["Xamsa", "Boburnoma", "Devon", "Ruboiy"], correct: 0 },
        { id: "adab-q5", topic: "Janrlar", text: "Qaysi asar doston janriga mansub?", options: ["Alpomish", "Sarob", "Shum bola", "Mehrobdan chayon"], correct: 0 }
      ]
    },
    {
      id: "test-ing-1",
      title: "Ingliz tili testlari",
      subject: "Ingliz tili",
      questions: [
        { id: "ing-q1", topic: "Grammar", text: "Choose the correct form: She ___ to school every day.", options: ["go", "goes", "going", "gone"], correct: 1 },
        { id: "ing-q2", topic: "Grammar", text: "What is the plural form of «child»?", options: ["childs", "childrens", "children", "child"], correct: 2 },
        { id: "ing-q3", topic: "Vocabulary", text: "Choose the correct translation: «kitob»", options: ["table", "book", "window", "pen"], correct: 1 },
        { id: "ing-q4", topic: "Grammar", text: "___ you like tea?", options: ["Does", "Do", "Is", "Are"], correct: 1 },
        { id: "ing-q5", topic: "Grammar", text: "What is the past tense of «go»?", options: ["goed", "gone", "went", "going"], correct: 2 }
      ]
    },
    {
      id: "test-fiz-1",
      title: "Fizika testlari",
      subject: "Fizika",
      questions: [
        { id: "fiz-q1", topic: "Mexanika", text: "Nyutonning ikkinchi qonuni qaysi formula bilan ifodalanadi?", options: ["F = ma", "E = mc²", "v = s / t", "P = UI"], correct: 0 },
        { id: "fiz-q2", topic: "Mexanika", text: "1 kg massali jismga 1 m/s² tezlanish beruvchi kuch necha nyuton?", options: ["0,5 N", "1 N", "9,8 N", "10 N"], correct: 1 },
        { id: "fiz-q3", topic: "Elektr", text: "Elektr tok kuchining o'lchov birligi qanday?", options: ["Volt", "Vatt", "Amper", "Om"], correct: 2 },
        { id: "fiz-q4", topic: "Optika", text: "Yorug'likning vakuumdagi tezligi taxminan qancha?", options: ["300 000 km/s", "3 000 km/s", "30 000 km/s", "3 000 000 km/s"], correct: 0 },
        { id: "fiz-q5", topic: "Issiqlik", text: "Normal sharoitda suv necha gradusda qaynaydi?", options: ["90 °C", "100 °C", "120 °C", "0 °C"], correct: 1 }
      ]
    },
    {
      id: "test-kim-1",
      title: "Kimyo testlari",
      subject: "Kimyo",
      questions: [
        { id: "kim-q1", topic: "Moddalar", text: "Suvning kimyoviy formulasi qanday?", options: ["CO₂", "H₂O", "O₂", "NaCl"], correct: 1 },
        { id: "kim-q2", topic: "Elementlar", text: "Kislorodning kimyoviy belgisi qaysi?", options: ["K", "O", "C", "H"], correct: 1 },
        { id: "kim-q3", topic: "Elementlar", text: "Davriy jadvaldagi birinchi element qaysi?", options: ["Geliy", "Vodorod", "Litiy", "Kislorod"], correct: 1 },
        { id: "kim-q4", topic: "Atom tuzilishi", text: "Neytral atomda protonlar soni nimaga teng?", options: ["Neytronlar soniga", "Elektronlar soniga", "Nuklonlar soniga", "Massaga"], correct: 1 },
        { id: "kim-q5", topic: "Moddalar", text: "CO₂ qanday modda?", options: ["Karbonat angidrid", "Uglerod oksidi", "Suv", "Osh tuzi"], correct: 0 }
      ]
    },
    {
      id: "test-bio-1",
      title: "Biologiya testlari",
      subject: "Biologiya",
      questions: [
        { id: "bio-q1", topic: "Hujayra", text: "Hujayraning «energetik stansiyasi» hisoblanadigan organoid qaysi?", options: ["Ribosoma", "Mitoxondriya", "Yadro", "Vakuola"], correct: 1 },
        { id: "bio-q2", topic: "Hujayra", text: "Fotosintez hujayraning qaysi organoidida sodir bo'ladi?", options: ["Xloroplast", "Mitoxondriya", "Lizosoma", "Yadrocha"], correct: 0 },
        { id: "bio-q3", topic: "Odam anatomiyasi", text: "Odam yuragi nechta kamera (bo'lim)dan iborat?", options: ["2", "3", "4", "5"], correct: 2 },
        { id: "bio-q4", topic: "Odam anatomiyasi", text: "Qonga qizil rang beruvchi modda qanday nomlanadi?", options: ["Gemoglobin", "Xlorofill", "Insulin", "Keratin"], correct: 0 },
        { id: "bio-q5", topic: "Hujayra", text: "DNK ning asosiy vazifasi nima?", options: ["Energiya ishlab chiqarish", "Irsiy axborotni saqlash", "Oqsillarni parchalash", "Suvni tashish"], correct: 1 }
      ]
    },
    {
      id: "test-tar-1",
      title: "Tarix testlari",
      subject: "Tarix",
      questions: [
        { id: "tar-q1", topic: "Sanalar", text: "O'zbekiston qachon mustaqillikka erishdi?", options: ["1990-yil 1-sentabr", "1991-yil 1-sentabr", "1992-yil 8-dekabr", "1991-yil 31-avgust"], correct: 1 },
        { id: "tar-q2", topic: "Shaxslar", text: "Amir Temur qaysi davlatga asos solgan?", options: ["Temuriylar davlati", "Xorazm davlati", "Buxoro amirligi", "Qo'qon xonligi"], correct: 0 },
        { id: "tar-q3", topic: "Shaxslar", text: "«Boburnoma» asarining muallifi kim?", options: ["Alisher Navoiy", "Zahiriddin Muhammad Bobur", "Amir Temur", "Ulug'bek"], correct: 1 },
        { id: "tar-q4", topic: "Tarixiy jarayonlar", text: "Buyuk ipak yo'li asosan nimani bog'lagan?", options: ["Sharq va G'arbni", "Shimol va Janubni", "Faqat Osiyoni", "Faqat Yevropani"], correct: 0 },
        { id: "tar-q5", topic: "Sanalar", text: "O'zbekiston Respublikasi Konstitutsiyasi qachon qabul qilingan?", options: ["1991-yil 1-sentabr", "1992-yil 8-dekabr", "1993-yil 8-dekabr", "1992-yil 1-sentabr"], correct: 1 }
      ]
    },
    {
      id: "test-geo-1",
      title: "Geografiya testlari",
      subject: "Geografiya",
      questions: [
        { id: "geo-q1", topic: "Okeanlar va materiklar", text: "Yer yuzidagi eng katta okean qaysi?", options: ["Atlantika okeani", "Hind okeani", "Tinch okeani", "Shimoliy Muz okeani"], correct: 2 },
        { id: "geo-q2", topic: "Okeanlar va materiklar", text: "Yer yuzidagi eng katta materik qaysi?", options: ["Afrika", "Yevrosiyo", "Shimoliy Amerika", "Antarktida"], correct: 1 },
        { id: "geo-q3", topic: "O'zbekiston geografiyasi", text: "O'zbekistonning poytaxti qaysi shahar?", options: ["Samarqand", "Buxoro", "Toshkent", "Nukus"], correct: 2 },
        { id: "geo-q4", topic: "O'zbekiston geografiyasi", text: "O'zbekistondagi eng katta daryo qaysi?", options: ["Sirdaryo", "Amudaryo", "Zarafshon", "Chirchiq"], correct: 1 },
        { id: "geo-q5", topic: "Iqlim", text: "Ekvatorial iqlim kamari asosan qayerda tarqalgan?", options: ["Ekvator atrofida", "Qutblarda", "O'rta Osiyoda", "Antarktidada"], correct: 0 }
      ]
    },
    {
      id: "test-inf-1",
      title: "Informatika testlari",
      subject: "Informatika",
      questions: [
        { id: "inf-q1", topic: "Qurilmalar", text: "1 bayt necha bitga teng?", options: ["4", "8", "16", "32"], correct: 1 },
        { id: "inf-q2", topic: "Algoritmlar", text: "Algoritmning asosiy xossalaridan biri qaysi?", options: ["Aniqlik va natijaviylik", "Rang va shakl", "Tezlik va ovoz", "Faqat uzunlik"], correct: 0 },
        { id: "inf-q3", topic: "Qurilmalar", text: "Kompyuterning hisoblash ishlarini bajaruvchi asosiy qurilmasi qaysi?", options: ["Monitor", "Protsessor", "Klaviatura", "Printer"], correct: 1 },
        { id: "inf-q4", topic: "Web", text: "HTML asosan nima uchun ishlatiladi?", options: ["Veb-sahifa tuzilmasini yaratish", "Rasm chizish", "Musiqa yozish", "Faylni siqish"], correct: 0 },
        { id: "inf-q5", topic: "Sanoq sistemalari", text: "Ikkilik sanoq sistemasidagi 101 soni o'nlik sanoqda nechaga teng?", options: ["3", "4", "5", "6"], correct: 2 }
      ]
    },
    {
      id: "test-jt-1",
      title: "Jismoniy tarbiya testlari",
      subject: "Jismoniy tarbiya",
      questions: [
        { id: "jt-q1", topic: "Sport turlari", text: "Futbol o'yinida bir jamoada maydonda nechta o'yinchi bo'ladi?", options: ["9", "10", "11", "12"], correct: 2 },
        { id: "jt-q2", topic: "Sport turlari", text: "Basketbol o'yinida bir jamoada maydonda nechta o'yinchi bo'ladi?", options: ["5", "6", "7", "11"], correct: 0 },
        { id: "jt-q3", topic: "Sport turlari", text: "Yugurish va sakrash mashqlari qaysi sport turiga kiradi?", options: ["Yengil atletika", "Og'ir atletika", "Suzish", "Gimnastika"], correct: 0 },
        { id: "jt-q4", topic: "Qoidalar", text: "Suzish musobaqalari qayerda o'tkaziladi?", options: ["Stadionda", "Basseynda", "Sport zalida", "Maydonda"], correct: 1 },
        { id: "jt-q5", topic: "Musobaqalar", text: "Yozgi Olimpiya o'yinlari necha yilda bir marta o'tkaziladi?", options: ["2", "3", "4", "5"], correct: 2 }
      ]
    }
  ];

  /* Har bir testni 15 savolga yetkazish (mavjud savollarga qo'shimcha) */
  const extraQuestions = {
    "test-mat-1": [
      { id: "mat-q7", topic: "Sonlar", text: "3/4 qismi 12 ga teng son qaysi?", options: ["9", "12", "16", "18"], correct: 2 },
      { id: "mat-q8", topic: "Sonlar", text: "Eng kichik tub son qaysi?", options: ["0", "1", "2", "3"], correct: 2 },
      { id: "mat-q9", topic: "Algebra", text: "x² = 49 tenglamaning musbat ildizi nechaga teng?", options: ["-7", "0", "7", "14"], correct: 2 },
      { id: "mat-q10", topic: "Sonlar", text: "0,25 sonini oddiy kasr ko'rinishida yozing.", options: ["1/2", "1/4", "2/5", "3/4"], correct: 1 },
      { id: "mat-q11", topic: "Geometriya", text: "Tomonlari 5 va 7 bo'lgan to'g'ri to'rtburchakning perimetri qancha?", options: ["12", "24", "35", "70"], correct: 1 },
      { id: "mat-q12", topic: "Sonlar", text: "15 va 20 sonlarining eng kichik umumiy karralisi (EKUK) qancha?", options: ["30", "45", "60", "300"], correct: 2 },
      { id: "mat-q13", topic: "Geometriya", text: "Aylana yuzasi qaysi formula bilan hisoblanadi?", options: ["2πr", "πr²", "πd", "r²"], correct: 1 },
      { id: "mat-q14", topic: "Algebra", text: "Ketma-ketlikni davom ettiring: 2, 4, 8, 16, …", options: ["18", "24", "32", "64"], correct: 2 },
      { id: "mat-q15", topic: "Statistika", text: "4, 6, 8, 10 sonlarining o'rta arifmetigi qancha?", options: ["6", "7", "8", "9"], correct: 1 }
    ],
    "test-ona-1": [
      { id: "ona-q6", topic: "So'z turkumlari", text: "Qaysi so'z sifat turkumiga mansub?", options: ["kitob", "chiroyli", "yugurmoq", "besh"], correct: 1 },
      { id: "ona-q7", topic: "So'z turkumlari", text: "Qaysi so'z son turkumiga mansub?", options: ["kitob", "chiroyli", "yugurmoq", "besh"], correct: 3 },
      { id: "ona-q8", topic: "Morfologiya", text: "«Maktabga» so'zida qaysi kelishik qo'shimchasi bor?", options: ["-lar (ko'plik)", "-ning (qaratqich)", "-ga (jo'nalish)", "-dan (chiqish)"], correct: 2 },
      { id: "ona-q9", topic: "Leksika", text: "Antonim so'zlar juftligi qaysi qatorda berilgan?", options: ["katta — kichik", "chiroyli — go'zal", "tez — tez", "kitob — daftar"], correct: 0 },
      { id: "ona-q10", topic: "Sintaksis", text: "Gapning bosh bo'laklari qaysilar?", options: ["ega va kesim", "aniqlovchi va to'ldiruvchi", "hol va kesim", "ega va hol"], correct: 0 },
      { id: "ona-q11", topic: "Sintaksis", text: "«Bolalar kitob o'qidi» gapida ega qaysi so'z?", options: ["bolalar", "kitob", "o'qidi", "gapda ega yo'q"], correct: 0 },
      { id: "ona-q12", topic: "Fonetika", text: "Qaysi so'zda bo'g'inlar to'g'ri bo'lingan?", options: ["ki-tob", "kit-ob", "k-itob", "kitob-"], correct: 0 },
      { id: "ona-q13", topic: "Fonetika", text: "O'zbek lotin alifbosida nechta unli harf bor?", options: ["5", "6", "7", "8"], correct: 1 },
      { id: "ona-q14", topic: "Sintaksis", text: "Qaysi gap savol gap hisoblanadi?", options: ["Sen keldingmi?", "Sen kelding.", "Kel! (buyruq)", "Sen kelsang, kel."], correct: 0 },
      { id: "ona-q15", topic: "Sintaksis", text: "«Kitob va daftar» birikmasida qanday bog'lovchi ishlatilgan?", options: ["va (bog'lovchi)", "lekin (zidlovchi)", "chunki (sabab)", "agar (shart)"], correct: 0 }
    ],
    "test-adab-1": [
      { id: "adab-q6", topic: "Mualliflar", text: "«Sarob» romanining muallifi kim?", options: ["Abdulla Qodiriy", "Abdulla Qahhor", "Cho'lpon", "Oybek"], correct: 1 },
      { id: "adab-q7", topic: "Qahramonlar", text: "«Yulduzli tunlar» romanining bosh qahramoni kim?", options: ["Amir Temur", "Zahiriddin Muhammad Bobur", "Alisher Navoiy", "Ulug'bek"], correct: 1 },
      { id: "adab-q8", topic: "Janrlar", text: "«Alpomish» asari qaysi janrga mansub?", options: ["Roman", "Qissa", "Doston", "Hikoya"], correct: 2 },
      { id: "adab-q9", topic: "Janrlar", text: "«Boburnoma» qanday janrdagi asar?", options: ["Memuar", "Roman", "Doston", "Hikoya"], correct: 0 },
      { id: "adab-q10", topic: "Asarlar", text: "Alisher Navoiyning «Xamsa»si nechta dostondan iborat?", options: ["3", "4", "5", "7"], correct: 2 },
      { id: "adab-q11", topic: "Mualliflar", text: "«Mehrobdan chayon» romanini kim yozgan?", options: ["Abdulla Qodiriy", "Abdulla Qahhor", "Cho'lpon", "G'afur G'ulom"], correct: 0 },
      { id: "adab-q12", topic: "Qahramonlar", text: "«Shum bola» qissasining bosh qahramoni ismi nima?", options: ["Otabek", "Qoravoy", "Zebi", "Kumush"], correct: 1 },
      { id: "adab-q13", topic: "Qahramonlar", text: "«O'tkan kunlar» romanining asosiy qahramonlari kimlar?", options: ["Qoravoy va Zebi", "Bobur va Zebi", "Otabek va Kumush", "Alpomish va Barchin"], correct: 2 },
      { id: "adab-q14", topic: "Qahramonlar", text: "«Kecha va kunduz» romanidagi asosiy ayol qahramon kim?", options: ["Kumush", "Zebi", "Barchin", "Oygul"], correct: 1 },
      { id: "adab-q15", topic: "Mualliflar", text: "Zulfiya qaysi janrda ijod qilgan?", options: ["She'riyat", "Drama", "Roman", "Publitsistika"], correct: 0 }
    ],
    "test-ing-1": [
      { id: "ing-q6", topic: "Grammar", text: "Choose the correct form: I ___ a student.", options: ["am", "is", "are", "be"], correct: 0 },
      { id: "ing-q7", topic: "Grammar", text: "What is the past tense of «eat»?", options: ["eat", "ate", "eaten", "eating"], correct: 1 },
      { id: "ing-q8", topic: "Grammar", text: "What is the plural form of «mouse»?", options: ["mouses", "mices", "mice", "mouse"], correct: 2 },
      { id: "ing-q9", topic: "Grammar", text: "Choose the correct article: ___ apple", options: ["a", "an", "the", "—"], correct: 1 },
      { id: "ing-q10", topic: "Vocabulary", text: "Choose the correct translation: «maktab»", options: ["school", "house", "street", "city"], correct: 0 },
      { id: "ing-q11", topic: "Vocabulary", text: "Which word is a color?", options: ["table", "window", "blue", "run"], correct: 2 },
      { id: "ing-q12", topic: "Grammar", text: "Choose the correct form: They ___ playing football now.", options: ["is", "am", "are", "be"], correct: 2 },
      { id: "ing-q13", topic: "Grammar", text: "What is the comparative form of «big»?", options: ["biger", "bigger", "more big", "biggest"], correct: 1 },
      { id: "ing-q14", topic: "Vocabulary", text: "What is the opposite of «hot»?", options: ["cold", "warm", "sunny", "fire"], correct: 0 },
      { id: "ing-q15", topic: "Grammar", text: "Choose the correct question word: ___ is your name?", options: ["What", "Who", "Where", "When"], correct: 0 }
    ],
    "test-fiz-1": [
      { id: "fiz-q6", topic: "Mexanika", text: "Kuchning o'lchov birligi qanday?", options: ["Joul", "Nyuton", "Vatt", "Paskal"], correct: 1 },
      { id: "fiz-q7", topic: "Mexanika", text: "Massa qaysi birlikda o'lchanadi?", options: ["Kilogramm", "Metr", "Sekund", "Nyuton"], correct: 0 },
      { id: "fiz-q8", topic: "Mexanika", text: "Tekis harakat tezligi qaysi formula bilan topiladi?", options: ["F = ma", "P = mg", "v = s / t", "A = Fs"], correct: 2 },
      { id: "fiz-q9", topic: "Mexanika", text: "1 kilometr necha metrga teng?", options: ["100", "1000", "10 000", "10"], correct: 1 },
      { id: "fiz-q10", topic: "Mexanika", text: "Bosimning o'lchov birligi qanday?", options: ["Nyuton", "Joul", "Paskal", "Vatt"], correct: 2 },
      { id: "fiz-q11", topic: "Elektr", text: "Quvvatning o'lchov birligi qanday?", options: ["Om", "Amper", "Volt", "Vatt"], correct: 3 },
      { id: "fiz-q12", topic: "Mexanika", text: "Jismning og'irlik kuchi qaysi formula bilan hisoblanadi?", options: ["F = ma", "P = mg", "E = mc²", "v = s / t"], correct: 1 },
      { id: "fiz-q13", topic: "Elektr", text: "Elektr qarshiligining o'lchov birligi qanday?", options: ["Om", "Volt", "Amper", "Vatt"], correct: 0 },
      { id: "fiz-q14", topic: "Issiqlik", text: "Normal sharoitda suv necha gradusda muzlaydi?", options: ["0 °C", "4 °C", "100 °C", "-10 °C"], correct: 0 },
      { id: "fiz-q15", topic: "Optika", text: "Yorug'lik qaysi muhitda eng tez tarqaladi?", options: ["Vakuumda", "Suvda", "Shishada", "Havoda"], correct: 0 }
    ],
    "test-kim-1": [
      { id: "kim-q6", topic: "Moddalar", text: "Osh tuzining kimyoviy formulasi qanday?", options: ["KCl", "NaCl", "NaHCO₃", "CaCO₃"], correct: 1 },
      { id: "kim-q7", topic: "Elementlar", text: "Vodorodning kimyoviy belgisi qaysi?", options: ["H", "O", "N", "C"], correct: 0 },
      { id: "kim-q8", topic: "Elementlar", text: "Azotning kimyoviy belgisi qaysi?", options: ["O", "C", "N", "Na"], correct: 2 },
      { id: "kim-q9", topic: "Elementlar", text: "Temirning kimyoviy belgisi qaysi?", options: ["Cu", "Fe", "Zn", "Ag"], correct: 1 },
      { id: "kim-q10", topic: "Moddalar", text: "Havo tarkibida eng ko'p qaysi gaz bor?", options: ["Azot", "Kislorod", "Karbonat angidrid", "Argon"], correct: 0 },
      { id: "kim-q11", topic: "Reaksiyalar", text: "Kislotalar lakmus qog'ozini qanday rangga o'zgartiradi?", options: ["Ko'k", "Qizil", "Yashil", "Rangsiz"], correct: 1 },
      { id: "kim-q12", topic: "Moddalar", text: "Suvning molyar massasi qancha?", options: ["16 g/mol", "17 g/mol", "18 g/mol", "20 g/mol"], correct: 2 },
      { id: "kim-q13", topic: "Elementlar", text: "Kimyoviy elementlarning davriy jadvalini kim yaratgan?", options: ["Nyuton", "D. Mendeleyev", "Dalton", "Lavuazye"], correct: 1 },
      { id: "kim-q14", topic: "Elementlar", text: "Kislorodning nisbiy atom massasi nechaga teng?", options: ["8", "16", "32", "12"], correct: 1 },
      { id: "kim-q15", topic: "Moddalar", text: "CO qanday modda?", options: ["Uglerod oksidi", "Karbonat angidrid", "Suv", "Osh tuzi"], correct: 0 }
    ],
    "test-bio-1": [
      { id: "bio-q6", topic: "Hujayra", text: "O'simliklarning yashil pigmenti qanday nomlanadi?", options: ["Xlorofill", "Gemoglobin", "Melanin", "Karotin"], correct: 0 },
      { id: "bio-q7", topic: "Odam anatomiyasi", text: "Qonni tomirlar bo'ylab haydab turuvchi organ qaysi?", options: ["O'pka", "Jigar", "Yurak", "Buyrak"], correct: 2 },
      { id: "bio-q8", topic: "Odam anatomiyasi", text: "Odam tanasidagi eng katta organ qaysi?", options: ["Jigar", "Teri", "O'pka", "Miya"], correct: 1 },
      { id: "bio-q9", topic: "Odam anatomiyasi", text: "Nafas olish organi qaysi?", options: ["O'pka", "Yurak", "Oshqozon", "Buyrak"], correct: 0 },
      { id: "bio-q10", topic: "Hujayra", text: "O'simlik hujayrasining qobig'i asosan nimadan tashkil topgan?", options: ["Xitin", "Kreatin", "Tsellyuloza", "Kollagen"], correct: 2 },
      { id: "bio-q11", topic: "Fiziologiya", text: "Odamda nechta asosiy qon guruhi bor?", options: ["2", "3", "4", "6"], correct: 2 },
      { id: "bio-q12", topic: "Fiziologiya", text: "C vitamini yetishmasligi qaysi kasallikka olib keladi?", options: ["Rakit", "Singa", "Anemiya", "Zob"], correct: 1 },
      { id: "bio-q13", topic: "Odam anatomiyasi", text: "Katta odam tanasida nechta suyak bor?", options: ["180", "200", "206", "300"], correct: 2 },
      { id: "bio-q14", topic: "Hujayra", text: "Fotosintez uchun o'simlik qaysi gazni o'zlashtiradi?", options: ["Kislorod", "Karbonat angidrid", "Azot", "Vodorod"], correct: 1 },
      { id: "bio-q15", topic: "Genetika", text: "Irsiyat qonuniyatlarini o'rganuvchi fan qanday nomlanadi?", options: ["Genetika", "Ekologiya", "Anatomiya", "Botanika"], correct: 0 }
    ],
    "test-tar-1": [
      { id: "tar-q6", topic: "Sanalar", text: "O'zbekistonda Mustaqillik kuni qaysi sana?", options: ["1-sentabr", "8-dekabr", "1-yanvar", "9-may"], correct: 0 },
      { id: "tar-q7", topic: "Shaxslar", text: "Amir Temur qaysi shaharda tug'ilgan?", options: ["Samarqand", "Buxoro", "Shahrisabz", "Toshkent"], correct: 2 },
      { id: "tar-q8", topic: "Shaxslar", text: "Mirzo Ulug'bek qaysi sohada mashhur olim bo'lgan?", options: ["Tibbiyot", "Astronomiya", "Adabiyot", "Harbiy ish"], correct: 1 },
      { id: "tar-q9", topic: "Sanalar", text: "Buxoro amirligi qaysi yilda tugatilgan?", options: ["1917", "1920", "1924", "1930"], correct: 1 },
      { id: "tar-q10", topic: "Sanalar", text: "Toshkent O'zbekiston poytaxti bo'lgan yil qaysi?", options: ["1924", "1927", "1930", "1934"], correct: 2 },
      { id: "tar-q11", topic: "Shaxslar", text: "O'zbekistonning birinchi Prezidenti kim edi?", options: ["Shavkat Mirziyoyev", "Islom Karimov", "Amir Temur", "Alisher Navoiy"], correct: 1 },
      { id: "tar-q12", topic: "Davlatlar", text: "Samarqand qaysi davlatning poytaxti bo'lgan?", options: ["Temuriylar", "Xorazmshohlar", "Qo'qon xonligi", "Buxoro amirligi"], correct: 0 },
      { id: "tar-q13", topic: "Tarixiy jarayonlar", text: "Buyuk ipak yo'li qaysi davrlarda eng faol bo'lgan?", options: ["Faqat XX asrda", "Antik va o'rta asrlarda", "Faqat hozirgi davrda", "Tosh davrida"], correct: 1 },
      { id: "tar-q14", topic: "Sanalar", text: "O'zbekiston BMTga qachon a'zo bo'lgan?", options: ["1991-yil 1-sentabr", "1991-yil 31-avgust", "1992-yil 2-mart", "1993-yil 1-yanvar"], correct: 2 },
      { id: "tar-q15", topic: "Shaxslar", text: "«Temur tuzuklari» asari kim nomi bilan bog'liq?", options: ["Amir Temur", "Bobur", "Alisher Navoiy", "Ulug'bek"], correct: 0 }
    ],
    "test-geo-1": [
      { id: "geo-q6", topic: "Dunyo geografiyasi", text: "Yer yuzasining taxminan necha foizi suv bilan qoplangan?", options: ["29%", "50%", "71%", "90%"], correct: 2 },
      { id: "geo-q7", topic: "O'zbekiston geografiyasi", text: "O'zbekistonning maydoni qancha?", options: ["347 ming km²", "448,9 ming km²", "512 ming km²", "600 ming km²"], correct: 1 },
      { id: "geo-q8", topic: "O'zbekiston geografiyasi", text: "O'zbekistondagi eng baland nuqta qaysi?", options: ["Cho'qaydar", "Hazrat Sulton", "Beshtor", "Oqtosh"], correct: 1 },
      { id: "geo-q9", topic: "Dunyo geografiyasi", text: "Orol dengizi qaysi davlatlar hududida joylashgan?", options: ["Qozog'iston va O'zbekiston", "Turkmaniston va Eron", "Qirg'iziston va Xitoy", "Afg'oniston va Tojikiston"], correct: 0 },
      { id: "geo-q10", topic: "O'zbekiston geografiyasi", text: "Toshkent qaysi daryo bo'yida joylashgan?", options: ["Amudaryo", "Sirdaryo", "Chirchiq", "Zarafshon"], correct: 2 },
      { id: "geo-q11", topic: "Dunyo geografiyasi", text: "Yer yuzidagi eng uzun daryo qaysi?", options: ["Amazonka", "Nil", "Yanszi", "Missisipi"], correct: 1 },
      { id: "geo-q12", topic: "Dunyo geografiyasi", text: "Eng katta issiq cho'l qaysi?", options: ["Sahroi Kabir", "Gobi", "Qizilqum", "Qoraqum"], correct: 0 },
      { id: "geo-q13", topic: "Dunyo geografiyasi", text: "Yer yuzida nechta materik bor?", options: ["4", "5", "6", "7"], correct: 2 },
      { id: "geo-q14", topic: "Dunyo geografiyasi", text: "Jahon okeani nechta okeanga bo'linadi?", options: ["3", "4", "5", "6"], correct: 1 },
      { id: "geo-q15", topic: "O'zbekiston geografiyasi", text: "O'zbekistonning eng janubiy nuqtasi qaysi shahar atrofida?", options: ["Nukus", "Buxoro", "Termiz", "Xiva"], correct: 2 }
    ],
    "test-inf-1": [
      { id: "inf-q6", topic: "Qurilmalar", text: "1 kilobayt necha baytga teng?", options: ["8", "100", "1024", "2048"], correct: 2 },
      { id: "inf-q7", topic: "Dasturlar", text: "«.docx» kengaytmasi qanday faylni bildiradi?", options: ["Word hujjati", "Rasm", "Musiqa", "Video"], correct: 0 },
      { id: "inf-q8", topic: "Qurilmalar", text: "Klaviaturadagi Enter tugmasi qanday vazifani bajaradi?", options: ["O'chirish", "Yangi qatorga o'tish", "Nusxalash", "Saqlash"], correct: 1 },
      { id: "inf-q9", topic: "Dasturlar", text: "Qaysi biri operatsion tizim hisoblanadi?", options: ["Excel", "Word", "Windows", "Chrome"], correct: 2 },
      { id: "inf-q10", topic: "Web", text: "URL nima?", options: ["Veb-sahifa manzili", "Elektron pochta", "Fayl kengaytmasi", "Parol"], correct: 0 },
      { id: "inf-q11", topic: "Sanoq sistemalari", text: "Ikkilik sanoq sistemasidagi 111 soni o'nlikda nechaga teng?", options: ["5", "6", "7", "8"], correct: 2 },
      { id: "inf-q12", topic: "Qurilmalar", text: "Qaysi qurilma ma'lumotni uzoq muddat saqlaydi?", options: ["Operativ xotira", "Qattiq disk", "Protsessor", "Monitor"], correct: 1 },
      { id: "inf-q13", topic: "Dasturlar", text: "Elektron jadval dasturi qaysi?", options: ["Excel", "Word", "Paint", "Notepad"], correct: 0 },
      { id: "inf-q14", topic: "Algoritmlar", text: "Blok-sxemada romb shakli nimani bildiradi?", options: ["Boshlanish", "Amal", "Shart (qaror)", "Chiqish"], correct: 2 },
      { id: "inf-q15", topic: "Qurilmalar", text: "Axborotning eng kichik o'lchov birligi qaysi?", options: ["Bit", "Bayt", "Kilobayt", "Megabayt"], correct: 0 }
    ],
    "test-jt-1": [
      { id: "jt-q6", topic: "Sport turlari", text: "Voleybol o'yinida bir jamoada maydonda nechta o'yinchi bo'ladi?", options: ["5", "6", "7", "11"], correct: 1 },
      { id: "jt-q7", topic: "Sport turlari", text: "Gandbol o'yinida bir jamoada maydonda nechta o'yinchi bo'ladi?", options: ["5", "6", "7", "11"], correct: 2 },
      { id: "jt-q8", topic: "Qoidalar", text: "Futbol o'yini necha daqiqa davom etadi?", options: ["60", "90", "120", "45"], correct: 1 },
      { id: "jt-q9", topic: "Qoidalar", text: "Basketbolda savat qanday balandlikda o'rnatiladi?", options: ["2,50 m", "2,90 m", "3,05 m", "3,50 m"], correct: 2 },
      { id: "jt-q10", topic: "Musobaqalar", text: "Marafon yugurish masofasi qancha?", options: ["21,097 km", "42,195 km", "50 km", "100 km"], correct: 1 },
      { id: "jt-q11", topic: "Sport turlari", text: "Qaysi sport turi to'p bilan o'ynaladi?", options: ["Suzish", "Yugurish", "Voleybol", "Gimnastika"], correct: 2 },
      { id: "jt-q12", topic: "Musobaqalar", text: "Olimpiya bayrog'ida nechta halqa tasvirlangan?", options: ["3", "4", "5", "6"], correct: 2 },
      { id: "jt-q13", topic: "Qoidalar", text: "Ertalabki badantarbiya nima uchun foydali?", options: ["Organizmni uyg'otish uchun", "Uyquni boshlash uchun", "Ovqat hazm qilishni to'xtatish uchun", "Suv ichish uchun"], correct: 0 },
      { id: "jt-q14", topic: "Sport turlari", text: "Qaysi suzish usuli eng tez hisoblanadi?", options: ["Batterflyay", "Erkin usul", "Brass", "Chalqancha"], correct: 1 },
      { id: "jt-q15", topic: "Qoidalar", text: "Futbolda qizil kartochka nimani bildiradi?", options: ["O'yinchini maydondan chiqarish", "Ogohlantirish", "Gol urish", "O'yinchini almashtirish"], correct: 0 }
    ]
  };

  tests.forEach((t) => {
    const extra = extraQuestions[t.id];
    if (extra) t.questions = [...t.questions, ...extra];
  });

  /* --- Kutubxona --- */
  const t = todayISO();
  const books = [
    {
      id: "b1",
      inv: "INV-001",
      title: "O'tkan kunlar",
      author: "Abdulla Qodiriy",
      genre: "Roman",
      copies: 4,
      loans: [{ id: "l1", borrower: "Dilnoza Rasulova", due: addDays(t, 5) }],
    },
    {
      id: "b2",
      inv: "INV-002",
      title: "Mehrobdan chayon",
      author: "Abdulla Qodiriy",
      genre: "Roman",
      copies: 3,
      loans: [{ id: "l2", borrower: "Javohir Tursunov", due: addDays(t, -4) }],
    },
    { id: "b3", inv: "INV-003", title: "Kecha va kunduz", author: "Cho'lpon", genre: "Roman", copies: 2, loans: [] },
    {
      id: "b4",
      inv: "INV-004",
      title: "Sarob",
      author: "Abdulla Qahhor",
      genre: "Qissa",
      copies: 3,
      loans: [{ id: "l3", borrower: "Malika Yusupova", due: addDays(t, 9) }],
    },
    { id: "b5", inv: "INV-005", title: "Shum bola", author: "G'afur G'ulom", genre: "Qissa", copies: 5, loans: [] },
    { id: "b6", inv: "INV-006", title: "Yulduzli tunlar", author: "Pirimqul Qodirov", genre: "Roman", copies: 2, loans: [] },
    { id: "b7", inv: "INV-007", title: "Boburnoma", author: "Zahiriddin Muhammad Bobur", genre: "Tarixiy", copies: 1, loans: [] },
    { id: "b8", inv: "INV-008", title: "Algebra 9-sinf", author: "Sh. Alimov", genre: "Darslik", copies: 12, loans: [] },
    {
      id: "b9",
      inv: "INV-009",
      title: "Geometriya 8-sinf",
      author: "A. Xolmuhamedov",
      genre: "Darslik",
      copies: 10,
      loans: [{ id: "l4", borrower: "Sardor Nazarov", due: addDays(t, 2) }],
    },
    { id: "b10", inv: "INV-010", title: "Fizika 7-sinf", author: "P. Habibullayev", genre: "Darslik", copies: 8, loans: [] },
    { id: "b11", inv: "INV-011", title: "Alpomish", author: "Xalq dostoni", genre: "Doston", copies: 2, loans: [] },
    { id: "b12", inv: "INV-012", title: "Ingliz tili grammatikasi", author: "L. Hasanova", genre: "Qo'llanma", copies: 6, loans: [] },
  ];

  /* --- O'quvchilar daftori va navbat (kutubxona) --- */
  const borrowers = [
    { id: "br1", name: "Dilnoza Rasulova" },
    { id: "br2", name: "Javohir Tursunov" },
    { id: "br3", name: "Malika Yusupova" },
    { id: "br4", name: "Sardor Nazarov" },
  ];
  const borrowerIdOf = (name) => {
    const found = borrowers.find((b) => b.name.toLowerCase() === String(name).toLowerCase());
    return found ? found.id : "";
  };
  books.forEach((b) => {
    b.reservations = [];
    b.loans = b.loans.map((l) => ({ ...l, borrowerId: borrowerIdOf(l.borrower) }));
  });

  /* --- Navigatsiya: maktab rejasi (koordinatalar shartli) --- */
  const navNodes = [
    { id: "n-101", name: "101-xona", kind: "room", x: 140, y: 92 },
    { id: "n-102", name: "102-xona", kind: "room", x: 320, y: 92 },
    { id: "n-103", name: "103-xona", kind: "room", x: 500, y: 92 },
    { id: "n-104", name: "104-xona", kind: "room", x: 680, y: 92 },
    { id: "n-105", name: "105-xona", kind: "room", x: 860, y: 92 },
    { id: "n-201", name: "201-xona", kind: "room", x: 140, y: 530 },
    { id: "n-202", name: "202-xona", kind: "room", x: 320, y: 530 },
    { id: "n-oshxona", name: "Oshxona", kind: "room", x: 680, y: 530 },
    { id: "n-203", name: "203-xona", kind: "room", x: 860, y: 530 },
    { id: "n-komp", name: "Kompyuter xonasi", kind: "room", x: 60, y: 310 },
    { id: "n-sport", name: "Sport zali", kind: "room", x: 940, y: 310 },
    { id: "n-kutubxona", name: "Kutubxona", kind: "room", x: 500, y: 310 },
    { id: "n-kirish", name: "Kirish (asosiy eshik)", kind: "entrance", x: 500, y: 610 },

    { id: "c1", name: "", kind: "corridor", x: 140, y: 200 },
    { id: "c2", name: "", kind: "corridor", x: 320, y: 200 },
    { id: "c3", name: "", kind: "corridor", x: 500, y: 200 },
    { id: "c4", name: "", kind: "corridor", x: 680, y: 200 },
    { id: "c5", name: "", kind: "corridor", x: 860, y: 200 },
    { id: "d1", name: "", kind: "corridor", x: 140, y: 420 },
    { id: "d2", name: "", kind: "corridor", x: 320, y: 420 },
    { id: "d3", name: "", kind: "corridor", x: 500, y: 420 },
    { id: "d4", name: "", kind: "corridor", x: 680, y: 420 },
    { id: "d5", name: "", kind: "corridor", x: 860, y: 420 },
    { id: "m1", name: "", kind: "corridor", x: 140, y: 310 },
    { id: "m3", name: "", kind: "corridor", x: 860, y: 310 },
  ];

  const navEdges = [
    ["n-101", "c1"], ["n-102", "c2"], ["n-103", "c3"], ["n-104", "c4"], ["n-105", "c5"],
    ["n-201", "d1"], ["n-202", "d2"], ["n-oshxona", "d4"], ["n-203", "d5"],
    ["n-komp", "m1"], ["n-sport", "m3"], ["n-kutubxona", "d3"], ["n-kirish", "d3"],
    ["c1", "c2"], ["c2", "c3"], ["c3", "c4"], ["c4", "c5"],
    ["d1", "d2"], ["d2", "d3"], ["d3", "d4"], ["d4", "d5"],
    ["c1", "m1"], ["m1", "d1"], ["c3", "d3"], ["c5", "m3"], ["m3", "d5"],
  ];

  /* --- Namunaviy jurnal: oxirgi 3 o'quv kuni uchun baholar --- */
  function demoJournal() {
    const rand = mulberry32(20261126);
    const days = [];
    let offset = 0;
    while (days.length < 3 && offset < 12) {
      const iso = addDays(todayISO(), -offset);
      const wd = new Date(iso + "T00:00:00").getDay();
      if (wd >= 1 && wd <= 5) days.push(iso);
      offset += 1;
    }

    const entries = [];
    classes.forEach((cls, ci) => {
      const classStudents = students.filter((s) => s.classId === cls.id);
      days.forEach((date, di) => {
        const picks = [
          subjects[(ci + di * 3) % subjects.length],
          subjects[(ci + di * 3 + 4) % subjects.length],
        ];
        picks.forEach((sub, si) => {
          const pool = teachers.filter((t) => t.subjectId === sub.id);
          const teacher = pool[(ci + si) % Math.max(1, pool.length)];
          const marks = {};
          classStudents.forEach((st) => {
            const r = rand();
            const attendance = r < 0.04 ? "absent" : r < 0.09 ? "late" : "present";
            let grade = "";
            if (attendance !== "absent") {
              const g = rand();
              grade = g < 0.3 ? "5" : g < 0.7 ? "4" : g < 0.94 ? "3" : "2";
            }
            marks[st.id] = { attendance, grade };
          });

          entries.push({
            id: "jr-demo-" + cls.id + "-" + di + "-" + si,
            date,
            classId: cls.id,
            hour: si,
            subjectId: sub.id,
            teacherId: teacher ? teacher.id : "",
            homework: si === 0 ? "Darslikning " + (10 + ((ci + di) % 20)) + "-beti, mashqlar" : "",
            marks,
            savedAt: date + "T12:00:00.000Z",
          });
        });
      });
    });
    return entries;
  }

  return {
    school: {
      classes,
      subjects,
      teachers,
      rooms,
      students,
      schedule: [],
      stats: null,
    },
    journal: demoJournal(),
    meta: { journalSeeded: true, teacherCode: "maktab2026" },
    tests,
    attempts: [
      {
        id: "at1",
        testId,
        student: "Dilnoza R.",
        when: addDays(t, -2),
        correct: 4,
        total: 6,
        perTopic: {
          Algebra: { c: 1, t: 2 },
          Geometriya: { c: 2, t: 2 },
          Foizlar: { c: 1, t: 2 },
        },
      },
      {
        id: "at2",
        testId,
        student: "Javohir T.",
        when: addDays(t, -1),
        correct: 3,
        total: 6,
        perTopic: {
          Algebra: { c: 1, t: 2 },
          Geometriya: { c: 1, t: 2 },
          Foizlar: { c: 1, t: 2 },
        },
      },
    ],
    library: { books, borrowers },
    nav: { nodes: navNodes, edges: navEdges },
  };
}

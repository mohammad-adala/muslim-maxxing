# Ensan · إنسان

Bilingual English / Arabic knowledge library. No account is required.

## Stack

- Interface: React 19, TypeScript
- Styling: Tailwind CSS 4
- Animation: GSAP
- Icons: Lucide
- Build: Vite 6
- API: PHP 8, no framework
- Database: MySQL

## Features

- Prayer times with city search, calculation method, and Asr school
- Quran reader with Uthmani Arabic, Saheeh International English, search, and tafsir
- Hadith collections: Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah, Muwatta Malik, Nawawi 40, Hadith Qudsi, Shah Waliullah 40, Riyad as-Salihin, Shamail, Bulugh al-Maram, Al-Adab Al-Mufrad, Mishkat, Darimi, Musnad Ahmad
- The 99 Names of Allah, a names quiz, and local bookmarks
- Hisnul Muslim adhkar with repeat counters
- Prayer times, monthly calendar, and Qibla direction
- Daily ayah, hadith, and name, plus local knowledge progress
- Mosque-hall design with a prayer-hall photo, Quran and library shelves, a prayer clock, and Quran/Sunnah radio
- Prayer hall photo: Dennis G. Jarvis, Great Mosque of Kairouan, CC BY-SA 2.0, via Wikimedia Commons

## Run locally

1. Start MySQL (WAMP is fine) and import `database/schema.sql`.
2. Start the PHP API:

```bash
php -S 127.0.0.1:8080 -t backend/public backend/public/router.php
```

3. Start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open http://127.0.0.1:5173
# muslim-maxxing

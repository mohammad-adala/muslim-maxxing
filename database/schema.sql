CREATE DATABASE IF NOT EXISTS muslim_library
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE muslim_library;

CREATE TABLE IF NOT EXISTS cache_entries (
  cache_key VARCHAR(191) NOT NULL PRIMARY KEY,
  payload LONGTEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cities (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name_en VARCHAR(120) NOT NULL,
  name_ar VARCHAR(120) NOT NULL,
  country_en VARCHAR(120) NOT NULL,
  country_ar VARCHAR(120) NOT NULL,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  timezone VARCHAR(64) NOT NULL,
  method_id TINYINT UNSIGNED NOT NULL DEFAULT 3,
  UNIQUE KEY uniq_city_country (name_en, country_en)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO cities (name_en, name_ar, country_en, country_ar, latitude, longitude, timezone, method_id) VALUES
('Makkah', 'مكة المكرمة', 'Saudi Arabia', 'السعودية', 21.3891000, 39.8579000, 'Asia/Riyadh', 4),
('Madinah', 'المدينة المنورة', 'Saudi Arabia', 'السعودية', 24.5247000, 39.5692000, 'Asia/Riyadh', 4),
('Riyadh', 'الرياض', 'Saudi Arabia', 'السعودية', 24.7136000, 46.6753000, 'Asia/Riyadh', 4),
('Jeddah', 'جدة', 'Saudi Arabia', 'السعودية', 21.4858000, 39.1925000, 'Asia/Riyadh', 4),
('Cairo', 'القاهرة', 'Egypt', 'مصر', 30.0444000, 31.2357000, 'Africa/Cairo', 5),
('Alexandria', 'الإسكندرية', 'Egypt', 'مصر', 31.2001000, 29.9187000, 'Africa/Cairo', 5),
('Dubai', 'دبي', 'United Arab Emirates', 'الإمارات', 25.2048000, 55.2708000, 'Asia/Dubai', 16),
('Abu Dhabi', 'أبوظبي', 'United Arab Emirates', 'الإمارات', 24.4539000, 54.3773000, 'Asia/Dubai', 8),
('Doha', 'الدوحة', 'Qatar', 'قطر', 25.2854000, 51.5310000, 'Asia/Qatar', 10),
('Kuwait City', 'مدينة الكويت', 'Kuwait', 'الكويت', 29.3759000, 47.9774000, 'Asia/Kuwait', 9),
('Manama', 'المنامة', 'Bahrain', 'البحرين', 26.2285000, 50.5860000, 'Asia/Bahrain', 8),
('Muscat', 'مسقط', 'Oman', 'عُمان', 23.5880000, 58.3829000, 'Asia/Muscat', 8),
('Amman', 'عمّان', 'Jordan', 'الأردن', 31.9454000, 35.9284000, 'Asia/Amman', 23),
('Jerusalem', 'القدس', 'Palestine', 'فلسطين', 31.7683000, 35.2137000, 'Asia/Jerusalem', 3),
('Beirut', 'بيروت', 'Lebanon', 'لبنان', 33.8938000, 35.5018000, 'Asia/Beirut', 3),
('Damascus', 'دمشق', 'Syria', 'سوريا', 33.5138000, 36.2765000, 'Asia/Damascus', 3),
('Baghdad', 'بغداد', 'Iraq', 'العراق', 33.3152000, 44.3661000, 'Asia/Baghdad', 3),
('Istanbul', 'إسطنبول', 'Turkey', 'تركيا', 41.0082000, 28.9784000, 'Europe/Istanbul', 13),
('Ankara', 'أنقرة', 'Turkey', 'تركيا', 39.9334000, 32.8597000, 'Europe/Istanbul', 13),
('Karachi', 'كراتشي', 'Pakistan', 'باكستان', 24.8607000, 67.0011000, 'Asia/Karachi', 1),
('Lahore', 'لاهور', 'Pakistan', 'باكستان', 31.5204000, 74.3587000, 'Asia/Karachi', 1),
('Islamabad', 'إسلام آباد', 'Pakistan', 'باكستان', 33.6844000, 73.0479000, 'Asia/Karachi', 1),
('Dhaka', 'دكا', 'Bangladesh', 'بنغلاديش', 23.8103000, 90.4125000, 'Asia/Dhaka', 1),
('Jakarta', 'جاكرتا', 'Indonesia', 'إندونيسيا', -6.2088000, 106.8456000, 'Asia/Jakarta', 20),
('Kuala Lumpur', 'كوالالمبور', 'Malaysia', 'ماليزيا', 3.1390000, 101.6869000, 'Asia/Kuala_Lumpur', 17),
('Singapore', 'سنغافورة', 'Singapore', 'سنغافورة', 1.3521000, 103.8198000, 'Asia/Singapore', 11),
('Casablanca', 'الدار البيضاء', 'Morocco', 'المغرب', 33.5731000, -7.5898000, 'Africa/Casablanca', 21),
('Rabat', 'الرباط', 'Morocco', 'المغرب', 34.0209000, -6.8416000, 'Africa/Casablanca', 21),
('Algiers', 'الجزائر', 'Algeria', 'الجزائر', 36.7538000, 3.0588000, 'Africa/Algiers', 19),
('Tunis', 'تونس', 'Tunisia', 'تونس', 36.8065000, 10.1815000, 'Africa/Tunis', 18),
('Tripoli', 'طرابلس', 'Libya', 'ليبيا', 32.8872000, 13.1913000, 'Africa/Tripoli', 3),
('Khartoum', 'الخرطوم', 'Sudan', 'السودان', 15.5007000, 32.5599000, 'Africa/Khartoum', 5),
('London', 'لندن', 'United Kingdom', 'المملكة المتحدة', 51.5074000, -0.1278000, 'Europe/London', 3),
('Paris', 'باريس', 'France', 'فرنسا', 48.8566000, 2.3522000, 'Europe/Paris', 12),
('Berlin', 'برلين', 'Germany', 'ألمانيا', 52.5200000, 13.4050000, 'Europe/Berlin', 3),
('New York', 'نيويورك', 'United States', 'الولايات المتحدة', 40.7128000, -74.0060000, 'America/New_York', 2),
('Los Angeles', 'لوس أنجلوس', 'United States', 'الولايات المتحدة', 34.0522000, -118.2437000, 'America/Los_Angeles', 2),
('Chicago', 'شيكاغو', 'United States', 'الولايات المتحدة', 41.8781000, -87.6298000, 'America/Chicago', 2),
('Toronto', 'تورونتو', 'Canada', 'كندا', 43.6532000, -79.3832000, 'America/Toronto', 2),
('Sydney', 'سيدني', 'Australia', 'أستراليا', -33.8688000, 151.2093000, 'Australia/Sydney', 3),
('Lagos', 'لاغوس', 'Nigeria', 'نيجيريا', 6.5244000, 3.3792000, 'Africa/Lagos', 3),
('Nairobi', 'نيروبي', 'Kenya', 'كينيا', -1.2921000, 36.8219000, 'Africa/Nairobi', 3),
('Cape Town', 'كيب تاون', 'South Africa', 'جنوب أفريقيا', -33.9249000, 18.4241000, 'Africa/Johannesburg', 3)
ON DUPLICATE KEY UPDATE
  name_ar = VALUES(name_ar),
  country_ar = VALUES(country_ar),
  latitude = VALUES(latitude),
  longitude = VALUES(longitude),
  timezone = VALUES(timezone),
  method_id = VALUES(method_id);

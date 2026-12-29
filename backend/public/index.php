<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

ini_set('memory_limit', '512M');

$config = require dirname(__DIR__) . '/config.php';
require dirname(__DIR__) . '/src/Database.php';
require dirname(__DIR__) . '/src/Http.php';
require dirname(__DIR__) . '/src/Cache.php';

function json_out(mixed $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $status = 400): never
{
    json_out(['ok' => false, 'error' => $message], $status);
}

function query_string(string $key, ?string $default = null): ?string
{
    if (!isset($_GET[$key])) {
        return $default;
    }
    $value = trim((string) $_GET[$key]);
    return $value === '' ? $default : $value;
}

function hadith_cdn(string $edition, string $suffix = ''): array
{
    $base = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/' . $edition . $suffix;
    $fallback = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/' . $edition . str_replace('.min.json', '.json', $suffix);
    $urls = [$base];
    if ($fallback !== $base) {
        $urls[] = $fallback;
    }
    if (!str_ends_with($suffix, '.min.json') && $suffix !== '') {
        $urls[] = str_replace('.json', '.min.json', $base);
    }
    return $urls;
}

try {
    $pdo = Database::pdo($config);
    $cache = new Cache($pdo, $config['cache_dir']);
} catch (Throwable $e) {
    fail('Database connection failed: ' . $e->getMessage(), 500);
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('#^/api#', '', $path) ?: '/';
$path = rtrim($path, '/') ?: '/';
$ua = $config['user_agent'];

try {
    if ($path === '/' || $path === '/health') {
        json_out(['ok' => true, 'service' => 'ilm-api']);
    }

    if ($path === '/cities') {
        $q = query_string('q', '');
        if ($q === null || $q === '') {
            $rows = $pdo->query('SELECT * FROM cities ORDER BY name_en ASC')->fetchAll();
            json_out(['ok' => true, 'data' => $rows]);
        }

        $stmt = $pdo->prepare(
            'SELECT * FROM cities
             WHERE name_en LIKE ? OR name_ar LIKE ? OR country_en LIKE ? OR country_ar LIKE ?
             ORDER BY name_en ASC LIMIT 20'
        );
        $like = '%' . $q . '%';
        $stmt->execute([$like, $like, $like, $like]);
        $local = $stmt->fetchAll();

        $remote = [];
        $cacheKey = 'geo:' . mb_strtolower($q);
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            $remote = $cached;
        } else {
            $url = 'https://nominatim.openstreetmap.org/search?' . http_build_query([
                'q' => $q,
                'format' => 'json',
                'addressdetails' => 1,
                'limit' => 8,
            ]);
            try {
                $places = Http::getJson($url, $ua, 12);
                foreach ($places as $place) {
                    $address = $place['address'] ?? [];
                    $name = $place['name'] ?? ($address['city'] ?? $address['town'] ?? $address['village'] ?? $q);
                    $country = $address['country'] ?? '';
                    $remote[] = [
                        'id' => null,
                        'name_en' => $name,
                        'name_ar' => $name,
                        'country_en' => $country,
                        'country_ar' => $country,
                        'latitude' => (float) $place['lat'],
                        'longitude' => (float) $place['lon'],
                        'timezone' => null,
                        'method_id' => 3,
                        'display_name' => $place['display_name'] ?? ($name . ', ' . $country),
                    ];
                }
                $cache->set($cacheKey, $remote, 86400);
            } catch (Throwable) {
                $remote = [];
            }
        }

        json_out(['ok' => true, 'data' => array_values(array_merge($local, $remote))]);
    }

    if ($path === '/prayer/methods') {
        $cached = $cache->get('prayer:methods');
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }
        $payload = Http::getJson('https://api.aladhan.com/v1/methods', $ua);
        $methods = $payload['data'] ?? [];
        $cache->set('prayer:methods', $methods, 604800);
        json_out(['ok' => true, 'data' => $methods]);
    }

    if ($path === '/prayer') {
        $lat = query_string('lat');
        $lng = query_string('lng');
        $method = query_string('method', '3');
        $school = query_string('school', '0');
        $date = query_string('date', date('d-m-Y'));
        if ($lat === null || $lng === null) {
            fail('Latitude and longitude are required.');
        }

        $cacheKey = sprintf('prayer:%s:%s:%s:%s:%s', $date, $lat, $lng, $method, $school);
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }

        $url = 'https://api.aladhan.com/v1/timings/' . rawurlencode($date) . '?' . http_build_query([
            'latitude' => $lat,
            'longitude' => $lng,
            'method' => $method,
            'school' => $school,
        ]);
        $payload = Http::getJson($url, $ua);
        $data = $payload['data'] ?? null;
        if (!is_array($data)) {
            fail('Prayer times were unavailable.', 502);
        }
        $cache->set($cacheKey, $data, 21600);
        json_out(['ok' => true, 'data' => $data]);
    }

    if ($path === '/prayer/calendar') {
        $lat = query_string('lat');
        $lng = query_string('lng');
        $method = query_string('method', '3');
        $school = query_string('school', '0');
        $year = query_string('year', date('Y'));
        $month = query_string('month', date('n'));
        if ($lat === null || $lng === null) {
            fail('Latitude and longitude are required.');
        }

        $cacheKey = sprintf('calendar:%s:%s:%s:%s:%s:%s', $year, $month, $lat, $lng, $method, $school);
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }

        $url = sprintf(
            'https://api.aladhan.com/v1/calendar/%s/%s?%s',
            rawurlencode((string) $year),
            rawurlencode((string) $month),
            http_build_query([
                'latitude' => $lat,
                'longitude' => $lng,
                'method' => $method,
                'school' => $school,
            ])
        );
        $payload = Http::getJson($url, $ua);
        $data = $payload['data'] ?? null;
        if (!is_array($data)) {
            fail('Prayer calendar was unavailable.', 502);
        }
        $cache->set($cacheKey, $data, 21600);
        json_out(['ok' => true, 'data' => $data]);
    }

    if ($path === '/quran/search') {
        $q = query_string('q');
        if ($q === null || mb_strlen($q) < 2) {
            fail('Search query must be at least 2 characters.');
        }
        $edition = preg_match('/\p{Arabic}/u', $q) ? 'quran-uthmani' : 'en.sahih';
        $cacheKey = 'quran:search:' . $edition . ':' . mb_strtolower($q);
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }
        $payload = Http::getJson(
            'https://api.alquran.cloud/v1/search/' . rawurlencode($q) . '/all/' . $edition,
            $ua
        );
        $matches = [];
        foreach (($payload['data']['matches'] ?? []) as $match) {
            $matches[] = [
                'surah' => $match['surah']['number'] ?? null,
                'ayah' => $match['numberInSurah'] ?? null,
                'name_en' => $match['surah']['englishName'] ?? '',
                'name_ar' => $match['surah']['name'] ?? '',
                'text' => $match['text'] ?? '',
            ];
            if (count($matches) >= 40) {
                break;
            }
        }
        $cache->set($cacheKey, $matches, 86400);
        json_out(['ok' => true, 'data' => $matches]);
    }

    if (preg_match('#^/quran/tafsir/(\d+)/(\d+)$#', $path, $m)) {
        $surah = (int) $m[1];
        $ayah = (int) $m[2];
        $cacheKey = "quran:tafsir:{$surah}:{$ayah}";
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }
        $payload = Http::getJson(
            "https://api.alquran.cloud/v1/ayah/{$surah}:{$ayah}/editions/ar.jalalayn,ar.muyassar",
            $ua
        );
        $editions = $payload['data'] ?? [];
        $data = [
            'surah' => $surah,
            'ayah' => $ayah,
            'jalalayn' => $editions[0]['text'] ?? '',
            'muyassar' => $editions[1]['text'] ?? '',
        ];
        $cache->set($cacheKey, $data, 2592000);
        json_out(['ok' => true, 'data' => $data]);
    }

    if ($path === '/quran/surahs') {
        $cached = $cache->get('quran:surahs');
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }
        $payload = Http::getJson('https://api.alquran.cloud/v1/surah', $ua);
        $data = $payload['data'] ?? [];
        $cache->set('quran:surahs', $data, 2592000);
        json_out(['ok' => true, 'data' => $data]);
    }

    if (preg_match('#^/quran/surah/(\d+)$#', $path, $m)) {
        $number = (int) $m[1];
        if ($number < 1 || $number > 114) {
            fail('Surah number must be between 1 and 114.');
        }
        $cacheKey = 'quran:surah:' . $number;
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }
        $payload = Http::getJson(
            'https://api.alquran.cloud/v1/surah/' . $number . '/editions/quran-uthmani,en.sahih',
            $ua
        );
        $editions = $payload['data'] ?? [];
        if (!is_array($editions) || count($editions) < 2) {
            fail('Surah text was unavailable.', 502);
        }
        $arabic = $editions[0];
        $english = $editions[1];
        $ayahs = [];
        foreach ($arabic['ayahs'] as $i => $ayah) {
            $ayahs[] = [
                'number' => $ayah['numberInSurah'],
                'arabic' => $ayah['text'],
                'english' => $english['ayahs'][$i]['text'] ?? '',
                'juz' => $ayah['juz'],
                'page' => $ayah['page'],
            ];
        }
        $data = [
            'number' => $arabic['number'],
            'name' => $arabic['name'],
            'englishName' => $arabic['englishName'],
            'englishNameTranslation' => $arabic['englishNameTranslation'],
            'revelationType' => $arabic['revelationType'],
            'numberOfAyahs' => $arabic['numberOfAyahs'],
            'ayahs' => $ayahs,
        ];
        $cache->set($cacheKey, $data, 2592000);
        json_out(['ok' => true, 'data' => $data]);
    }

    if ($path === '/hadith/collections') {
        $collections = json_decode((string) file_get_contents($config['data_dir'] . '/collections.json'), true);
        json_out(['ok' => true, 'data' => $collections]);
    }

    if ($path === '/hadith/search') {
        $q = query_string('q');
        $collection = query_string('collection', 'bukhari');
        if ($q === null || mb_strlen($q) < 2) {
            fail('Search query must be at least 2 characters.');
        }
        $info = collection_info($config, $collection);
        $needle = mb_strtolower($q);
        $results = [];
        if (($info['source'] ?? 'fawaz') === 'sunnah') {
            $book = load_sunnah_book($cache, $ua, $info);
            foreach ($book['hadiths'] ?? [] as $item) {
                $normalized = normalize_sunnah_hadith($item);
                if (str_contains(mb_strtolower($normalized['english']), $needle) || str_contains($normalized['arabic'], $q)) {
                    $results[] = ['collection' => $collection] + $normalized;
                }
                if (count($results) >= 40) {
                    break;
                }
            }
        } else {
            $edition = load_full_edition($cache, $ua, 'eng-' . $collection);
            $arabic = load_full_edition($cache, $ua, 'ara-' . $collection);
            $arMap = [];
            foreach ($arabic['hadiths'] ?? [] as $item) {
                $arMap[(int) $item['hadithnumber']] = $item['text'] ?? '';
            }
            // These replace entries that are blank in the main source.
            $extra = extra_section($config, $collection)['hadiths'] ?? [];
            foreach ($extra as $item) {
                if (str_contains(mb_strtolower($item['english']), $needle) || str_contains($item['arabic'], $q)) {
                    $results[] = ['collection' => $collection] + $item;
                }
                if (count($results) >= 40) {
                    break;
                }
            }
            $replaced = array_column($extra, 'number');
            foreach ($edition['hadiths'] ?? [] as $item) {
                if (count($results) >= 40) {
                    break;
                }
                if (in_array((int) $item['hadithnumber'], $replaced, true)) {
                    continue;
                }
                $en = (string) ($item['text'] ?? '');
                $ar = (string) ($arMap[(int) $item['hadithnumber']] ?? '');
                if (str_contains(mb_strtolower($en), $needle) || str_contains($ar, $q)) {
                    $results[] = [
                        'collection' => $collection,
                        'number' => (int) $item['hadithnumber'],
                        'english' => $en,
                        'arabic' => $ar,
                    ];
                }
                if (count($results) >= 40) {
                    break;
                }
            }
        }
        json_out(['ok' => true, 'data' => $results]);
    }

    if (preg_match('#^/hadith/([a-z]+)$#', $path, $m)) {
        $id = $m[1];
        $meta = load_collection_meta($cache, $config, $ua, $id);
        json_out(['ok' => true, 'data' => with_extra_section($config, $id, with_arabic_titles($config, $id, $meta))]);
    }

    if (preg_match('#^/hadith/([a-z]+)/sections/(\d+b?)$#', $path, $m)) {
        $id = $m[1];
        $extra = extra_section($config, $id);
        if ($extra !== null && (string) $extra['number'] === $m[2]) {
            json_out(['ok' => true, 'data' => ['collection' => $id, 'section' => $extra['number']] + $extra]);
        }
        $section = (int) $m[2];
        $cacheKey = "hadith:{$id}:section:{$section}";
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => with_arabic_title($config, $id, $cached, $section)]);
        }

        $info = collection_info($config, $id);
        if (($info['source'] ?? 'fawaz') === 'sunnah') {
            $merged = load_sunnah_section($cache, $ua, $info, $id, $section);
        } else {
            $en = Http::getJsonWithFallback(hadith_cdn('eng-' . $id, '/sections/' . $section . '.min.json'), $ua);
            $ar = Http::getJsonWithFallback(hadith_cdn('ara-' . $id, '/sections/' . $section . '.min.json'), $ua);
            $merged = merge_hadiths($en, $ar, $id, $section);
        }
        $cache->set($cacheKey, $merged, 2592000);
        json_out(['ok' => true, 'data' => with_arabic_title($config, $id, $merged, $section)]);
    }

    if (preg_match('#^/hadith/([a-z]+)/(\d+b?)$#', $path, $m)) {
        $id = $m[1];
        $extra = extra_section($config, $id)['hadiths'] ?? [];
        foreach ($extra as $index => $item) {
            if ((string) $item['number'] === $m[2]) {
                json_out(['ok' => true, 'data' => ['collection' => $id] + $item + [
                    // Nothing comes before the first hadith of an introduction.
                    'previous' => $extra[$index - 1]['number'] ?? (extra_section($config, $id)['number'] === 0 ? null : (int) $item['number'] - 1),
                    'next' => $extra[$index + 1]['number'] ?? (int) $item['number'] + 1,
                ]]);
            }
        }
        $number = (int) $m[2];
        $cacheKey = "hadith:{$id}:n:{$number}";
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }
        $info = collection_info($config, $id);
        if (($info['source'] ?? 'fawaz') === 'sunnah') {
            $book = load_sunnah_book($cache, $ua, $info);
            $found = null;
            foreach ($book['hadiths'] ?? [] as $item) {
                $normalized = normalize_sunnah_hadith($item);
                if ($normalized['number'] === $number) {
                    $found = $normalized;
                    break;
                }
            }
            if ($found === null) {
                fail('Hadith not found.', 404);
            }
            $data = ['collection' => $id] + $found;
        } else {
            $en = Http::getJsonWithFallback(hadith_cdn('eng-' . $id, '/' . $number . '.min.json'), $ua);
            $ar = Http::getJsonWithFallback(hadith_cdn('ara-' . $id, '/' . $number . '.min.json'), $ua);
            $enHadith = $en['hadiths'][0] ?? null;
            $arHadith = $ar['hadiths'][0] ?? null;
            if (!$enHadith && !$arHadith) {
                fail('Hadith not found.', 404);
            }
            $data = [
                'collection' => $id,
                'number' => $number,
                'arabic' => $arHadith['text'] ?? '',
                'english' => $enHadith['text'] ?? '',
                'grades' => $enHadith['grades'] ?? ($arHadith['grades'] ?? []),
                'reference' => $enHadith['reference'] ?? ($arHadith['reference'] ?? null),
                'section' => $en['metadata']['section'] ?? ($ar['metadata']['section'] ?? null),
            ];
        }
        $cache->set($cacheKey, $data, 2592000);
        json_out(['ok' => true, 'data' => $data]);
    }

    if ($path === '/adhkar') {
        json_out(['ok' => true, 'data' => load_adhkar($config)]);
    }

    if (preg_match('#^/adhkar/(\d+)$#', $path, $m)) {
        $id = (int) $m[1];
        foreach (load_adhkar($config) as $category) {
            if ((int) $category['id'] === $id) {
                json_out(['ok' => true, 'data' => $category]);
            }
        }
        fail('Adhkar category not found.', 404);
    }

    if ($path === '/names') {
        json_out(['ok' => true, 'data' => load_names($cache, $ua)]);
    }

    if ($path === '/qibla') {
        $lat = query_string('lat');
        $lng = query_string('lng');
        if ($lat === null || $lng === null) {
            fail('Latitude and longitude are required.');
        }
        $cacheKey = "qibla:{$lat}:{$lng}";
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            json_out(['ok' => true, 'data' => $cached]);
        }
        $payload = Http::getJson('https://api.aladhan.com/v1/qibla/' . rawurlencode($lat) . '/' . rawurlencode($lng), $ua);
        $data = $payload['data'] ?? null;
        if (!is_array($data)) {
            fail('Qibla direction was unavailable.', 502);
        }
        $cache->set($cacheKey, $data, 2592000);
        json_out(['ok' => true, 'data' => $data]);
    }

    if ($path === '/quiz') {
        $names = load_names($cache, $ua);
        shuffle($names);
        $questions = [];
        foreach (array_slice($names, 0, 5) as $name) {
            $options = [$name['meaning']];
            $pool = $names;
            shuffle($pool);
            foreach ($pool as $other) {
                if ($other['number'] !== $name['number'] && !in_array($other['meaning'], $options, true)) {
                    $options[] = $other['meaning'];
                }
                if (count($options) === 4) {
                    break;
                }
            }
            shuffle($options);
            $questions[] = [
                'number' => $name['number'],
                'arabic' => $name['arabic'],
                'transliteration' => $name['transliteration'],
                'answer' => $name['meaning'],
                'options' => $options,
            ];
        }
        json_out(['ok' => true, 'data' => $questions]);
    }

    if ($path === '/daily') {
        $day = (int) date('z') + 1;
        $ayahNumber = (($day * 17) % 6236) + 1;
        $cacheKey = 'daily:' . date('Y-m-d');
        $cached = $cache->get($cacheKey);
        if ($cached !== null) {
            if (!isset($cached['name'])) {
                $names = load_names($cache, $ua);
                $cached['name'] = $names[$day % count($names)];
            }
            json_out(['ok' => true, 'data' => $cached]);
        }

        $ayahPayload = Http::getJson(
            'https://api.alquran.cloud/v1/ayah/' . $ayahNumber . '/editions/quran-uthmani,en.sahih',
            $ua
        );
        $ayahEditions = $ayahPayload['data'] ?? [];
        $hadithNumber = (($day * 13) % 7000) + 1;
        $en = Http::getJsonWithFallback(hadith_cdn('eng-bukhari', '/' . $hadithNumber . '.min.json'), $ua);
        $ar = Http::getJsonWithFallback(hadith_cdn('ara-bukhari', '/' . $hadithNumber . '.min.json'), $ua);
        $names = load_names($cache, $ua);

        $data = [
            'date' => date('Y-m-d'),
            'ayah' => [
                'reference' => ($ayahEditions[0]['surah']['englishName'] ?? '') . ' ' . ($ayahEditions[0]['numberInSurah'] ?? ''),
                'surah' => $ayahEditions[0]['surah']['number'] ?? null,
                'ayah' => $ayahEditions[0]['numberInSurah'] ?? null,
                'arabic' => $ayahEditions[0]['text'] ?? '',
                'english' => $ayahEditions[1]['text'] ?? '',
                'name_ar' => $ayahEditions[0]['surah']['name'] ?? '',
            ],
            'hadith' => [
                'collection' => 'bukhari',
                'number' => $hadithNumber,
                'arabic' => $ar['hadiths'][0]['text'] ?? '',
                'english' => $en['hadiths'][0]['text'] ?? '',
            ],
            'name' => $names[$day % count($names)],
        ];
        $cache->set($cacheKey, $data, 86400);
        json_out(['ok' => true, 'data' => $data]);
    }

    fail('Route not found.', 404);
} catch (Throwable $e) {
    fail($e->getMessage(), 502);
}

function load_collection_meta(Cache $cache, array $config, string $ua, string $id): array
{
    $collections = json_decode((string) file_get_contents($config['data_dir'] . '/collections.json'), true);
    $info = null;
    foreach ($collections as $collection) {
        if ($collection['id'] === $id) {
            $info = $collection;
            break;
        }
    }
    if ($info === null) {
        fail('Unknown hadith collection.', 404);
    }

    $cacheKey = 'hadith:meta:' . $id;
    $cached = $cache->get($cacheKey);
    if ($cached !== null) {
        return $cached;
    }

    if (($info['source'] ?? 'fawaz') === 'sunnah') {
        $book = load_sunnah_book($cache, $ua, $info);
        $sections = [];
        foreach ($book['chapters'] ?? [] as $chapter) {
            $titleEn = trim((string) ($chapter['english'] ?? ''));
            $titleAr = trim((string) ($chapter['arabic'] ?? ''));
            $sections[] = [
                'number' => (int) $chapter['id'],
                'title' => $titleEn !== '' ? $titleEn : ($titleAr !== '' ? $titleAr : ('Chapter ' . $chapter['id'])),
                'title_ar' => $titleAr,
                'first' => null,
                'last' => null,
            ];
        }
        $data = $info + [
            'last_hadithnumber' => $book['metadata']['length'] ?? count($book['hadiths'] ?? []),
            'sections' => $sections,
        ];
        $cache->set($cacheKey, $data, 2592000);
        return $data;
    }

    $full = load_full_edition($cache, $ua, 'eng-' . $id);
    $fullMeta = $full['metadata'] ?? [];

    $sections = [];
    foreach (($fullMeta['sections'] ?? []) as $num => $title) {
        if ((string) $num === '0' || trim((string) $title) === '') {
            continue;
        }
        $detail = $fullMeta['section_details'][$num] ?? ($fullMeta['section_detail'][$num] ?? []);
        $sections[] = [
            'number' => (int) $num,
            'title' => $title,
            'first' => $detail['hadithnumber_first'] ?? null,
            'last' => $detail['hadithnumber_last'] ?? null,
        ];
    }

    $data = $info + [
        'last_hadithnumber' => $fullMeta['last_hadithnumber'] ?? ($fullMeta['section_detail']['1']['hadithnumber_last'] ?? null),
        'sections' => $sections,
    ];
    $cache->set($cacheKey, $data, 2592000);
    return $data;
}

/** Published Arabic section names, matched by number and English title. Missing ones stay in English. */
function with_arabic_title(array $config, string $id, array $item, int $number): array
{
    static $titles = null;
    $titles ??= json_decode((string) file_get_contents($config['data_dir'] . '/section-titles-ar.json'), true) ?: [];

    $item['title'] = $titles['_english'][$id][$number] ?? $item['title'];
    $arabic = $titles[$id][$number] ?? ($item['title_ar'] ?? '');
    // The source pads some names with stretched letters, stray dashes and direction marks.
    $arabic = (string) preg_replace('/[\x{0640}\x{200E}\x{200F}]/u', '', $arabic);
    $item['title_ar'] = trim($arabic, " -\n\r\t");
    return $item;
}

function with_arabic_titles(array $config, string $id, array $meta): array
{
    foreach ($meta['sections'] ?? [] as $index => $section) {
        $meta['sections'][$index] = with_arabic_title($config, $id, $section, (int) $section['number']);
    }
    return $meta;
}

/**
 * A section that the main source leaves blank or untitled, stored locally.
 * Texts and numbers were checked against sunnah.com.
 */
function extra_section(array $config, string $id): ?array
{
    static $sections = null;
    $sections ??= json_decode((string) file_get_contents($config['data_dir'] . '/extra-sections.json'), true) ?: [];
    return $sections[$id] ?? null;
}

function with_extra_section(array $config, string $id, array $meta): array
{
    $extra = extra_section($config, $id);
    if ($extra === null) {
        return $meta;
    }
    $section = [
        'number' => $extra['number'],
        'title' => $extra['title'],
        'title_ar' => $extra['title_ar'],
        'first' => $extra['hadiths'][0]['number'],
        'last' => $extra['hadiths'][count($extra['hadiths']) - 1]['number'],
    ];
    // "35b" goes straight after section 35, and 0 goes first.
    $position = 0;
    foreach ($meta['sections'] as $index => $item) {
        if ((int) $item['number'] <= (int) $extra['number']) {
            $position = $index + 1;
        }
    }
    array_splice($meta['sections'], $position, 0, [$section]);
    return $meta;
}

function collection_info(array $config, string $id): array
{
    $collections = json_decode((string) file_get_contents($config['data_dir'] . '/collections.json'), true);
    foreach ($collections as $collection) {
        if ($collection['id'] === $id) {
            return $collection;
        }
    }
    fail('Unknown hadith collection.', 404);
}

function sunnah_cdn(array $info, ?int $chapter = null): array
{
    $base = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/';
    if ($chapter !== null) {
        return [$base . 'by_chapter/' . $info['folder'] . '/' . $info['file'] . '/' . $chapter . '.json'];
    }
    return [$base . 'by_book/' . $info['folder'] . '/' . $info['file'] . '.json'];
}

function load_sunnah_section(Cache $cache, string $ua, array $info, string $id, int $section): array
{
    try {
        $chapter = Http::getJsonWithFallback(sunnah_cdn($info, $section), $ua);
        $hadiths = [];
        foreach ($chapter['hadiths'] ?? [] as $item) {
            $hadiths[] = normalize_sunnah_hadith($item);
        }
        $titleEn = trim((string) ($chapter['chapter']['english'] ?? ''));
        $titleAr = trim((string) ($chapter['chapter']['arabic'] ?? ''));
    } catch (Throwable) {
        $book = load_sunnah_book($cache, $ua, $info);
        $hadiths = [];
        foreach ($book['hadiths'] ?? [] as $item) {
            if ((int) ($item['chapterId'] ?? -1) === $section) {
                $hadiths[] = normalize_sunnah_hadith($item);
            }
        }
        $titleEn = '';
        $titleAr = '';
        foreach ($book['chapters'] ?? [] as $chapter) {
            if ((int) ($chapter['id'] ?? -1) === $section) {
                $titleEn = trim((string) ($chapter['english'] ?? ''));
                $titleAr = trim((string) ($chapter['arabic'] ?? ''));
                break;
            }
        }
        if ($hadiths === []) {
            fail('Section not found.', 404);
        }
    }

    return [
        'collection' => $id,
        'section' => $section,
        'title' => $titleEn !== '' ? $titleEn : ($titleAr !== '' ? $titleAr : ('Section ' . $section)),
        'title_ar' => $titleAr,
        'hadiths' => $hadiths,
    ];
}

function load_sunnah_book(Cache $cache, string $ua, array $info): array
{
    $cacheKey = 'hadith:sunnah:' . $info['id'];
    $cached = $cache->get($cacheKey);
    if ($cached !== null) {
        return $cached;
    }
    $data = Http::getJsonWithFallback(sunnah_cdn($info), $ua);
    $cache->set($cacheKey, $data, 2592000);
    return $data;
}

function normalize_sunnah_hadith(array $item): array
{
    $english = $item['english'] ?? [];
    $narrator = trim((string) ($english['narrator'] ?? ''));
    $text = trim((string) ($english['text'] ?? ''));
    return [
        'number' => (int) ($item['idInBook'] ?? $item['id'] ?? 0),
        'arabic' => (string) ($item['arabic'] ?? ''),
        'english' => trim($narrator . ' ' . $text),
    ];
}

function load_names(Cache $cache, string $ua): array
{
    $cached = $cache->get('names:99');
    if ($cached !== null) {
        return $cached;
    }
    $payload = Http::getJson('https://api.aladhan.com/v1/asmaAlHusna', $ua);
    $names = [];
    foreach ($payload['data'] ?? [] as $item) {
        $names[] = [
            'number' => (int) ($item['number'] ?? 0),
            'arabic' => (string) ($item['name'] ?? ''),
            'transliteration' => trim((string) ($item['transliteration'] ?? '')),
            'meaning' => (string) ($item['en']['meaning'] ?? ''),
        ];
    }
    $cache->set('names:99', $names, 2592000);
    return $names;
}

function load_full_edition(Cache $cache, string $ua, string $edition): array
{
    $cacheKey = 'hadith:full:' . $edition;
    $cached = $cache->get($cacheKey);
    if ($cached !== null) {
        return $cached;
    }
    $data = Http::getJsonWithFallback(hadith_cdn($edition, '.min.json'), $ua);
    $cache->set($cacheKey, $data, 2592000);
    return $data;
}

function merge_hadiths(array $en, array $ar, string $id, int $section): array
{
    $arMap = [];
    foreach ($ar['hadiths'] ?? [] as $item) {
        $arMap[(int) $item['hadithnumber']] = $item;
    }
    $hadiths = [];
    foreach ($en['hadiths'] ?? [] as $item) {
        $number = (int) $item['hadithnumber'];
        $hadiths[] = [
            'number' => $number,
            'arabicNumber' => $item['arabicnumber'] ?? $number,
            'english' => $item['text'] ?? '',
            'arabic' => $arMap[$number]['text'] ?? '',
            'grades' => $item['grades'] ?? [],
            'reference' => $item['reference'] ?? null,
        ];
    }
    if ($hadiths === []) {
        foreach ($ar['hadiths'] ?? [] as $item) {
            $number = (int) $item['hadithnumber'];
            $hadiths[] = [
                'number' => $number,
                'arabicNumber' => $item['arabicnumber'] ?? $number,
                'english' => '',
                'arabic' => $item['text'] ?? '',
                'grades' => $item['grades'] ?? [],
                'reference' => $item['reference'] ?? null,
            ];
        }
    }

    $title = $en['metadata']['section'][(string) $section]
        ?? ($ar['metadata']['section'][(string) $section] ?? ('Section ' . $section));

    return [
        'collection' => $id,
        'section' => $section,
        'title' => $title,
        'hadiths' => $hadiths,
    ];
}

function load_adhkar(array $config): array
{
    $ar = json_decode((string) file_get_contents($config['data_dir'] . '/adhkar-ar.json'), true);
    $en = json_decode((string) file_get_contents($config['data_dir'] . '/adhkar-en.json'), true);
    $enMap = [];
    foreach ($en as $category) {
        $enMap[(int) $category['id']] = $category;
    }

    $out = [];
    foreach ($ar as $category) {
        $id = (int) $category['id'];
        $enCat = $enMap[$id] ?? ['category' => $category['category'], 'array' => []];
        $enItems = [];
        foreach ($enCat['array'] ?? [] as $item) {
            $enItems[(int) $item['id']] = $item;
        }
        $items = [];
        foreach ($category['array'] ?? [] as $item) {
            $itemId = (int) $item['id'];
            $items[] = [
                'id' => $itemId,
                'arabic' => $item['text'] ?? '',
                'english' => $enItems[$itemId]['text'] ?? '',
                'count' => (int) ($item['count'] ?? 1),
            ];
        }
        $out[] = [
            'id' => $id,
            'title_ar' => $category['category'] ?? '',
            'title_en' => $enCat['category'] ?? '',
            'items' => $items,
        ];
    }
    return $out;
}

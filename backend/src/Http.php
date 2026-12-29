<?php
declare(strict_types=1);

final class Http
{
    public static function getJson(string $url, string $userAgent, int $timeout = 60): array
    {
        $curl = curl_init($url);
        if ($curl === false) {
            throw new RuntimeException('Unable to start HTTP client.');
        }

        $options = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_USERAGENT => $userAgent,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ];

        $caBundle = dirname(__DIR__) . '/data/cacert.pem';
        if (is_file($caBundle)) {
            $options[CURLOPT_CAINFO] = $caBundle;
        }

        curl_setopt_array($curl, $options);

        $body = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
        $error = curl_error($curl);
        curl_close($curl);

        if ($body === false) {
            throw new RuntimeException($error !== '' ? $error : 'HTTP request failed.');
        }

        if ($status < 200 || $status >= 300) {
            throw new RuntimeException('Remote API returned HTTP ' . $status);
        }

        $decoded = json_decode($body, true);
        if (!is_array($decoded)) {
            throw new RuntimeException('Remote API returned invalid JSON.');
        }

        return $decoded;
    }

    public static function getJsonWithFallback(array $urls, string $userAgent): array
    {
        $last = null;
        foreach ($urls as $url) {
            try {
                return self::getJson($url, $userAgent);
            } catch (Throwable $e) {
                $last = $e;
            }
        }

        throw $last ?? new RuntimeException('All remote sources failed.');
    }
}

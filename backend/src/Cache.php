<?php
declare(strict_types=1);

final class Cache
{
    public function __construct(
        private PDO $pdo,
        private string $cacheDir
    ) {
        if (!is_dir($this->cacheDir)) {
            mkdir($this->cacheDir, 0775, true);
        }
    }

    public function get(string $key): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT payload FROM cache_entries WHERE cache_key = ? AND expires_at > NOW() LIMIT 1'
        );
        $stmt->execute([$key]);
        $row = $stmt->fetch();
        if (!$row) {
            return $this->readFile($key);
        }

        $decoded = json_decode((string) $row['payload'], true);
        return is_array($decoded) ? $decoded : null;
    }

    public function set(string $key, array $payload, int $ttlSeconds): void
    {
        $json = json_encode($payload, JSON_UNESCAPED_UNICODE);
        if ($json === false) {
            return;
        }

        if (strlen($json) > 750000) {
            $this->writeFile($key, $json, $ttlSeconds);
            return;
        }

        $stmt = $this->pdo->prepare(
            'INSERT INTO cache_entries (cache_key, payload, expires_at)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))
             ON DUPLICATE KEY UPDATE payload = VALUES(payload), expires_at = VALUES(expires_at)'
        );
        $stmt->execute([$key, $json, $ttlSeconds]);
    }

    private function filePath(string $key): string
    {
        return $this->cacheDir . '/' . hash('sha256', $key) . '.json';
    }

    private function readFile(string $key): ?array
    {
        $path = $this->filePath($key);
        $meta = $path . '.meta';
        if (!is_file($path) || !is_file($meta)) {
            return null;
        }

        $expires = (int) file_get_contents($meta);
        if ($expires < time()) {
            return null;
        }

        $decoded = json_decode((string) file_get_contents($path), true);
        return is_array($decoded) ? $decoded : null;
    }

    private function writeFile(string $key, string $json, int $ttlSeconds): void
    {
        $path = $this->filePath($key);
        file_put_contents($path, $json);
        file_put_contents($path . '.meta', (string) (time() + $ttlSeconds));
    }
}

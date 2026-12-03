<?php

declare(strict_types=1);

namespace App;

use PDO;
use RuntimeException;

/**
 * Connexion PDO unique vers MariaDB, configurée depuis config/config.php.
 */
final class Database
{
    private const CONFIG_FILE = __DIR__ . '/../config/config.php';

    private static ?PDO $pdo = null;

    private function __construct()
    {
    }

    public static function connection(): PDO
    {
        if (self::$pdo === null) {
            self::$pdo = self::connect(self::loadConfig());
        }

        return self::$pdo;
    }

    /**
     * Exécute une requête préparée et renvoie toutes les lignes.
     *
     * @param array<string, scalar|null> $params
     * @return list<array<string, mixed>>
     */
    public static function fetchAll(string $sql, array $params = []): array
    {
        $stmt = self::connection()->prepare($sql);
        $stmt->execute($params);

        return $stmt->fetchAll();
    }

    /**
     * @return array{host: string, port?: int, name: string, user: string, password: string}
     */
    private static function loadConfig(): array
    {
        if (!is_file(self::CONFIG_FILE)) {
            throw new RuntimeException('Fichier de configuration absent.');
        }

        $config = require self::CONFIG_FILE;
        if (!is_array($config) || !isset($config['db']) || !is_array($config['db'])) {
            throw new RuntimeException('Configuration de base de données invalide.');
        }

        return $config['db'];
    }

    /**
     * @param array{host: string, port?: int, name: string, user: string, password: string} $db
     */
    private static function connect(array $db): PDO
    {
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            $db['host'],
            $db['port'] ?? 3306,
            $db['name'],
        );

        return new PDO($dsn, $db['user'], $db['password'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::ATTR_STRINGIFY_FETCHES  => false,
        ]);
    }
}

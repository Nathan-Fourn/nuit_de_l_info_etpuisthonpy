<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Décodage des colonnes JSON renvoyées par MariaDB (stockées comme texte).
 */
final class Json
{
    private function __construct()
    {
    }

    /**
     * Décode une chaîne JSON en conservant les objets en objets ({} reste {}).
     */
    public static function decode(string $json): mixed
    {
        return json_decode($json, false, 512, JSON_THROW_ON_ERROR);
    }

    /**
     * Décode les colonnes indiquées d'une ligne de résultat.
     *
     * @param array<string, mixed> $row
     * @param list<string>         $columns
     * @return array<string, mixed>
     */
    public static function decodeColumns(array $row, array $columns): array
    {
        foreach ($columns as $column) {
            if (is_string($row[$column] ?? null)) {
                $row[$column] = self::decode($row[$column]);
            }
        }

        return $row;
    }
}

<?php

declare(strict_types=1);

namespace App\Repository;

use App\Database;
use App\Support\Json;

/**
 * Produits Decathlon. Le champ "id" exposé est le slug (format attendu par le front Traversée).
 */
final class ProductRepository
{
    private const SELECT = 'SELECT slug AS id, slug, type, name_fr, name_en, data FROM products';
    // products.id (et non l'alias "id" = slug) pour garder l'ordre d'insertion
    private const ORDER = ' ORDER BY products.id';

    /**
     * @return list<array<string, mixed>>
     */
    public function all(?string $type = null): array
    {
        $rows = $type === null
            ? Database::fetchAll(self::SELECT . self::ORDER)
            : Database::fetchAll(self::SELECT . ' WHERE type = :type' . self::ORDER, ['type' => $type]);

        return array_map(self::hydrate(...), $rows);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findBySlug(string $slug): ?array
    {
        $rows = Database::fetchAll(self::SELECT . ' WHERE slug = :slug', ['slug' => $slug]);

        return $rows === [] ? null : self::hydrate($rows[0]);
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function hydrate(array $row): array
    {
        return Json::decodeColumns($row, ['data']);
    }
}

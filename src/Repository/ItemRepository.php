<?php

declare(strict_types=1);

namespace App\Repository;

use App\Database;

final class ItemRepository
{
    private const SELECT = 'SELECT id, room_slug, year, title_fr, title_en, category_fr, category_en,
                                   inventor, summary_fr, summary_en, humor_fr, humor_en, x, y
                            FROM items';

    /**
     * Objets exposés, éventuellement limités à une salle.
     *
     * @return list<array<string, mixed>>
     */
    public function all(?string $roomSlug = null): array
    {
        if ($roomSlug === null) {
            return Database::fetchAll(self::SELECT . ' ORDER BY id');
        }

        return Database::fetchAll(
            self::SELECT . ' WHERE room_slug = :room ORDER BY id',
            ['room' => $roomSlug],
        );
    }
}

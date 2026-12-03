<?php

declare(strict_types=1);

namespace App\Repository;

use App\Database;

final class RoomRepository
{
    /**
     * Salles triées, chacune avec ses portes.
     *
     * @return list<array<string, mixed>>
     */
    public function allWithDoors(): array
    {
        $rooms = Database::fetchAll(
            'SELECT slug, name_fr, name_en, description_fr, description_en, svg
             FROM rooms ORDER BY sort_order, id'
        );
        $doorsByRoom = $this->doorsByRoom();

        return array_map(
            static fn (array $room): array => $room + ['doors' => $doorsByRoom[$room['slug']] ?? []],
            $rooms,
        );
    }

    /**
     * @return array<string, list<array<string, mixed>>>
     */
    private function doorsByRoom(): array
    {
        $doors = Database::fetchAll(
            'SELECT room_slug, target, label_fr, label_en, x, y FROM doors ORDER BY id'
        );

        $grouped = [];
        foreach ($doors as $door) {
            $roomSlug = $door['room_slug'];
            unset($door['room_slug']);
            $grouped[$roomSlug][] = $door;
        }

        return $grouped;
    }
}

<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use App\Database;

$pdo = Database::connection();

$rooms = $pdo->query(
    'SELECT slug, name_fr, name_en, description_fr, description_en, svg
     FROM rooms ORDER BY sort_order, id'
)->fetchAll();

$doors = $pdo->query(
    'SELECT room_slug, target, label_fr, label_en, x, y FROM doors ORDER BY id'
)->fetchAll();

$doorsByRoom = [];
foreach ($doors as $door) {
    $roomSlug = $door['room_slug'];
    unset($door['room_slug']);
    $doorsByRoom[$roomSlug][] = $door;
}

foreach ($rooms as &$room) {
    $room['doors'] = $doorsByRoom[$room['slug']] ?? [];
}
unset($room);

json_response(['rooms' => $rooms]);

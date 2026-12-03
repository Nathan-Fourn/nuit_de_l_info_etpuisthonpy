<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use App\Database;

$room = $_GET['room'] ?? null;
if ($room !== null && (!is_string($room) || preg_match('/^[a-z0-9-]{1,50}$/', $room) !== 1)) {
    json_response(['error' => 'Paramètre « room » invalide'], 400);
}

$sql = 'SELECT id, room_slug, year, title_fr, title_en, category_fr, category_en, inventor,
               summary_fr, summary_en, humor_fr, humor_en, x, y
        FROM items';
$params = [];
if ($room !== null) {
    $sql .= ' WHERE room_slug = :room';
    $params['room'] = $room;
}
$sql .= ' ORDER BY id';

$stmt = Database::connection()->prepare($sql);
$stmt->execute($params);

json_response(['items' => $stmt->fetchAll()]);

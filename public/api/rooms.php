<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use App\Repository\RoomRepository;

json_response(['rooms' => (new RoomRepository())->allWithDoors()]);

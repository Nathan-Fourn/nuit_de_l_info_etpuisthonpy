<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use App\Http\QueryParam;
use App\Repository\ItemRepository;

$room = QueryParam::optional('room', QueryParam::SLUG);

json_response(['items' => (new ItemRepository())->all($room)]);

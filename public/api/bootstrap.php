<?php

declare(strict_types=1);

require_once __DIR__ . '/../../src/Database.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function json_response(mixed $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    exit;
}

set_exception_handler(static function (Throwable $e): void {
    error_log('[api] ' . $e::class . ': ' . $e->getMessage());
    json_response(['error' => 'Erreur interne du serveur'], 500);
});

<?php

declare(strict_types=1);

/*
 * Initialisation commune à tous les endpoints de l'API (inclus, jamais appelé directement).
 */

require_once __DIR__ . '/../../src/autoload.php';

use App\Http\HttpException;
use App\Http\JsonResponse;

JsonResponse::sendHeaders();

set_exception_handler(static function (Throwable $e): void {
    if ($e instanceof HttpException) {
        JsonResponse::error($e->status(), $e->getMessage());
    }

    error_log('[api] ' . $e::class . ': ' . $e->getMessage());
    JsonResponse::error(500, 'Erreur interne du serveur');
});

function json_response(mixed $data, int $status = 200): never
{
    JsonResponse::send($data, $status);
}

if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET', 'HEAD'], true)) {
    header('Allow: GET, HEAD');
    throw HttpException::methodNotAllowed();
}

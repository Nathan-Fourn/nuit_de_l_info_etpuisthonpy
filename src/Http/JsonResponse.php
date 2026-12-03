<?php

declare(strict_types=1);

namespace App\Http;

/**
 * Émission des réponses JSON de l'API.
 */
final class JsonResponse
{
    private const FLAGS = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR;

    private function __construct()
    {
    }

    public static function sendHeaders(): void
    {
        header('Content-Type: application/json; charset=utf-8');
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: no-cache');
    }

    public static function send(mixed $data, int $status = 200): never
    {
        http_response_code($status);
        echo json_encode($data, self::FLAGS);
        exit;
    }

    public static function error(int $status, string $message): never
    {
        self::send(['error' => $message], $status);
    }
}

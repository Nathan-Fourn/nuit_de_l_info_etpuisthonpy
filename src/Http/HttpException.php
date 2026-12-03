<?php

declare(strict_types=1);

namespace App\Http;

use RuntimeException;

/**
 * Erreur destinée au client : son message est renvoyé tel quel dans la réponse JSON.
 * Ne jamais y mettre de détail technique.
 */
final class HttpException extends RuntimeException
{
    private function __construct(string $message, private readonly int $status)
    {
        parent::__construct($message);
    }

    public static function invalidParameter(string $name): self
    {
        return new self(sprintf('Paramètre « %s » invalide', $name), 400);
    }

    public static function notFound(string $resource): self
    {
        return new self(sprintf('%s introuvable', $resource), 404);
    }

    public static function methodNotAllowed(): self
    {
        return new self('Méthode non autorisée', 405);
    }

    public function status(): int
    {
        return $this->status;
    }
}

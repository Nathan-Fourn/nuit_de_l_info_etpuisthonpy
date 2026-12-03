<?php

declare(strict_types=1);

namespace App\Http;

/**
 * Lecture et validation des paramètres GET par expression régulière.
 */
final class QueryParam
{
    public const SLUG = '/^[a-z0-9][a-z0-9_-]{0,99}$/';
    public const LANG = '/^(fr|en)$/';

    private function __construct()
    {
    }

    /**
     * Renvoie la valeur du paramètre, null s'il est absent.
     *
     * @throws HttpException 400 si le paramètre est présent mais invalide
     */
    public static function optional(string $name, string $pattern): ?string
    {
        if (!array_key_exists($name, $_GET)) {
            return null;
        }

        $value = $_GET[$name];
        if (!is_string($value) || preg_match($pattern, $value) !== 1) {
            throw HttpException::invalidParameter($name);
        }

        return $value;
    }
}

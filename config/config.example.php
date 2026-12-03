<?php

declare(strict_types=1);

/*
 * Modèle de configuration.
 * Copier ce fichier en config/config.php sur le serveur et remplir les valeurs.
 * config/config.php est ignoré par git : ne jamais le commiter.
 */

return [
    'db' => [
        'host'     => 'database',
        'port'     => 3306,
        'name'     => 'et-puis-thonpy',
        'user'     => 'CHANGE_ME',
        'password' => 'CHANGE_ME',
    ],
];

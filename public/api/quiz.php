<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use App\Http\QueryParam;
use App\Repository\QuizRepository;

$repository = new QuizRepository();
$lang = QueryParam::optional('lang', QueryParam::LANG);

json_response($lang === null ? $repository->allBilingual() : $repository->allInLanguage($lang));

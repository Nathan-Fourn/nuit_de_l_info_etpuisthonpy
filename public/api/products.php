<?php

declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

use App\Http\HttpException;
use App\Http\QueryParam;
use App\Repository\ProductRepository;

$repository = new ProductRepository();

// ?slug= (ou ?id=, alias utilisé par le front Traversée) => détail d'un produit
$slug = QueryParam::optional('slug', QueryParam::SLUG) ?? QueryParam::optional('id', QueryParam::SLUG);
if ($slug !== null) {
    $product = $repository->findBySlug($slug) ?? throw HttpException::notFound('Produit');
    json_response($product);
}

json_response($repository->all(QueryParam::optional('type', QueryParam::SLUG)));

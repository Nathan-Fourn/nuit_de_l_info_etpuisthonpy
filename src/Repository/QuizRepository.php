<?php

declare(strict_types=1);

namespace App\Repository;

use App\Database;
use App\Support\Json;

/**
 * Questions du quiz. "answer" est un alias de "answer_index" attendu par le front Traversée.
 */
final class QuizRepository
{
    /**
     * Questions dans les deux langues.
     *
     * @return list<array<string, mixed>>
     */
    public function allBilingual(): array
    {
        $rows = Database::fetchAll(
            'SELECT id, question_fr, question_en, choices_fr, choices_en, answer_index
             FROM quiz_questions ORDER BY id'
        );

        return array_map(
            static fn (array $row): array => Json::decodeColumns($row, ['choices_fr', 'choices_en'])
                + ['answer' => $row['answer_index']],
            $rows,
        );
    }

    /**
     * Questions dans une seule langue ("fr" ou "en", validée par l'appelant).
     *
     * @return list<array<string, mixed>>
     */
    public function allInLanguage(string $lang): array
    {
        return array_map(
            static fn (array $question): array => [
                'id'           => $question['id'],
                'question'     => $question['question_' . $lang],
                'choices'      => $question['choices_' . $lang],
                'answer_index' => $question['answer_index'],
                'answer'       => $question['answer'],
            ],
            $this->allBilingual(),
        );
    }
}

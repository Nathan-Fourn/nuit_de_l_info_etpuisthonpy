// Passer USE_MOCK à false quand l'API est prête
export const USE_MOCK = true;

export const API = {
  quiz: (lang) => (USE_MOCK ? '/assets/mock/quiz.mock.json' : `/api/quiz.php?lang=${lang}`),
  product: (id) => (USE_MOCK ? '/assets/mock/products.mock.json' : `/api/products.php?id=${id}`),
};

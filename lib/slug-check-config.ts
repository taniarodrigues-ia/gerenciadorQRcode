/** Debounce ao digitar antes de chamar a API. */
export const SLUG_CHECK_DEBOUNCE_MS = 500;

/** Cache no navegador para não repetir o mesmo slug em sequência. */
export const SLUG_CHECK_CLIENT_CACHE_MS = 30_000;

/** Cache no servidor (entre requisições na mesma instância). */
export const SLUG_CHECK_SERVER_CACHE_MS = 45_000;

export const SLUG_CHECK_SERVER_CACHE_MAX = 5_000;

/** Limite por IP na rota de verificação (por minuto). */
export const SLUG_CHECK_RATE_LIMIT_WINDOW_MS = 60_000;
export const SLUG_CHECK_RATE_LIMIT_MAX = 30;

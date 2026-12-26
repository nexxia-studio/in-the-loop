import "server-only";

// Le seul réglage : au-delà, l'appel à Neon Auth est abandonné. Une fonction Vercel en a 300.
export const AUTH_TIMEOUT_MS = 5000;

const LIMITED = Symbol.for("in-the-loop.auth-fetch-limited");

// Le SDK appelle `fetch` sans délai et n'offre aucun réglage : la limite se pose sur `fetch`, pour la
// seule origine de Neon Auth. Un appel qui porte déjà son signal le garde. L'abandon ferme la
// requête, donc aucune réponse tardive ne pose de cookie.
// raccourci: en `next dev`, un rechargement à chaud peut remettre le `fetch` d'origine — redémarrer
// le serveur ; à retirer quand le SDK acceptera un signal.
export function limitAuthFetch(baseUrl: string) {
  const unlimited = globalThis.fetch as typeof fetch & { [LIMITED]?: true };
  if (unlimited[LIMITED]) return;

  const { origin } = new URL(baseUrl);
  const limited: typeof fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (init?.signal || !URL.canParse(url) || new URL(url).origin !== origin) {
      return unlimited(input, init);
    }

    // Abandon nommé `AbortError` : le SDK y reconnaît une panne réseau (502) et ne lève pas.
    // Celui d'`AbortSignal.timeout`, nommé `TimeoutError`, lui ferait lever une erreur interne.
    const abort = new AbortController();
    AbortSignal.timeout(AUTH_TIMEOUT_MS).addEventListener("abort", () =>
      abort.abort(),
    );
    return unlimited(input, { ...init, signal: abort.signal });
  };

  globalThis.fetch = Object.assign(limited, { [LIMITED]: true });
}

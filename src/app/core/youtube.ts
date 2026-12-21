const ID_VIDEO = /^[A-Za-z0-9_-]{11}$/;
const DUREE = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/;

/** Convertit un timestamp YouTube (« 90 », « 1m30s ») en secondes ; 0 si absent ou invalide. */
export function lireTimestamp(t: string | null): number {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return Number(t);
  const m = DUREE.exec(t);
  if (!m || !m[0]) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

/**
 * Transforme un lien YouTube (watch, youtu.be, shorts, embed) en URL d'intégration
 * youtube-nocookie reconstruite à partir d'un ID validé. Renvoie null si le lien est invalide.
 */
export function urlIntegrationYoutube(lien: string | undefined): string | null {
  if (!lien) return null;
  let url: URL;
  try {
    url = new URL(lien);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const hote = url.hostname.replace(/^(www|m)\./, '');
  let id: string | null = null;
  if (hote === 'youtu.be') {
    id = url.pathname.slice(1);
  } else if (hote === 'youtube.com') {
    id =
      url.pathname === '/watch'
        ? url.searchParams.get('v')
        : (/^\/(?:shorts|embed)\/([^/]+)$/.exec(url.pathname)?.[1] ?? null);
  }
  if (!id || !ID_VIDEO.test(id)) return null;

  const debut = lireTimestamp(url.searchParams.get('t') ?? url.searchParams.get('start'));
  return `https://www.youtube-nocookie.com/embed/${id}` + (debut > 0 ? `?start=${debut}` : '');
}

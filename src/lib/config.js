// Runtime config: /config.json. A self-hoster edits that one file (name, apps, OIDC provider) without rebuilding.
// On localhost, /config.dev.json is laid over it (sign-in goes to the dev Keycloak on localhost:8180, never prod),
// then /config.local.json (git-ignored, optional) for your own overrides. Each replaces whole top-level keys.

let cached;

export async function loadConfig() {
    if (cached) return cached;
    const local = ['localhost', '127.0.0.1'].includes(location.hostname);
    const tryLoad = async (path) => {
        const res = await fetch(path, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`${path}: ${res.status}`);
        return res.json();
    };
    const base = await tryLoad('/config.json');
    const over = local
        ? await Promise.all(['/config.dev.json', '/config.local.json'].map((p) => tryLoad(p).catch(() => ({}))))
        : [];
    cached = Object.assign(base, ...over);
    return cached;
}

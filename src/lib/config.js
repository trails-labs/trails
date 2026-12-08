// Runtime config: /config.json. A self-hoster edits that one file (name, apps, OIDC provider) without rebuilding.
// For local testing, /config.local.json (git-ignored) wins when present.

let cached;

export async function loadConfig() {
    if (cached) return cached;
    const local = ['localhost', '127.0.0.1'].includes(location.hostname);
    const tryLoad = async (path) => {
        const res = await fetch(path, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`${path}: ${res.status}`);
        return res.json();
    };
    cached = (local && await tryLoad('/config.local.json').catch(() => null)) || await tryLoad('/config.json');
    return cached;
}

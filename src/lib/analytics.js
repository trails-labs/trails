// Trails Analytics: visit tracking for a Trails app's website. One file, no dependencies: copy it into the app
// (source: trails-analytics/frontend/analytics.js; keep the copy unchanged so updates are a plain copy).
// Notes go to the always-on collector (visits.trails.click); the puller on the NAS saves them in trails_analytics.
//
// Plain HTML site: one tag per page, nothing else. It sends the page visit when the page loads.
//   <script type="module" src="/js/analytics.js" data-trails-app="soil-trails"></script>
// App with its own routing / sign-in (e.g. React): import and call
//   initVisits({ app: 'life-trails', url: 'https://visits.trails.click', env: 'prod' })   once, at start
//   trackPageview(path)        on every route change
//   identify(userId)           when someone is signed in (also on page load with a session); reset() on sign-out
//   trackClick(name, href)     a click worth counting (e.g. which app was opened from a launcher page)
// Clicks without code: any element with data-trails-click="<name>" (e.g. a link) is counted when clicked.
//
// - visitor id: random id kept in localStorage (one per browser, no cookie); session: new after 30 min idle
// - "leave" with the time spent when the page changes or the tab is hidden; unsent notes are retried later
// - respects Do Not Track / Global Privacy Control; does nothing until started with an app and a url

const COLLECTOR = 'https://visits.trails.click';
const VISITS = { enabled: false, url: '', env: 'dev', app: '' };
let VISITOR_KEY = 'trails-visitor-id', SESSION_KEY = 'trails-visit-session', QUEUE_KEY = 'trails-visit-queue';
const IDENTIFIED_KEY = 'trails-visit-identified';
const SESSION_IDLE_MS = 30 * 60 * 1000;
const MAX_QUEUE = 50;

const store = {
    get(key) { try { return window.localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { window.localStorage.setItem(key, value); } catch { /* private mode */ } },
    remove(key) { try { window.localStorage.removeItem(key); } catch { /* ignore */ } }
};

function uuid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    const b = window.crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const optedOut = () =>
    navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;

/** prefix: the storage key prefix (default "trails"; an app that already had visitor ids keeps its own, e.g. "lt"). */
export function initVisits({ app, url, env = 'prod', prefix = 'trails' }) {
    Object.assign(VISITS, { app, url: (url || '').replace(/\/+$/, ''), env: env === 'prod' ? 'prod' : 'dev' });
    VISITS.enabled = !!(VISITS.url && app);
    VISITOR_KEY = `${prefix}-visitor-id`; SESSION_KEY = `${prefix}-visit-session`; QUEUE_KEY = `${prefix}-visit-queue`;
}

export const visitsEnabled = () => VISITS.enabled && !optedOut();

/** The browser's visitor id. */
export function visitorId() {
    let id = store.get(VISITOR_KEY);
    if (!id) {
        id = uuid();
        store.set(VISITOR_KEY, id);
    }
    return id;
}

function touchSession() {
    const now = Date.now();
    let s = null;
    try { s = JSON.parse(store.get(SESSION_KEY) || 'null'); } catch { s = null; }
    const isNew = !s || !s.id || now - s.last > SESSION_IDLE_MS;
    const session = { id: isNew ? uuid() : s.id, last: now };
    store.set(SESSION_KEY, JSON.stringify(session));
    return { id: session.id, isNew };
}

function externalReferrer() {
    try {
        const ref = document.referrer;
        return ref && new URL(ref).origin !== window.location.origin ? ref : null;
    } catch {
        return null;
    }
}

function utm() {
    const q = new URLSearchParams(window.location.search);
    return { utmSource: q.get('utm_source'), utmMedium: q.get('utm_medium'), utmCampaign: q.get('utm_campaign') };
}

let current = null; // { pageviewId, sessionId, start }

function readQueue() {
    try { return JSON.parse(store.get(QUEUE_KEY) || '[]'); } catch { return []; }
}

function send(events, { beacon = false } = {}) {
    const batch = [...readQueue(), ...events].slice(-MAX_QUEUE);
    if (batch.length === 0) return;
    const body = JSON.stringify(batch);
    const url = `${VISITS.url}/v1/hit`;
    store.remove(QUEUE_KEY);

    if (beacon && navigator.sendBeacon) {
        // tab is closing / hidden: fire and forget (text/plain needs no CORS preflight)
        if (!navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) {
            store.set(QUEUE_KEY, body);
        }
        return;
    }
    fetch(url, { method: 'POST', body, keepalive: true, mode: 'cors', headers: { 'Content-Type': 'text/plain' } })
        .then((res) => { if (!res.ok) throw new Error(String(res.status)); })
        .catch(() => store.set(QUEUE_KEY, JSON.stringify([...readQueue(), ...batch].slice(-MAX_QUEUE))));
}

function leaveEvent() {
    if (!current) return null;
    return {
        type: 'leave', app: VISITS.app, env: VISITS.env, eventId: uuid(), visitorId: visitorId(),
        sessionId: current.sessionId, pageviewId: current.pageviewId, durationMs: Date.now() - current.start
    };
}

// ---- Device + network details --------------------------------------------------------------------------------
// A connection reveals only one IP family to the server, so the browser asks two tiny "what is my IP" endpoints:
// api.ipify.org answers over IPv4 only, api6.ipify.org over IPv6 only (fails when the network has no IPv6).
// Chrome's User-Agent Client Hints give the real phone model and OS version (its UA string hides them).
// Looked up once per browser tab and cached; never blocks the page for more than ~2.5 s on the first view.
const NETWORK_KEY = 'lt-visit-network';
let networkDetails = null;

function withTimeout(promise, ms) {
    return Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
}

async function lookupIp(url) {
    try {
        const res = await fetch(url, { cache: 'no-store' });
        return res.ok ? (await res.json()).ip || null : null;
    } catch {
        return null;
    }
}

async function clientHints() {
    try {
        const uad = navigator.userAgentData;
        if (!uad?.getHighEntropyValues) return {};
        const v = await uad.getHighEntropyValues(['model', 'platformVersion', 'fullVersionList']);
        const brand = (v.fullVersionList || []).find((b) => !/not.?a.?brand|chromium/i.test(b.brand));
        return { deviceModel: v.model || null, platformVersion: v.platformVersion || null, browserVersion: brand?.version || null };
    } catch {
        return {};
    }
}

async function loadNetworkDetails() {
    if (networkDetails) return networkDetails;
    try {
        const cached = JSON.parse(window.sessionStorage.getItem(NETWORK_KEY) || 'null');
        if (cached) return (networkDetails = cached);
    } catch { /* ignore */ }
    const [ipV4, ipV6, hints] = await Promise.all([
        withTimeout(lookupIp('https://api.ipify.org?format=json'), 2500),
        withTimeout(lookupIp('https://api6.ipify.org?format=json'), 2500),
        withTimeout(clientHints(), 1500)
    ]);
    networkDetails = { ipV4, ipV6, ...(hints || {}) };
    try { window.sessionStorage.setItem(NETWORK_KEY, JSON.stringify(networkDetails)); } catch { /* ignore */ }
    return networkDetails;
}

function deviceDetails() {
    const c = navigator.connection;
    return {
        screen: `${window.screen.width}x${window.screen.height}`,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        pixelRatio: window.devicePixelRatio || null,
        touch: (navigator.maxTouchPoints || 0) > 0,
        cpuCores: navigator.hardwareConcurrency || null,
        memoryGb: navigator.deviceMemory || null,
        connection: c?.effectiveType || null,
        language: navigator.language,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
}

// Route changes are tracked one after another, so notes keep their order while the first lookup runs.
let chain = Promise.resolve();

/** Call on every route change. */
export function trackPageview(path) {
    if (!visitsEnabled()) return;
    const leave = leaveEvent();
    const session = touchSession();
    const base = {
        type: 'pageview', app: VISITS.app, env: VISITS.env, eventId: uuid(), visitorId: visitorId(),
        sessionId: session.id, newSession: session.isNew,
        occurredAt: new Date().toISOString(),
        path, title: document.title,
        referrer: session.isNew ? externalReferrer() : null,
        ...(session.isNew ? utm() : {}),
        ...deviceDetails()
    };
    current = { pageviewId: base.eventId, sessionId: session.id, start: Date.now() };
    chain = chain.then(async () => {
        const network = await loadNetworkDetails();
        const pageview = { ...base, ...network };
        send(leave ? [leave, pageview] : [pageview]);
    });
}

// Record time on page when the tab is hidden or closed.
if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && visitsEnabled()) {
            const leave = leaveEvent();
            if (leave) send([leave], { beacon: true });
        } else if (document.visibilityState === 'visible' && current) {
            touchSession(); // coming back within 30 min keeps the same visit
        }
    });
}

/** Someone is signed in: links this browser (and its earlier anonymous visits) to that user. Once per user per tab. */
export function identify(userId) {
    if (!visitsEnabled() || !userId) return;
    try { if (window.sessionStorage.getItem(IDENTIFIED_KEY) === userId) return; } catch { /* ignore */ }
    send([{ type: 'identify', app: VISITS.app, env: VISITS.env, eventId: uuid(), visitorId: visitorId(), userId }]);
    try { window.sessionStorage.setItem(IDENTIFIED_KEY, userId); } catch { /* ignore */ }
}

/** A click worth counting: `name` says what (e.g. "life-trails"), `href` where it leads. Sent at once (beacon). */
export function trackClick(name, href = null) {
    if (!visitsEnabled() || !name) return;
    const session = touchSession();
    send([{
        type: 'click', app: VISITS.app, env: VISITS.env, eventId: uuid(), visitorId: visitorId(),
        sessionId: session.id, pageviewId: current?.pageviewId ?? null, occurredAt: new Date().toISOString(),
        path: location.pathname, target: String(name), href
    }], { beacon: true });
}

if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
        const el = e.target instanceof Element ? e.target.closest('[data-trails-click]') : null;
        if (el) trackClick(el.dataset.trailsClick, el.getAttribute('href'));
    }, true);
}

/** Signed out: the next sign-in links again. Earlier visits keep their user. */
export function reset() {
    try { window.sessionStorage.removeItem(IDENTIFIED_KEY); } catch { /* ignore */ }
}

// Plain HTML: <script type="module" src="…/analytics.js" data-trails-app="<app id>"> starts by itself (prod; nothing
// on localhost or a file opened from disk). Optional data-trails-env="dev".
if (typeof document !== 'undefined') {
    const tag = document.querySelector('script[data-trails-app]');
    const local = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);
    if (tag && !local) {
        initVisits({ app: tag.dataset.trailsApp, url: COLLECTOR, env: tag.dataset.trailsEnv || 'prod' });
        trackPageview(location.pathname);
    }
}

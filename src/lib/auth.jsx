import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { InMemoryWebStorage, UserManager, WebStorageStateStore } from 'oidc-client-ts';

// Sign-in for the home page, against any OIDC provider (Keycloak, authentik, …): Authorization Code + PKCE.
// The page has no backend and calls no API, so the token is used only to show who you are: it lives in memory
// and is gone when the tab closes. Every visit asks the provider quietly (hidden frame) whether you are signed in.
//
// status: disabled (no provider configured) · checking · signed-in · signed-out · unavailable (provider unreachable)

const AuthContext = createContext(null);

function makeManager(auth) {
    const origin = location.origin;
    return new UserManager({
        authority: auth.issuer,
        client_id: auth.clientId,
        scope: auth.scope || 'openid profile email',
        redirect_uri: `${origin}/`,
        silent_redirect_uri: `${origin}/auth/silent.html`,
        post_logout_redirect_uri: `${origin}/`,
        response_type: 'code',
        userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }),
        automaticSilentRenew: false,
        silentRequestTimeoutInSeconds: 6,
        loadUserInfo: false
    });
}

let managerInstance;
const sharedManager = (auth) => (managerInstance ??= makeManager(auth));

const returnedFromProvider = () => {
    const q = new URLSearchParams(location.search);
    return q.has('state') && (q.has('code') || q.has('error'));
};

function cleanUrl() {
    history.replaceState(null, '', location.pathname + location.hash);
}

// Runs once per page load (React's dev double-render must not redeem the sign-in code twice).
let checkPromise;
function firstCheck(manager) {
    checkPromise ??= (async () => {
        try {
            await manager.metadataService.getMetadata();
        } catch {
            return { status: 'unavailable', user: null };
        }
        if (returnedFromProvider()) {
            try {
                const user = await manager.signinRedirectCallback();
                cleanUrl();
                return { status: 'signed-in', user };
            } catch {
                cleanUrl(); // cancelled or failed: fall through to the quiet check
            }
        }
        try {
            return { status: 'signed-in', user: await manager.signinSilent() };
        } catch {
            return { status: 'signed-out', user: null };
        }
    })();
    return checkPromise;
}

export function AuthProvider({ auth, children }) {
    const enabled = !!(auth?.enabled && auth.issuer && auth.clientId);
    const manager = useMemo(() => (enabled ? sharedManager(auth) : null), [enabled, auth]);
    const [state, setState] = useState({ status: enabled ? 'checking' : 'disabled', user: null });

    useEffect(() => {
        if (!manager) return;
        let alive = true;
        firstCheck(manager).then((next) => alive && setState(next));
        return () => { alive = false; };
    }, [manager]);

    const signIn = useCallback(() => manager?.signinRedirect(), [manager]);
    // OIDC "Initiating User Registration" (prompt=create): Keycloak and others open their sign-up page.
    const signUp = useCallback(() => manager?.signinRedirect({ prompt: 'create' }), [manager]);
    const signOut = useCallback(async () => {
        if (!manager) return;
        try {
            await manager.signoutRedirect();
        } catch {
            await manager.removeUser();
            setState({ status: 'signed-out', user: null });
        }
    }, [manager]);

    const value = useMemo(() => ({
        ...state,
        profile: state.user?.profile ?? null,
        // referrer + referrer_uri make Keycloak's account page show a "Back to Trails" link.
        accountUrl: auth?.accountUrl
            ? `${auth.accountUrl}?referrer=${encodeURIComponent(auth.clientId || 'trails-home')}&referrer_uri=${encodeURIComponent(location.origin + '/')}`
            : null,
        signUpEnabled: auth?.signUp !== false,
        signIn, signUp, signOut
    }), [state, auth, signIn, signUp, signOut]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

/** Display name and initials from the ID token's standard claims. */
export function displayName(profile) {
    if (!profile) return '';
    return profile.given_name || profile.name || profile.preferred_username || 'there';
}

export function initials(profile) {
    const n = (profile?.name || profile?.preferred_username || '?').trim();
    const parts = n.split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts.at(-1)[0] : '')).toUpperCase() || '?';
}

import { UserManager } from 'oidc-client-ts';

// Only passes the provider's answer (in this frame's URL) to the parent page; no settings are read here.
new UserManager({ authority: location.origin, client_id: 'silent', redirect_uri: location.href })
    .signinSilentCallback()
    .catch(() => { /* the parent page times out and treats it as signed out */ });

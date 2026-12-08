import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../lib/ui.js';
import Launcher, { useLauncherShortcut } from './Launcher.jsx';
import { displayName, initials, useAuth } from '../lib/auth.jsx';
import { AppGlyph, GridIcon, MoonIcon, SearchIcon, SunIcon, TrailsMark } from './Icons.jsx';

function usePopover() {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useEffect(() => {
        if (!open) return;
        const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);
    return { open, setOpen, ref };
}

/** Keeps a popover mounted while it animates out. */
function usePresence(open, ms = 140) {
    const [mounted, setMounted] = useState(open);
    useEffect(() => {
        if (open) { setMounted(true); return undefined; }
        const t = setTimeout(() => setMounted(false), ms);
        return () => clearTimeout(t);
    }, [open, ms]);
    return { mounted: open || mounted, state: open ? 'open' : 'closing' };
}

function AppSwitcher({ apps }) {
    const { open, setOpen, ref } = usePopover();
    const { mounted, state } = usePresence(open);
    const { accountUrl, status } = useAuth();
    return (
        <div className="pop" ref={ref}>
            <button className="icon-btn" aria-label="Trails apps" aria-expanded={open} onClick={() => setOpen(!open)}>
                <GridIcon/>
            </button>
            {mounted && (
                <div className="pop-panel switcher" data-state={state} role="menu">
                    <div className="switcher-grid">
                        {apps.map((app) => (
                            <a key={app.id} href={app.url} target="_blank" rel="noopener" className="switcher-app" role="menuitem"
                               data-trails-click={`switcher:${app.id}`} style={{ '--app': app.accent }}>
                                <span className="switcher-icon"><AppGlyph app={app} size={22}/></span>
                                <span>{app.name.replace(/^Trails /, '').replace(/ Trails$/, '')}</span>
                            </a>
                        ))}
                    </div>
                    <div className="pop-foot">
                        <a href="/" role="menuitem">Trails home</a>
                        {status === 'signed-in' && accountUrl && <a href={accountUrl} role="menuitem">Manage account</a>}
                    </div>
                </div>
            )}
        </div>
    );
}

function UserMenu() {
    const { open, setOpen, ref } = usePopover();
    const { mounted, state } = usePresence(open);
    const { profile, accountUrl, signOut } = useAuth();
    return (
        <div className="pop" ref={ref}>
            <button className="avatar" aria-label="Your account" aria-expanded={open} onClick={() => setOpen(!open)}>
                {profile.picture ? <img src={profile.picture} alt=""/> : initials(profile)}
            </button>
            {mounted && (
                <div className="pop-panel user-panel" data-state={state} role="menu">
                    <div className="user-head">
                        <div className="avatar avatar-lg">
                            {profile.picture ? <img src={profile.picture} alt=""/> : initials(profile)}
                        </div>
                        <div>
                            <div className="user-name">{profile.name || displayName(profile)}</div>
                            {profile.preferred_username && <div className="user-handle">@{profile.preferred_username}</div>}
                        </div>
                    </div>
                    {accountUrl && <a className="menu-item" href={accountUrl} role="menuitem">Manage your Trails account</a>}
                    <button className="menu-item" role="menuitem" onClick={signOut}>Sign out of all Trails apps</button>
                </div>
            )}
        </div>
    );
}

export function AuthButtons({ size }) {
    const { status, signIn, signUp, signUpEnabled } = useAuth();
    if (status === 'disabled' || status === 'signed-in') return null;
    const busy = status === 'checking';
    const down = status === 'unavailable';
    const title = down ? 'Sign-in is resting right now. Please try again a little later.' : undefined;
    return (
        <div className={`auth-buttons ${size || ''}`}>
            <button className="btn btn-ghost" onClick={signIn} disabled={busy || down} title={title}>Sign in</button>
            {signUpEnabled && (
                <button className="btn btn-primary" onClick={signUp} disabled={busy || down} title={title}>
                    Create account
                </button>
            )}
        </div>
    );
}

function ThemeToggle() {
    const { theme, toggle } = useTheme();
    const label = theme === 'dark' ? 'Switch to light' : 'Switch to dark';
    return (
        <button className="icon-btn theme-btn" aria-label={label} title={label} onClick={toggle}>
            <span className={`theme-icons ${theme}`}><SunIcon/><MoonIcon/></span>
        </button>
    );
}

export default function Header({ site, apps }) {
    const { status } = useAuth();
    const [launcher, setLauncher] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    useLauncherShortcut(setLauncher);
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    return (
        <>
            <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
                <div className="header-inner">
                    <a href="/" className="brand" aria-label={`${site.name} home`}>
                        <TrailsMark size={30}/>
                        <span className="wordmark">{site.name.toUpperCase()}</span>
                    </a>
                    <nav className="nav">
                        <a href="/#apps">Apps</a>
                        <a href="/#how">How it works</a>
                        <a href="/#self-host">Self-host</a>
                    </nav>
                    <div className="header-actions">
                        <button className="search-btn" onClick={() => setLauncher(true)} aria-label="Go to an app">
                            <SearchIcon/><span>Go to…</span><kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
                        </button>
                        <ThemeToggle/>
                        <AppSwitcher apps={apps}/>
                        {status === 'signed-in' ? <UserMenu/> : <AuthButtons size="sm"/>}
                    </div>
                </div>
            </header>
            {launcher && <Launcher apps={apps} onClose={() => setLauncher(false)}/>}
        </>
    );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../lib/auth.jsx';
import { AppGlyph, SearchIcon } from './Icons.jsx';

// Quick launcher: ⌘K / Ctrl+K or "/" opens it; type to filter, arrows to move, Enter to open.

export function useLauncherShortcut(setOpen) {
    useEffect(() => {
        const onKey = (e) => {
            const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
            if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
                e.preventDefault();
                setOpen((o) => !o);
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [setOpen]);
}

export default function Launcher({ apps, onClose }) {
    const { status, accountUrl, signIn, signUp, signOut, signUpEnabled } = useAuth();
    const [q, setQ] = useState('');
    const [active, setActive] = useState(0);
    const input = useRef(null);

    const items = useMemo(() => {
        const list = apps.map((app) => ({
            id: app.id, label: app.name, hint: app.status === 'live' ? app.tagline : 'Coming soon',
            app, href: app.status === 'live' ? app.url : null
        }));
        if (status === 'signed-in') {
            if (accountUrl) list.push({ id: 'account', label: 'Manage your Trails account', hint: 'Profile, password, security', href: accountUrl });
            list.push({ id: 'signout', label: 'Sign out of all Trails apps', hint: 'Ends your Trails session', run: signOut });
        } else if (status === 'signed-out') {
            list.push({ id: 'signin', label: 'Sign in', hint: 'With your Trails username', run: signIn });
            if (signUpEnabled) list.push({ id: 'signup', label: 'Create a Trails account', hint: 'One account for every app', run: signUp });
        }
        list.push({ id: 'privacy', label: 'Privacy policy', hint: 'How your data is handled', href: '/privacy/' });
        const needle = q.trim().toLowerCase();
        return needle ? list.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(needle)) : list;
    }, [apps, status, accountUrl, signIn, signUp, signOut, signUpEnabled, q]);

    useEffect(() => { input.current?.focus(); }, []);
    useEffect(() => { setActive(0); }, [q]);

    const choose = (item) => {
        if (!item) return;
        if (item.run) { onClose(); item.run(); } else if (item.app && item.href) { onClose(); window.open(item.href, '_blank', 'noopener'); }
        else if (item.href) location.href = item.href;
    };

    const onKey = (e) => {
        if (e.key === 'Escape') onClose();
        else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
        else if (e.key === 'Enter') choose(items[active]);
    };

    return (
        <div className="launcher-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
            <div className="launcher" role="dialog" aria-label="Go to" onKeyDown={onKey}>
                <div className="launcher-search">
                    <SearchIcon/>
                    <input ref={input} value={q} onChange={(e) => setQ(e.target.value)}
                           placeholder="Go to an app or action…" aria-label="Search"/>
                    <kbd>esc</kbd>
                </div>
                <ul className="launcher-list" role="listbox">
                    {items.length === 0 && <li className="launcher-empty">Nothing matches “{q}”.</li>}
                    {items.map((item, i) => (
                        <li key={item.id} role="option" aria-selected={i === active}
                            className={`launcher-item ${i === active ? 'is-active' : ''} ${!item.href && !item.run ? 'is-off' : ''}`}
                            onPointerEnter={() => setActive(i)} onClick={() => choose(item)}
                            style={item.app ? { '--app': item.app.accent } : undefined}>
                            <span className="launcher-icon">{item.app ? <AppGlyph app={item.app} size={18}/> : '→'}</span>
                            <span className="launcher-label">{item.label}</span>
                            <span className="launcher-hint">{item.hint}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

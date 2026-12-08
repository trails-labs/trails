// The Trails mark and one glyph per app. An app in config.json can use its own picture instead ("iconUrl").

// Twin Trails: two trails sweeping up and to the right; the one behind is softer.
export const MARK_BACK = 'M6 56 C16 36 30 19 44 11 L50 11 C36 22 25 38 19 56 Z';
export const MARK_FRONT = 'M25 56 C34 37 45 21 57 11 L62 11 C51 24 42 40 38 56 Z';

export function TrailsMark({ size = 32 }) {
    return (
        <svg width={size} height={size} viewBox="4 8 60 50" aria-hidden="true">
            <defs>
                <linearGradient id="trails-mark-g" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" style={{ stopColor: 'var(--mark-a)' }}/>
                    <stop offset=".55" style={{ stopColor: 'var(--mark-b)' }}/>
                    <stop offset="1" style={{ stopColor: 'var(--mark-c)' }}/>
                </linearGradient>
            </defs>
            <path d={MARK_BACK} fill="url(#trails-mark-g)" opacity=".5"/>
            <path d={MARK_FRONT} fill="url(#trails-mark-g)"/>
        </svg>
    );
}

const glyphs = {
    life: (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6v11.5c0 2.5 1.5 4 4 4h3M15 8h8M19 8v8"/>
            <circle cx="21" cy="21.5" r="1.6" fill="#f2a33a" stroke="none"/>
        </g>
    ),
    money: (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 21l6-6 4 4 8-9"/>
            <path d="M18 10h5v5"/>
        </g>
    ),
    soil: (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 22v-7"/>
            <path d="M14 15c0-4 3-7 8-7 0 4-3 7-8 7zM14 17c0-3-2-5.5-6-5.5 0 3 2 5.5 6 5.5z"/>
            <path d="M5 24h18"/>
        </g>
    ),
    play: (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="9" width="20" height="12" rx="6"/>
            <path d="M9.5 13v4M7.5 15h4"/>
            <circle cx="18" cy="14" r="1" fill="currentColor"/>
            <circle cx="20" cy="17" r="1" fill="currentColor"/>
        </g>
    ),
    vault: (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 4l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V7z"/>
            <circle cx="14" cy="12.5" r="2"/>
            <path d="M14 14.5v3.5"/>
        </g>
    ),
    cloud: (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 20.5h10.5a4.5 4.5 0 0 0 .6-8.96A6 6 0 0 0 8.6 12.6 4 4 0 0 0 9 20.5z"/>
        </g>
    ),
    app: (
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <rect x="6" y="6" width="16" height="16" rx="4"/>
        </g>
    )
};

export function AppGlyph({ app, size = 28 }) {
    if (app.iconUrl) return <img src={app.iconUrl} alt="" width={size} height={size}/>;
    return (
        <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
            {glyphs[app.icon] || glyphs.app}
        </svg>
    );
}

export function GridIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            {[3, 10, 17].flatMap((y) => [3, 10, 17].map((x) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="1.9" fill="currentColor"/>
            )))}
        </svg>
    );
}

export function Arrow() {
    return (
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );
}

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

export function SunIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><g {...line}>
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>
        </g></svg>
    );
}

export function MoonIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" {...line}/>
        </svg>
    );
}

export function SearchIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><g {...line} strokeWidth="2">
            <circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>
        </g></svg>
    );
}

export const FeatureIcons = {
    key: <g {...line}><circle cx="8" cy="14" r="4"/><path d="M11 11l8-8M16 6l2 2M14 8l2 2"/></g>,
    home: <g {...line}><path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/></g>,
    box: <g {...line}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></g>,
    bell: <g {...line}><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></g>,
    shield: <g {...line}><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9.5C7.4 20 4 16.5 4 12V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></g>,
    cloud: <g {...line}><path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5z"/><path d="M12 11v5M9.8 13.8L12 16l2.2-2.2"/></g>
};

export function FeatureIcon({ name, size = 22 }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{FeatureIcons[name]}</svg>;
}

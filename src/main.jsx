import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider, useAuth } from './lib/auth.jsx';
import { loadConfig } from './lib/config.js';
import { identify, initVisits, reset, trackPageview } from './lib/analytics.js';
import Header from './components/Header.jsx';
import { TrailsMark } from './components/Icons.jsx';
import Home from './components/Home.jsx';
import { Legal, Privacy } from './components/LegalPages.jsx';
import './styles.css';

const pages = { '/': Home, '/privacy/': Privacy, '/legal/': Legal };

function Visits({ analytics }) {
    const { status, profile } = useAuth();
    useEffect(() => {
        const local = ['localhost', '127.0.0.1'].includes(location.hostname);
        if (!analytics?.url || local) return;
        initVisits({ app: analytics.app || 'trails-home', url: analytics.url, env: 'prod' });
        trackPageview(location.pathname);
    }, [analytics]);
    useEffect(() => {
        if (status === 'signed-in' && profile?.sub) identify(profile.sub);
        if (status === 'signed-out') reset();
    }, [status, profile]);
    return null;
}

function Footer({ site, apps }) {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-brand">
                    <a href="/" className="brand"><TrailsMark size={28}/><span className="wordmark">{site.name.toUpperCase()}</span></a>
                    <p>{site.tagline}</p>
                </div>
                <nav className="footer-col">
                    <h4>Apps</h4>
                    {apps.map((a) => <a key={a.id} href={a.url} target="_blank" rel="noopener">{a.name}</a>)}
                </nav>
                <nav className="footer-col">
                    <h4>Trails</h4>
                    <a href="/#how">How it works</a>
                    <a href="/#self-host">Self-host</a>
                    <a href={`mailto:${site.contactEmail}`}>Contact</a>
                </nav>
                <nav className="footer-col">
                    <h4>Legal</h4>
                    <a href="/privacy/">Privacy</a>
                    <a href="/legal/">Legal notice</a>
                </nav>
            </div>
            <div className="footer-base">
                <span>© {new Date().getFullYear()} {site.owner || site.name}</span>
                <span>Press <kbd>/</kbd> to jump to any app</span>
            </div>
        </footer>
    );
}

function App({ config }) {
    const path = location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`;
    const Page = pages[path] || Home;
    return (
        <AuthProvider auth={config.auth}>
            <Visits analytics={config.analytics}/>
            <Header site={config.site} apps={config.apps}/>
            <main className={Page === Home ? '' : 'page'}><Page config={config}/></main>
            <Footer site={config.site} apps={config.apps}/>
        </AuthProvider>
    );
}

const root = createRoot(document.getElementById('root'));
loadConfig()
    .then((config) => root.render(<StrictMode><App config={config}/></StrictMode>))
    .catch(() => root.render(<p className="fatal">Trails could not load its settings. Please refresh.</p>));

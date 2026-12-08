import { useMemo } from 'react';
import { displayName, useAuth } from '../lib/auth.jsx';
import { greeting, reducedMotion, usePointerGlow, useReveal, useRotatingWord } from '../lib/ui.js';
import { AuthButtons } from './Header.jsx';
import { AppGlyph, Arrow, FeatureIcon, TrailsMark } from './Icons.jsx';

const WORDS = ['life', 'money', 'memories', 'family', 'curiosity'];

/** Long curved trails across the hero, after the Trails mark: they draw in, then small lights travel along them. */
function HeroTrails() {
    const paths = [
        'M-60 640 C 260 520, 520 330, 820 250 S 1340 150, 1560 60',
        'M-60 700 C 320 600, 600 420, 900 330 S 1380 230, 1560 150',
        'M-60 760 C 380 690, 700 520, 980 420 S 1420 320, 1560 250'
    ];
    const moving = !reducedMotion();
    return (
        <svg className="hero-trails" viewBox="0 0 1500 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id="trail-g" x1="0" x2="1">
                    <stop offset="0" style={{ stopColor: 'var(--trail-a)', stopOpacity: 0 }}/>
                    <stop offset=".45" style={{ stopColor: 'var(--trail-b)' }}/>
                    <stop offset="1" style={{ stopColor: 'var(--trail-a)', stopOpacity: 0 }}/>
                </linearGradient>
            </defs>
            {paths.map((d, i) => (
                <g key={d}>
                    <path id={`trail-${i}`} d={d} className="trail" style={{ animationDelay: `${0.25 + i * 0.22}s` }}/>
                    {moving && (
                        <circle r={i === 1 ? 3.2 : 2.4} className="trail-light">
                            <animateMotion dur={`${9 + i * 2.5}s`} begin={`${1.6 + i * 1.3}s`} repeatCount="indefinite"
                                           rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
                                <mpath href={`#trail-${i}`}/>
                            </animateMotion>
                        </circle>
                    )}
                </g>
            ))}
        </svg>
    );
}

function RotatingWord() {
    const { word, index } = useRotatingWord(WORDS);
    return (
        <span className="rotator" aria-live="polite">
            <span key={index} className="rotator-word"><span className="shine">{word}</span></span>
        </span>
    );
}

function Hero({ site, apps }) {
    const { status, profile } = useAuth();
    const signedIn = status === 'signed-in';
    const open = apps.filter((a) => a.status === 'live');
    return (
        <section className="hero">
            <div className="hero-light" aria-hidden="true"/>
            <HeroTrails/>
            <div className="hero-inner">
                {signedIn ? (
                    <>
                        <p className="pill enter" style={{ '--d': '0s' }}><span className="pulse"/> Signed in as @{profile.preferred_username || displayName(profile)}</p>
                        <h1 className="enter" style={{ '--d': '.08s' }}>
                            {greeting()}, {displayName(profile)}.<br/><span className="muted">Where to today?</span>
                        </h1>
                        <div className="hero-quick enter" style={{ '--d': '.2s' }}>
                            {open.filter((a) => a.sso).concat(open.filter((a) => !a.sso)).map((app) => (
                                <a key={app.id} href={app.url} target="_blank" rel="noopener" className="quick" style={{ '--app': app.accent }}
                                   data-trails-click={`hero:${app.id}`}>
                                    <span className="quick-icon"><AppGlyph app={app} size={18}/></span>
                                    {app.name} <Arrow/>
                                </a>
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        <p className="pill enter" style={{ '--d': '0s' }}><span className="pulse"/> One Trails account for every app</p>
                        <h1 className="enter" style={{ '--d': '.08s' }}>
                            Small apps for your<br/><RotatingWord/>
                        </h1>
                        <p className="lede enter" style={{ '--d': '.18s' }}>{site.tagline}</p>
                        <div className="enter" style={{ '--d': '.28s' }}>
                            <AuthButtons size="lg"/>
                            {status === 'unavailable' && (
                                <p className="note">The Trails server is resting right now, so sign-in is paused. The
                                    apps that don't need an account still open.</p>
                            )}
                        </div>
                        <div className="orbit enter" style={{ '--d': '.4s' }} aria-hidden="true">
                            {apps.map((app, i) => (
                                <span key={app.id} className="orbit-chip" style={{ '--app': app.accent, '--i': i }}>
                                    <AppGlyph app={app} size={18}/>
                                </span>
                            ))}
                        </div>
                    </>
                )}
            </div>
            <a href="#apps" className="scroll-hint" aria-label="See the apps"><span/></a>
        </section>
    );
}

/** A tiny picture for the featured card: a trail of moments in the app's colour. */
function FeatureArt() {
    return (
        <svg className="feature-art" viewBox="0 0 320 140" aria-hidden="true">
            <path d="M10 120 C 80 120, 110 40, 180 46 S 280 80, 312 18" className="feature-path"/>
            {[[10, 120], [92, 92], [180, 46], [252, 58], [312, 18]].map(([x, y], i) => (
                <g key={x} className="feature-node" style={{ '--i': i }}>
                    <circle cx={x} cy={y} r="10" className="feature-halo"/>
                    <circle cx={x} cy={y} r="4.5"/>
                </g>
            ))}
        </svg>
    );
}

function AppCard({ app, featured, index }) {
    const ref = usePointerGlow(featured ? 2.5 : 4);
    const soon = app.status !== 'live';
    const Tag = soon ? 'div' : 'a';
    return (
        <Tag ref={ref} className={`app-card ${soon ? 'is-soon' : ''} ${featured ? 'is-featured' : ''}`}
             style={{ '--app': app.accent, '--i': index }} data-reveal=""
             {...(soon ? {} : { href: app.url, target: '_blank', rel: 'noopener', 'data-trails-click': `app:${app.id}` })}>
            <span className="card-glow" aria-hidden="true"/>
            <div className="app-top">
                <span className="app-icon"><AppGlyph app={app} size={featured ? 30 : 26}/></span>
                <span className="badges">
                    {app.sso && <span className="badge">Trails account</span>}
                    {soon && <span className="badge badge-soon">Coming soon</span>}
                </span>
            </div>
            <div className="app-body">
                <h3>{app.name}</h3>
                <p className="app-tagline">{app.tagline}</p>
                <p className="app-desc">{app.description}</p>
            </div>
            {featured && <FeatureArt/>}
            <span className="app-go">{soon ? 'On its way' : <>Open <Arrow/></>}</span>
        </Tag>
    );
}

function Apps({ apps }) {
    const featuredId = useMemo(() => apps.find((a) => a.status === 'live' && a.sso)?.id, [apps]);
    return (
        <section className="section" id="apps">
            <div className="section-head" data-reveal="">
                <p className="eyebrow">The apps</p>
                <h2>Everything on its own trail.</h2>
                <p className="section-lede">Each app has its own home and does one thing well. Your Trails account
                    connects them.</p>
            </div>
            <div className="app-grid">
                {apps.map((app, i) => <AppCard key={app.id} app={app} index={i} featured={app.id === featuredId}/>)}
            </div>
        </section>
    );
}

/** One account in the middle, the apps around it; small lights run along the links. */
function HubDiagram({ apps }) {
    const sso = apps.filter((a) => a.sso);
    const others = apps.filter((a) => !a.sso);
    const nodes = [...sso, ...others].slice(0, 6);
    const cx = 260, cy = 170, rx = 205, ry = 120;
    const pos = nodes.map((_, i) => {
        const a = (Math.PI * 2 * i) / nodes.length - Math.PI / 2;
        return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
    return (
        <div className="hub" data-reveal="">
            <svg viewBox="0 0 520 340" aria-hidden="true">
                {nodes.map((app, i) => (
                    <path key={app.id} d={`M${cx} ${cy} L${pos[i][0]} ${pos[i][1]}`}
                          className={`hub-link ${app.sso ? 'is-sso' : ''}`} style={{ '--app': app.accent, '--i': i }}/>
                ))}
            </svg>
            <div className="hub-center"><TrailsMark size={34}/><span>Trails account</span></div>
            {nodes.map((app, i) => (
                <div key={app.id} className={`hub-node ${app.sso ? '' : 'is-own'}`}
                     style={{ left: `${(pos[i][0] / 520) * 100}%`, top: `${(pos[i][1] / 340) * 100}%`, '--app': app.accent, '--i': i }}>
                    <span className="hub-icon"><AppGlyph app={app} size={18}/></span>
                    <span className="hub-name">{app.name}</span>
                </div>
            ))}
        </div>
    );
}

const steps = [
    { n: '01', title: 'Make one account', text: 'Pick a Trails username. One email can hold several accounts, for you and your family.' },
    { n: '02', title: 'Sign in once', text: 'Sign in on any Trails app, or here. Add email codes for a second step if you like.' },
    { n: '03', title: 'Every app just opens', text: 'Life Trails, Money Trails and what comes next know you already. No second password.' }
];

function HowItWorks({ apps }) {
    return (
        <section className="section how" id="how">
            <div className="how-text">
                <div className="section-head" data-reveal="">
                    <p className="eyebrow">How it works</p>
                    <h2>One account.<br/>Every trail.</h2>
                </div>
                <ol className="steps">
                    {steps.map((s, i) => (
                        <li key={s.n} data-reveal="" style={{ '--i': i }}>
                            <span className="step-n">{s.n}</span>
                            <div><h3>{s.title}</h3><p>{s.text}</p></div>
                        </li>
                    ))}
                </ol>
            </div>
            <HubDiagram apps={apps}/>
        </section>
    );
}

const features = [
    { icon: 'home', title: 'Your data stays home', text: 'Everything runs on our own server, not someone else\'s cloud. No ads, nothing sold.' },
    { icon: 'key', title: 'Any sign-in provider', text: 'Apps speak plain OpenID Connect: Keycloak here, or whatever you run at home.' },
    { icon: 'box', title: 'One bundle per app', text: 'Each app ships with its own database and backups, ready to run on your machine.' },
    { icon: 'bell', title: 'Bell first, email optional', text: 'Every app has its own bell. Add your mail server and the important things arrive by email too.' },
    { icon: 'cloud', title: 'Backups every night', text: 'Databases nightly, files weekly, copied to a second machine. Restore in one click.' },
    { icon: 'shield', title: 'Careful with security', text: 'Hashed passwords, leaked-password checks, email codes and an alert on every new sign-in.' }
];

const chips = ['Open source ready', 'OpenID Connect', 'Self-hosted', 'Docker compose', 'Postgres', 'Nightly backups',
    'Email codes', 'Light & dark', 'No ads', 'No tracking cookies', 'Made in India'];

function SelfHost() {
    return (
        <section className="section" id="self-host">
            <div className="section-head" data-reveal="">
                <p className="eyebrow">Built to be yours</p>
                <h2>Run here, or run it yourself.</h2>
                <p className="section-lede">The same apps that run on trails.click are packaged so anyone can host them,
                    with their own sign-in and their own email.</p>
            </div>
            <div className="features">
                {features.map((f, i) => (
                    <div key={f.title} className="feature" data-reveal="" style={{ '--i': i }}>
                        <span className="feature-icon"><FeatureIcon name={f.icon}/></span>
                        <h3>{f.title}</h3>
                        <p>{f.text}</p>
                    </div>
                ))}
            </div>
            <div className="marquee" aria-hidden="true">
                <div className="marquee-track">
                    {[...chips, ...chips].map((c, i) => <span key={i} className="chip">{c}</span>)}
                </div>
            </div>
        </section>
    );
}

function FinalCall() {
    const { status } = useAuth();
    const signedIn = status === 'signed-in';
    return (
        <section className="section final" data-reveal="">
            <div className="final-card">
                <span className="final-glow" aria-hidden="true"/>
                <TrailsMark size={52}/>
                <h2>{signedIn ? 'Your trails are waiting.' : 'Start your trail.'}</h2>
                <p>{signedIn ? 'Pick an app above, or press ⌘K anywhere to jump straight in.'
                    : 'One free account. Every Trails app. Nothing to install.'}</p>
                {signedIn ? <a className="btn btn-primary btn-lg" href="#apps">See your apps</a> : <AuthButtons size="lg"/>}
            </div>
        </section>
    );
}

export default function Home({ config }) {
    const { status } = useAuth();
    useReveal([status]);
    return (
        <>
            <Hero site={config.site} apps={config.apps}/>
            <Apps apps={config.apps}/>
            <HowItWorks apps={config.apps}/>
            <SelfHost/>
            <FinalCall/>
        </>
    );
}

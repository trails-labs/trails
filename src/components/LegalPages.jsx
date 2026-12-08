// Privacy policy and legal notice. Facts updated for the Trails account (Dec 2026); the substance is unchanged.

const EFFECTIVE = '8 December 2026';

function Doc({ title, children }) {
    return (
        <article className="doc">
            <p className="eyebrow">Effective {EFFECTIVE}</p>
            <h1>{title}</h1>
            {children}
        </article>
    );
}

export function Privacy({ config }) {
    const mail = config.site.contactEmail;
    return (
        <Doc title="Privacy Policy">
            <h2>1. Introduction</h2>
            <p>This policy covers how we handle your information across the Trails apps:
                {' '}{config.apps.map((a) => a.name).join(', ')}, and your Trails account. Trails is a personal
                project, and your trust matters more than anything we could build.</p>

            <h2>2. What we collect</h2>
            <ul>
                <li><b>Trails account:</b> your username, name, email address and a hashed password, plus the
                    security settings you choose (such as email codes).</li>
                <li><b>Life Trails:</b> the moments, photos, family tree and people you add.</li>
                <li><b>Money Trails:</b> the statements you import and the portfolio and expenses built from them.</li>
                <li><b>Soil Trails:</b> publicly shared soil samples, places and notes.</li>
                <li><b>Play Trails:</b> game scores and preferences, kept in your browser.</li>
                <li><b>Trails Vault:</b> encrypted passwords and notes; we cannot read them.</li>
                <li><b>Visits:</b> anonymous page visits (a random id in your browser, no cookie). We honour Do Not
                    Track and Global Privacy Control.</li>
            </ul>

            <h2>3. How we use it</h2>
            <p>Only to run and improve the apps: signing you in and keeping your account safe, showing you your own
                data, sending the emails you expect (sign-in codes, invitations, alerts), and fixing problems. Nothing
                is sold or used for advertising.</p>

            <h2>4. Where it is kept</h2>
            <p>On our own server, with encrypted connections everywhere, passwords stored only as hashes, restricted
                access and regular backups to a second machine we own.</p>

            <h2>5. Sharing</h2>
            <p>We do not share, sell or rent your information. We would disclose it only when the law requires it or
                with your clear consent.</p>

            <h2>6. Your rights</h2>
            <p>You can ask for a copy of your data, correct it, or have your account and data deleted at any time.
                Write to <a href={`mailto:${mail}`}>{mail}</a>.</p>

            <h2>7. Children</h2>
            <p>The apps are not meant for children under 10, and we do not knowingly collect their data.</p>

            <h2>8. Changes</h2>
            <p>If this policy changes, the new version appears here with a new effective date.</p>

            <h2>9. Contact</h2>
            <p>Privacy questions: <a href={`mailto:${mail}`}>{mail}</a>.</p>
        </Doc>
    );
}

export function Legal({ config }) {
    const mail = config.site.contactEmail;
    return (
        <Doc title="Legal Notice">
            <h2>1. Ownership and contact</h2>
            <p>The Trails apps are personal projects, built and run by an individual for learning, experiment and
                private use:</p>
            <ul>
                {config.apps.map((a) => (
                    <li key={a.id}><b>{a.name}</b>: <a href={a.url} target="_blank" rel="noopener">{a.url.replace(/^https?:\/\//, '')}</a>
                        {a.status !== 'live' && ' (coming soon)'}</li>
                ))}
            </ul>
            <p>Legal questions: <a href={`mailto:${mail}`}>{mail}</a>.</p>

            <h2>2. Nature of the projects</h2>
            <p>These are not commercial services. They are offered in good faith, without warranties about uptime,
                data retention or features.</p>

            <h2>3. Intellectual property</h2>
            <p>Logos, content and code are the developer's unless credited otherwise. Open-source libraries remain
                their authors' property under their own licences.</p>

            <h2>4. Liability</h2>
            <p>The developer is not responsible for lost data, for financial decisions made from Money Trails, or for
                access gained through shared passwords. The apps do not replace professional advice.</p>

            <h2>5. External links</h2>
            <p>Some pages link to other sites; we are not responsible for their content or privacy practices.</p>

            <h2>6. Jurisdiction</h2>
            <p>This site is run from India. Any dispute falls under the courts of West Bengal, India.</p>
        </Doc>
    );
}

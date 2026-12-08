import { useCallback, useEffect, useRef, useState } from 'react';

// Small UI helpers: theme, reveal-on-scroll, pointer glow, reduced motion.

const THEME_KEY = 'trails-theme';
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

/** Light or dark. Follows the system until the person picks one; the pick is remembered. */
export function useTheme() {
    const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || (systemDark() ? 'dark' : 'light'));
    useEffect(() => {
        if (document.documentElement.dataset.theme) return;
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => !document.documentElement.dataset.theme && setTheme(mq.matches ? 'dark' : 'light');
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);
    const toggle = useCallback(() => {
        const next = theme === 'dark' ? 'light' : 'dark';
        const apply = () => {
            document.documentElement.dataset.theme = next;
            try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode */ }
            setTheme(next);
        };
        // A soft cross-fade where the browser supports it.
        if (document.startViewTransition && !reducedMotion()) document.startViewTransition(apply);
        else apply();
    }, [theme]);
    return { theme, toggle };
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Adds "is-in" to elements with [data-reveal] as they scroll into view (once). */
export function useReveal(deps = []) {
    useEffect(() => {
        const els = document.querySelectorAll('[data-reveal]:not(.is-in)');
        if (reducedMotion() || !('IntersectionObserver' in window)) {
            els.forEach((el) => el.classList.add('is-in'));
            return;
        }
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add('is-in');
                    io.unobserve(e.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
}

/** Pointer position inside an element as CSS vars (--mx, --my) plus a small tilt (--rx, --ry). */
export function usePointerGlow(tilt = 4) {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion() || window.matchMedia('(hover: none)').matches) return;
        let frame = 0;
        const onMove = (e) => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                el.style.setProperty('--mx', `${x * 100}%`);
                el.style.setProperty('--my', `${y * 100}%`);
                el.style.setProperty('--rx', `${(0.5 - y) * tilt}deg`);
                el.style.setProperty('--ry', `${(x - 0.5) * tilt}deg`);
            });
        };
        const onLeave = () => {
            el.style.setProperty('--rx', '0deg');
            el.style.setProperty('--ry', '0deg');
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        return () => {
            cancelAnimationFrame(frame);
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerleave', onLeave);
        };
    }, [tilt]);
    return ref;
}

/** Cycles through words every `ms`. */
export function useRotatingWord(words, ms = 2600) {
    const [i, setI] = useState(0);
    useEffect(() => {
        if (reducedMotion() || words.length < 2) return;
        const t = setInterval(() => setI((n) => (n + 1) % words.length), ms);
        return () => clearInterval(t);
    }, [words, ms]);
    return { word: words[i], index: i };
}

export function greeting(date = new Date()) {
    const h = date.getHours();
    if (h < 5) return 'Still up';
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
}

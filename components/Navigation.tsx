'use client';
import { preferences } from './preferences';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X, Box, Sun, Moon, Monitor, Copy, Check, Clock3 } from 'lucide-react';
import { pages, profile } from '../content';
export function Logo() {
    return (
        <Link className="brand" href="/" aria-label="Majba home">
            <svg width="37" height="32" viewBox="0 0 42 32" fill="none" aria-hidden>
                <path
                    d="M2 27 12 6 21 23 30 6 40 27"
                    stroke="currentColor"
                    strokeWidth="5.2"
                    strokeLinejoin="round"
                />
                <circle cx="21" cy="6" r="3" fill="var(--orange)" />
            </svg>
            Majba<span>.</span>
        </Link>
    );
}
export function Nav({ route }: { route: string }) {
    const [open, setOpen] = useState(false),
        [section, setSection] = useState(''),
        [theme, setTheme] = useState('light');
    useEffect(() => {
        if (route) return;
        const sections = pages.map((id) => document.getElementById(id));
        const updateSection = () => {
            const atEnd =
                window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
            const current = sections.findLast(
                (el) =>
                    el && el.getBoundingClientRect().top <= Math.max(110, window.innerHeight / 4),
            );
            setSection(atEnd ? 'contact' : (current?.id ?? ''));
        };
        updateSection();
        window.addEventListener('scroll', updateSection, { passive: true });
        window.addEventListener('resize', updateSection);
        return () => {
            window.removeEventListener('scroll', updateSection);
            window.removeEventListener('resize', updateSection);
        };
    }, [route]);
    useEffect(() => {
        setTheme(document.documentElement.dataset.theme || 'light');
        const close = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', close);
        return () => window.removeEventListener('keydown', close);
    }, []);
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    return (
        <header>
            <a className="skip" href="#main">
                Skip to content
            </a>
            <div className="container-x nav-row">
                <Logo />
                <nav className={open ? 'open' : ''}>
                    {pages.map((x) => (
                        <Link
                            key={x}
                            aria-current={
                                route.split('/')[0] === x
                                    ? 'page'
                                    : !route && section === x
                                      ? 'location'
                                      : undefined
                            }
                            href={route ? '/' + x : '#' + x}
                            onClick={() => setOpen(false)}
                        >
                            {x}
                        </Link>
                    ))}
                </nav>
                <div className="flex items-center gap-3">
                    <Link href="/world" className="world-trigger">
                        <Box size={17} /> 3D World
                    </Link>
                    <button
                        aria-label={'Theme ' + theme + ', switch to ' + next}
                        title={'Switch to ' + next}
                        className="circle-btn"
                        onClick={() => {
                            document.documentElement.dataset.theme = next;
                            preferences.setItem('theme', next);
                            setTheme(next);
                        }}
                    >
                        {theme === 'light' ? <Moon /> : theme === 'dark' ? <Sun /> : <Monitor />}
                    </button>
                    <button
                        className="circle-btn hamburger"
                        aria-label="Toggle menu"
                        aria-expanded={open}
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X /> : <Menu />}
                    </button>
                </div>
            </div>
        </header>
    );
}
export function Clock() {
    const [time, setTime] = useState('');
    useEffect(() => {
        const update = () =>
            setTime(
                new Intl.DateTimeFormat('en-US', {
                    timeZone: 'Asia/Dhaka',
                    hour: 'numeric',
                    minute: '2-digit',
                }).format(new Date()),
            );
        update();
        const timer = setInterval(update, 15000);
        return () => clearInterval(timer);
    }, []);
    return (
        <span className="inline-flex items-center gap-2">
            <Clock3 size={15} />
            {time || 'UTC +6'}
        </span>
    );
}
export function CopyEmail() {
    const [copied, setCopied] = useState(false);
    return (
        <button
            className="circle-btn"
            title="Copy email"
            aria-label={copied ? 'Copied' : 'Copy email'}
            onClick={async () => {
                try {
                    await navigator.clipboard.writeText(profile.email);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                } catch {
                    window.prompt('Copy email', profile.email);
                }
            }}
        >
            {copied ? <Check /> : <Copy />}
        </button>
    );
}

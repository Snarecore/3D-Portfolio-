'use client';
import { preferences } from './preferences';
import Link from 'next/link';
import { ArrowRight, BookOpen, Box, SkipForward } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { name, projects } from '../content';

export default function Arrival() {
    const dialog = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const el = dialog.current!;
        try {
            if (
                sessionStorage.getItem('arrived') ||
                location.hash ||
                matchMedia('(prefers-reduced-motion: reduce)').matches ||
                preferences.getItem('motion') === 'reduced'
            )
                return;
            el.showModal();
            el.focus({ preventScroll: true });
            sessionStorage.setItem('arrived', 'yes');
        } catch {}
    }, []);
    function close() {
        dialog.current?.close();
        window.scrollTo({ top: 0, behavior: 'instant' });
    }
    return (
        <>
            <dialog className="arrival" ref={dialog} aria-label="Choose how to explore">
                <div className="arrival-top">
                    <div>
                        <b>
                            Majba<span>.</span>
                        </b>
                        <small>Interactive portfolio</small>
                    </div>
                    <button onClick={close}>
                        Skip <SkipForward size={15} />
                    </button>
                </div>
                <div className="choose">
                    <button className="choice left" onClick={close}>
                        <BookOpen />
                        <strong>Read</strong>
                        <span>Browse my work, experience and skills.</span>
                        <ArrowRight />
                    </button>
                    <div className="chart">
                        <div className="orbit" />
                        <small>N</small>
                    </div>
                    <Link className="choice right" href="/world" onClick={close}>
                        <Box />
                        <strong>Explore</strong>
                        <span>Walk the island and discover {projects.length} projects.</span>
                        <ArrowRight />
                    </Link>
                </div>
                <div className="arrival-bottom">
                    <b>{name}</b>
                    <small>Software Engineer · Dhaka, BD</small>
                </div>
            </dialog>
            <button onClick={() => dialog.current?.showModal()}>Replay intro</button>
        </>
    );
}

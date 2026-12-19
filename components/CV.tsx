'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Download,
    Eye,
    Maximize2,
    Minimize2,
    Minus,
    Plus,
    X,
} from 'lucide-react';
import { profile } from '../content';
import './cv.css';

const PDF = dynamic(() => import('./CVDocument'), {
    ssr: false,
    loading: () => <p role="status">Loading CV…</p>,
});
const filename = 'Kazi-Ziaur-Rahman-Majba-CV.pdf';

export function CVPreview({ onClose }: { onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const scroll = useRef<HTMLDivElement>(null);
    const [pages, setPages] = useState(0);
    const [page, setPage] = useState(1);

    function goToPage(number: number) {
        const target = scroll.current?.querySelector<HTMLElement>(`[data-page-number="${number}"]`);
        target?.scrollIntoView({ block: 'start', inline: 'start' });
        setPage(number);
    }

    function trackPage() {
        const el = scroll.current!;
        const midpoint = el.getBoundingClientRect().top + el.clientHeight / 2;
        const visible = Array.from(el.querySelectorAll<HTMLElement>('[data-page-number]')).find(
            (node) => node.getBoundingClientRect().bottom >= midpoint,
        );
        if (visible) setPage(Number(visible.dataset.pageNumber));
    }

    const [zoom, setZoom] = useState(100);
    const [expanded, setExpanded] = useState(false);
    useEffect(() => {
        const el = dialog.current!;
        el.showModal();
        scroll.current?.focus({ preventScroll: true });
        return () => el.close();
    }, []);

    return (
        <dialog
            ref={dialog}
            aria-label="CV preview"
            className={'cv-preview' + (expanded ? ' expanded' : '')}
            onCancel={onClose}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="cv-toolbar">
                <strong>CV preview</strong>
                <button
                    aria-label="Zoom out"
                    disabled={zoom <= 50}
                    onClick={() => setZoom(zoom - 25)}
                >
                    <Minus />
                </button>
                <button aria-label="Reset zoom" onClick={() => setZoom(100)}>
                    {zoom}%
                </button>
                <button
                    aria-label="Zoom in"
                    disabled={zoom >= 250}
                    onClick={() => setZoom(zoom + 25)}
                >
                    <Plus />
                </button>
                <button
                    aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? <Minimize2 /> : <Maximize2 />}
                </button>
                <a href={profile.resume} download={filename} aria-label="Download CV">
                    <Download />
                    <span>Download CV</span>
                </a>
                <button aria-label="Close preview" onClick={onClose}>
                    <X />
                </button>
            </div>
            <div
                ref={scroll}
                onScroll={trackPage}
                className="cv-scroll"
                tabIndex={0}
                aria-label="CV pages"
            >
                <PDF zoom={zoom} pages={pages} onPages={setPages} />
            </div>
            {pages > 1 && (
                <div className="cv-pages">
                    <button
                        aria-label="Previous page"
                        disabled={page === 1}
                        onClick={() => goToPage(page - 1)}
                    >
                        <ChevronLeft size={18} /> Previous
                    </button>
                    <span aria-live="polite">
                        Page {page} of {pages}
                    </span>
                    <button
                        aria-label="Next page"
                        disabled={page === pages}
                        onClick={() => goToPage(page + 1)}
                    >
                        Next <ChevronRight size={18} />
                    </button>
                </div>
            )}
        </dialog>
    );
}

export function CV() {
    const [open, setOpen] = useState(false);
    return (
        <div className="buttons cv-actions">
            <button
                className="btn outline-btn"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
            >
                <Eye /> Preview CV
            </button>
            <a className="btn outline-btn" href={profile.resume} download={filename}>
                <Download /> Download CV
            </a>
            {open && <CVPreview onClose={() => setOpen(false)} />}
        </div>
    );
}

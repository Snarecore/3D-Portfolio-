'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { Project } from '../content';

type Props = Pick<Project, 'title' | 'screens'>;

export function Gallery({ title, screens }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [index, select] = useState(0);
    const [zoom, setZoom] = useState(false);
    const start = useRef<number | null>(null);
    const current = screens[index];
    const label = title + ' · ' + current.caption;
    const step = (direction: number) => {
        setZoom(false);
        select((previous) => (previous + direction + screens.length) % screens.length);
    };
    const swipe = {
        onTouchStart: (event: React.TouchEvent) => {
            start.current = event.touches.length === 1 ? event.touches[0].clientX : null;
        },
        onTouchEnd: (event: React.TouchEvent) => {
            if (start.current === null || zoom) return;
            const distance = start.current - event.changedTouches[0].clientX;
            if (Math.abs(distance) > 55) step(Math.sign(distance));
            start.current = null;
        },
    };
    const controls = (
        <div className="screen-controls">
            <button
                className="circle-btn"
                aria-label="Previous screenshot"
                onClick={() => step(-1)}
            >
                <ArrowLeft />
            </button>
            <div aria-live="polite">
                <span>
                    {index + 1} / {screens.length}
                </span>
                {current.caption}
            </div>
            <button className="circle-btn" aria-label="Next screenshot" onClick={() => step(1)}>
                <ArrowRight />
            </button>
        </div>
    );
    return (
        <div className="screen-gallery" role="group" aria-label={title + ' screenshots'}>
            <button
                className="screen-main"
                aria-label={'Enlarge ' + current.caption}
                onClick={() => dialog.current?.showModal()}
                {...swipe}
            >
                <Image
                    unoptimized
                    loading="eager"
                    width={1440}
                    height={934}
                    src={current.src}
                    alt={label}
                />
                <span>
                    <Maximize2 size={18} />
                </span>
            </button>
            <div className="screen-strip">
                {screens.map(({ src, caption }, i) => (
                    <button
                        key={src}
                        aria-pressed={index === i}
                        aria-label={caption}
                        title={caption}
                        onClick={() => select(i)}
                    >
                        <Image width={140} height={91} src={src} alt="" loading="eager" />
                    </button>
                ))}
            </div>
            {controls}
            <dialog
                ref={dialog}
                className="screen-dialog"
                aria-label={title + ' screenshot viewer'}
                onClose={() => setZoom(false)}
                onKeyDown={(event) => {
                    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                        event.preventDefault();
                        step(event.key === 'ArrowLeft' ? -1 : 1);
                    }
                }}
            >
                <div className="screen-top">
                    <strong>{title}</strong>
                    <button
                        className="circle-btn"
                        aria-label={zoom ? 'Zoom out' : 'Zoom in'}
                        onClick={() => setZoom(!zoom)}
                    >
                        {zoom ? <ZoomOut /> : <ZoomIn />}
                    </button>
                    <button
                        className="circle-btn"
                        aria-label="Close screenshot viewer"
                        onClick={() => dialog.current?.close()}
                    >
                        <X />
                    </button>
                </div>
                <div
                    key={current.src}
                    className={zoom ? 'screen-full zoomed' : 'screen-full'}
                    {...swipe}
                >
                    <Image unoptimized width={1440} height={934} src={current.src} alt={label} />
                </div>
                {controls}
            </dialog>
        </div>
    );
}

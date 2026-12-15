'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import { profile } from '../content';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

export default function CVDocument({
    zoom,
    pages,
    onPages,
}: {
    zoom: number;
    pages: number;
    onPages: (count: number) => void;
}) {
    const container = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(container.current!);
        return () => observer.disconnect();
    }, []);
    const fallback = (
        <a href={profile.resume} target="_blank" rel="noopener noreferrer">
            Open CV as PDF ↗
        </a>
    );
    return (
        <div ref={container}>
            <Document
                file={profile.resume}
                error={fallback}
                externalLinkTarget="_blank"
                onLoadSuccess={(doc) => onPages(doc.numPages)}
            >
                {width > 0 &&
                    Array.from({ length: pages }, (_, i) => (
                        <Page
                            key={i}
                            pageNumber={i + 1}
                            width={Math.floor((Math.min(width, 920) * zoom) / 100)}
                            devicePixelRatio={Math.min(
                                window.devicePixelRatio,
                                2,
                                3000 / ((width * zoom) / 100),
                            )}
                            error={fallback}
                        />
                    ))}
            </Document>
        </div>
    );
}

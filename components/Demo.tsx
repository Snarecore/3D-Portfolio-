'use client';
import { useState, useEffect } from 'react';
import { Project } from '../content';
import { Minus, Plus, Play, Pause, RotateCcw, Check } from 'lucide-react';
type Cell = { direction?: 'row' | 'column'; children?: Cell[] };
function Split({
    depth = 0,
    remove,
    initial,
    color = 0,
}: {
    depth?: number;
    remove?: () => void;
    initial?: Cell;
    color?: number;
}) {
    const [cell, set] = useState<Cell>(initial ?? {});
    return (
        <div
            className="split"
            style={{
                flexDirection: cell.direction,
                background: cell.children
                    ? undefined
                    : ['#ffce80', '#f88b62', '#79c8b8', '#faf0cf', '#aebbe4'][color % 5],
            }}
        >
            {cell.children ? (
                cell.children.map((child, i) => (
                    <Split
                        key={i}
                        depth={depth + 1}
                        initial={child}
                        color={color * 2 + 1 + i}
                        remove={() => set({})}
                    />
                ))
            ) : (
                <div>
                    {depth < 4 &&
                        (['column', 'row'] as const).map((dir, i) => (
                            <button
                                aria-label={i ? 'Split vertically' : 'Split horizontally'}
                                key={dir}
                                onClick={() => set({ direction: dir, children: [{}, {}] })}
                            >
                                {i ? 'V' : 'H'}
                            </button>
                        ))}
                    {remove && (
                        <button onClick={remove} aria-label="Merge">
                            ×
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
const startingLayout: Cell = {
    direction: 'row',
    children: [
        {},
        { direction: 'column', children: [{}, { direction: 'row', children: [{}, {}] }] },
    ],
};
export function PartitionPlayground() {
    const [version, reset] = useState(0);
    return (
        <div className="playground">
            <div className="partition">
                <Split key={version} initial={startingLayout} />
            </div>
            <div className="play-controls">
                <span>H horizontal · V vertical · × merge</span>
                <button onClick={() => reset(version + 1)}>
                    <RotateCcw size={15} /> Reset
                </button>
            </div>
        </div>
    );
}
const samples = [
    ['Canvas bag', 'Travel mug', 'Cap'],
    ['09:00', '11:30', '14:00'],
    ['Espresso', 'Cappuccino', 'Cold brew'],
    ['Home', 'Services', 'Contact'],
    ['Tech', 'Culture', 'Sport'],
    ['Education', 'Shelter', 'Food'],
    [],
    ['Frontend', 'Backend', 'Design'],
    ['Overview', 'Services', 'Hours'],
    ['Stripe', 'SSLCommerz', 'Cash on delivery'],
];
const titles = [
    'Shopping bag',
    'Choose a time',
    'Coffee order',
    'Page navigation',
    'News sections',
    'Campaign shares',
    'Split the canvas',
    'Saved roles',
    'Responsive layout',
    'Choose a payment method',
];
const notes: Record<number, string[]> = {
    9: [
        'Pay by card at checkout.',
        'Continue to the payment gateway.',
        'Pay when your order arrives.',
    ],
    3: [
        'A short introduction to the team and their work.',
        'Explore design, development and support.',
        'Get in touch with the project team.',
    ],
    4: [
        'Building accessible web tools',
        'A new exhibition opens this week',
        'Final fixtures announced',
    ],
    8: [
        'Meet the team and explore the clinic.',
        'Browse departments and staff profiles.',
        'Weekdays · 09:00 – 17:00',
    ],
};
export function Demo({ project: p }: { project: Project }) {
    const n = p.index;
    const [v, set] = useState(0),
        [qty, add] = useState([0, 0, 0]),
        [run, toggle] = useState(false),
        [id, reset] = useState(0);
    useEffect(() => {
        if (!run) return;
        const timer = setInterval(() => set((i) => (i + 1) % 3), 1600);
        return () => clearInterval(timer);
    }, [run]);
    const items = samples[n],
        total = qty.reduce((a, b) => a + b, 0);
    const change = (i: number, d: number) => {
        toggle(false);
        set(i);
        add(qty.map((q, k) => (k === i ? Math.max(0, q + d) : q)));
    };
    return (
        <div className="demo">
            <div className="flex justify-between items-center">
                <small>Interactive preview</small>
                {n === 6 ? (
                    <button aria-label="Reset canvas" onClick={() => reset(id + 1)}>
                        <RotateCcw size={20} />
                    </button>
                ) : (
                    <button
                        aria-label={run ? 'Pause' : 'Play preview'}
                        onClick={() => toggle(!run)}
                    >
                        {run ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                )}
            </div>
            <h3>{titles[n]}</h3>
            {n === 6 ? (
                <div className="partition">
                    <Split key={id} />
                </div>
            ) : n === 0 || n === 2 || n === 7 ? (
                <>
                    {items.map((item, i) => (
                        <div className={'qty ' + (v === i ? 'active' : '')} key={item}>
                            <span>{item}</span>
                            {n === 7 ? (
                                <button onClick={() => change(i, qty[i] ? -1 : 1)}>
                                    {qty[i] ? 'Saved ✓' : 'Save'}
                                </button>
                            ) : (
                                <>
                                    <button
                                        aria-label={'Remove ' + item}
                                        onClick={() => change(i, -1)}
                                    >
                                        <Minus />
                                    </button>
                                    {qty[i]}
                                    <button aria-label={'Add ' + item} onClick={() => change(i, 1)}>
                                        <Plus />
                                    </button>
                                </>
                            )}
                        </div>
                    ))}
                    <strong>
                        {total} {n === 7 ? 'saved' : 'in basket'}
                    </strong>
                </>
            ) : (
                <>
                    <div className="tabs">
                        {items.map((s, i) => (
                            <button
                                key={s}
                                aria-pressed={i === v}
                                onClick={() => {
                                    set(i);
                                    toggle(false);
                                }}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                    {n === 5 ? (
                        <div>
                            {[42, 33, 25].map((num, i) => (
                                <div
                                    className="bar"
                                    key={i}
                                    style={{ opacity: i === v ? 1 : 0.45 }}
                                >
                                    <span style={{ width: num * 1.65 + '%' }} />
                                    {num}%
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="sample" style={{ background: p.color }}>
                            {n === 1 ? (
                                <>
                                    <Check /> Selected · {items[v]}
                                </>
                            ) : (
                                notes[n][v]
                            )}
                        </div>
                    )}
                </>
            )}
            <p>
                Illustration with sample data ·{' '}
                {n === 6
                    ? 'H splits horizontally, V vertically. × merges a pair.'
                    : 'Changes stay in this preview.'}
            </p>
        </div>
    );
}

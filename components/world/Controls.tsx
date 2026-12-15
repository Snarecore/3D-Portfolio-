import { useRef } from 'react';
import type { Commands } from '../engine';
import { bridges, isles, mapX, mapY } from './atlas';

export function Stick({ control }: { control: Commands }) {
    const pointer = useRef<number | null>(null);
    function steer(event: React.PointerEvent<HTMLButtonElement>) {
        if (event.pointerId !== pointer.current) return;
        const el = event.currentTarget,
            rect = el.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2,
            dz = event.clientY - rect.top - rect.height / 2;
        const length = Math.hypot(dx, dz),
            range = rect.width * 0.31;
        const scale = length < 5 ? 0 : 1 / Math.max(range, length);
        control.stick.x = dx * scale;
        control.stick.z = dz * scale;
        el.style.setProperty('--stick-x', control.stick.x * range + 'px');
        el.style.setProperty('--stick-y', control.stick.z * range + 'px');
    }
    return (
        <button
            aria-label="Movement joystick"
            className="island-stick"
            onPointerDown={(e) => {
                pointer.current = e.pointerId;
                e.currentTarget.setPointerCapture(e.pointerId);
                steer(e);
            }}
            onPointerMove={steer}
            onLostPointerCapture={(e) => {
                if (pointer.current !== e.pointerId) return;
                pointer.current = null;
                control.stick.x = control.stick.z = 0;
                e.currentTarget.style.removeProperty('--stick-x');
                e.currentTarget.style.removeProperty('--stick-y');
            }}
        >
            <i />
        </button>
    );
}

export function Chart() {
    return (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
            {bridges.map(([x, z, u, v], i) => (
                <line
                    key={i}
                    x1={mapX(x)}
                    y1={mapY(z)}
                    x2={mapX(u)}
                    y2={mapY(v)}
                    stroke="#995822"
                    strokeWidth="3"
                />
            ))}
            {isles.map((s) => (
                <ellipse
                    key={s.name}
                    cx={mapX(s.x)}
                    cy={mapY(s.z)}
                    rx={s.rx * 3.25}
                    ry={s.rz * 3.45}
                    fill="#bad476"
                    stroke="#ffe7b4"
                    strokeWidth="2"
                />
            ))}
            <path
                d="M33 52 Q50 61 66 51 M55 68 L50 56 L48 39"
                fill="none"
                stroke="#fff6d7"
                strokeWidth="1.8"
            />
            <text x="18" y="24" fontSize="8" fill="#15444d">
                N
            </text>
        </svg>
    );
}

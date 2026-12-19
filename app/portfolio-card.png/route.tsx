import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { name, profile } from '../../content';

export const dynamic = 'force-static';

export async function GET() {
    const island = await readFile(join(process.cwd(), 'public', 'island.png'));
    return new ImageResponse(
        <div
            style={{
                display: 'flex',
                width: '100%',
                height: '100%',
                alignItems: 'center',
                background: '#f8f7f1',
                color: '#192921',
                paddingLeft: 72,
            }}
        >
            <div style={{ display: 'flex', flexDirection: 'column', width: 570 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 36 }}>
                    <svg width="68" height="54" viewBox="0 0 42 32" fill="none">
                        <path
                            d="M2 27 12 6 21 23 30 6 40 27"
                            stroke="#192921"
                            strokeWidth="5"
                            strokeLinejoin="round"
                        />
                        <circle cx="21" cy="6" r="3" fill="#ec562a" />
                    </svg>
                    <span style={{ marginLeft: 20, fontSize: 24, letterSpacing: 4 }}>
                        PORTFOLIO
                    </span>
                </div>
                <div style={{ fontSize: 82, fontWeight: 700, lineHeight: 1.04, letterSpacing: -4 }}>
                    {name}
                </div>
                <div style={{ marginTop: 34, fontSize: 38, fontWeight: 700, color: '#c6421a' }}>
                    {profile.role}
                </div>
                <div style={{ marginTop: 8, color: '#55625b', fontSize: 29 }}>
                    {profile.location}
                </div>
            </div>
            <img
                alt=""
                src={`data:image/png;base64,${island.toString('base64')}`}
                width={624}
                height={545}
                style={{ position: 'absolute', right: -14, top: 42 }}
            />
        </div>,
        { width: 1200, height: 630 },
    );
}

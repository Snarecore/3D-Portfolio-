type Scene = 'market' | 'hospital' | 'coffee';

function Pine({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${size})`}>
            <path fill="#473934" d="M-4 0v-42h8V0z" />
            <path fill="#24534a" d="M0-119l-23 55h7l-15 28h10l-17 25h76L21-36h10L16-64h7z" />
            <path fill="#143e3a" d="M0-119v108h38L21-36h10L16-64h7z" />
        </g>
    );
}

function WindowPane({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect width="36" height="42" fill="#295356" />
            <path d="M0 0h36L0 38z" fill="#4b7372" />
            <path d="M18 0v42M0 19h36" stroke="#fff0c7" strokeWidth="3" />
            <path fill="#d19562" d="M-4 42h44v6H-4z" />
        </g>
    );
}

function Market() {
    return (
        <g>
            <path d="M334 129l45 21v102h-45z" fill="#ad583b" />
            <rect x="112" y="121" width="222" height="131" fill="#fce5ae" />
            <path d="M112 143h222v46H112z" fill="#e3a265" />
            <rect x="134" y="174" width="109" height="63" fill="#264448" />
            <path fill="#42605a" d="M139 181h91l-54 50h-37z" />
            <path d="M169 174v56m37-56v56" stroke="#eeb669" strokeWidth="4" />
            <path fill="#844431" d="M262 176h52v76h-52z" />
            <path fill="#264448" d="M268 181h40v41h-40z" />
            <circle cx="302" cy="231" r="3" fill="#ffca79" />
            <path fill="#893e2b" d="M100 232h149v24H100zM251 249h75v7h-75z" />
            {Array.from({ length: 13 }, (_, i) => (
                <circle
                    key={i}
                    cx={108 + i * 11}
                    cy={229 - (i % 2) * 4}
                    r="7"
                    fill={['#d1462d', '#ffa739', '#89983f'][i % 3]}
                />
            ))}
            <path d="M103 235h143v5H103z" fill="#cd7542" />
            <path fill="#693729" d="M106 105h236v32H106zM342 105l41 28v22l-41-18z" />
            <text
                x="224"
                y="126"
                fontSize="17"
                fill="#fff5d8"
                fontWeight="800"
                letterSpacing="3"
                textAnchor="middle"
            >
                BAZAARBOUND
            </text>
            <path fill="#a33525" d="M342 137l41 18v19h-22z" />
            {Array.from({ length: 11 }, (_, i) => (
                <g key={i}>
                    <path
                        d={`M${106 + i * 21.45} 137h21.6l${(i + 1) * 3.6 - 19} 30h-25.25z`}
                        fill={i % 2 ? '#fff2cc' : '#ef5132'}
                    />
                    <path
                        d={`M${87 + i * 25.05} 167h25.2v5a12.6 12 0 0 1-25.2 0z`}
                        fill={i % 2 ? '#ffd69f' : '#bd3927'}
                    />
                </g>
            ))}
            <path d="M123 105q0-39 25-39t25 39" stroke="#613729" strokeWidth="5" fill="none" />
            <path fill="#e9502e" d="M120 86h56l5 19h-66z" />
        </g>
    );
}

function Hospital() {
    return (
        <g>
            <path fill="#80b5aa" d="M105 155h275v99H105z" />
            <path fill="#fff9df" d="M88 151h280v103H88z" />
            <path fill="#127575" d="M80 143h296v14H80z" />
            {[107, 304].map((x) => (
                <g key={x}>
                    <WindowPane x={x} y={180} />
                    <path fill="#86b3a4" d={`M${x - 15} 231h61v8h-61z`} />
                </g>
            ))}
            <path fill="#add4bd" d="M265 86h37v168h-37z" />
            <rect x="159" y="84" width="126" height="170" fill="#fffcec" />
            <path fill="#21555a" d="M185 199h74v55h-74z" />
            <path fill="#407577" d="M189 204h64l-49 46h-15z" />
            <path d="M222 201v53m-37-37h74" stroke="#e8e6bd" strokeWidth="3" />
            <path fill="#a8bda9" d="M177 196h91v8h-91zM172 252h101v6H172z" />
            <path fill="#157878" d="M172 186h101v13H172zM147 73h162v17H147z" />
            <path fill="#ed523c" d="M212 101h20v18h18v20h-18v18h-20v-18h-18v-20h18z" />
            <text
                x="222"
                y="177"
                fontWeight="900"
                fontSize="12.5"
                letterSpacing="1"
                textAnchor="middle"
                fill="#17515a"
            >
                DELTA HOSPITAL
            </text>
            <path stroke="#285458" strokeWidth="3" d="M268 74V33" />
            <path fill="#f35e3b" d="M269 34l36 10-36 10z" />
        </g>
    );
}

function Coffee() {
    return (
        <g>
            <path d="M292 112V68h28v60" fill="#83412d" />
            <path d="M288 68h36v10h-36z" fill="#523027" />
            <path
                d="M303 57q-12-14 4-25t2-26"
                stroke="#fff4d0"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
                opacity=".7"
            />
            <path fill="#75432e" d="M141 159h228v95H141z" />
            <path fill="#bb6839" d="M120 254V157l94-76 94 76v97z" />
            {Array.from({ length: 7 }, (_, i) => (
                <path key={i} stroke="#995130" strokeWidth="3" d={`M120 ${165 + i * 13}h188`} />
            ))}
            <path fill="#462e29" d="M94 163L214 61l118 102h-28l-90-76-91 76z" />
            <path fill="#9e3523" d="M214 61h80l98 102h-61z" />
            <path fill="#ef542b" d="M94 155L214 53h80l98 102h-61L214 67l-106 93z" />
            <path stroke="#f37740" strokeWidth="4" d="M241 63l101 89m-80-89 99 89m-77-89 98 89" />
            <WindowPane x={139} y={182} />
            <WindowPane x={253} y={182} />
            <path fill="#402c26" d="M190 177h48v77h-48z" />
            <path fill="#ffca72" d="M197 184h34v35h-34zM143 185h11v13h-11zm114 0h11v13h-11z" />
            <circle cx="229" cy="229" r="3" fill="#ffbd63" />
            <rect x="143" y="137" width="142" height="30" rx="3" fill="#472a21" />
            <text
                x="214"
                y="158"
                fill="#fff4ce"
                fontWeight="900"
                fontSize="17"
                letterSpacing="2"
                textAnchor="middle"
            >
                NORTH END
            </text>
            <path
                d="M199 106h29v4c16-4 14 15-3 12q-14 15-26-3zm-3 24h35"
                stroke="#fff4ca"
                strokeWidth="3"
                fill="none"
            />
        </g>
    );
}

export function Postcard({ scene }: { scene: Scene }) {
    const [sky, mountain, hill, grass] = {
        market: ['#ffb584', '#ed8f60', '#bd7645', '#e7a05e'],
        hospital: ['#98d9de', '#7bbfc0', '#549e96', '#98c57e'],
        coffee: ['#f8d695', '#d89860', '#926144', '#c58b4c'],
    }[scene];
    return (
        <svg className="landscape" viewBox="0 0 480 320" aria-hidden="true">
            <path fill={sky} d="M0 0h480v320H0z" />
            <circle fill="#fff2bc" cx={scene === 'hospital' ? 105 : 359} cy="85" r="42" />
            <g fill="#fff6de" opacity=".8">
                <path d="M-8 91h121q-1-13-19-12c-3-24-41-31-51-5Q18 67 16 84H-8z" />
                <path d="M343 117h160V94q-10-25-39-13c-14-21-43-6-43 10q-33-5-34 15-36-1-44 11" />
            </g>
            <path d="M0 164l74-42 84 56 112-74 81 64 105-52 24 20v157H0z" fill={mountain} />
            <path d="M0 168q76-5 191 52l178-38 111-33v126H0z" fill={hill} />
            <path d="M0 221q215 32 480-3v102H0z" fill={grass} />
            <path d="M0 257q239-17 480 5v58H0z" fill="#253a34" opacity=".13" />
            <path d="M234 249h39q-71 24 38 71H165q-45-43 69-71z" fill="#ffdea6" />
            <path
                d="M120 62q8-1 14 7 4-10 13-12m4-18q6-1 10 5 4-7 11-8m-75 5q5-1 10 5 4-8 11-9"
                stroke="#294343"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
            />
            <Pine x={406} y={239} size={1.25} />
            <Pine x={64} y={251} size={1.05} />
            <Pine x={90} y={249} size={0.72} />
            <path d="M86 262l-54-9 78-10h241l70 15z" fill="#1c342b" opacity=".32" />
            {scene === 'market' ? <Market /> : scene === 'hospital' ? <Hospital /> : <Coffee />}
            <Pine x={443} y={278} size={1.72} />
            <Pine x={390} y={272} size={0.8} />
            <Pine x={18} y={284} size={1.48} />
            <path d="M0 275q78-26 126 45H0zm312 45q118-85 168-50v50z" fill="#123f37" />
            <path
                d="M40 298l-5-15m5 15 8-10m340 16-8-11m8 11 5-15m34-4 3-12m0 12 9-9"
                stroke="#f9c667"
                strokeWidth="4"
            />
        </svg>
    );
}

export function Postmark() {
    return (
        <svg viewBox="0 0 130 100" aria-hidden="true" className="postmark">
            <g stroke="currentColor" fill="none" strokeWidth="2.5">
                <circle cx="79" cy="50" r="46" />
                <circle cx="79" cy="50" r="40" strokeDasharray="2 4" />
                {[31, 42, 53].map((y) => (
                    <path key={y} d={`M0 ${y}q13-9 25 0t25 0`} />
                ))}
                <path d="M64 70h30l-6-31H70zM65 39h28m-22-1V26h16v12M65 26l14-9 14 9zM56 76h46" />
            </g>
            <path fill="currentColor" d="M67 55l22-9 2 10-26 10z" />
        </svg>
    );
}

'use client';
import { preferences } from './preferences';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    RotateCcw,
    Camera,
    Sun,
    Moon,
    Sunset,
    Clock,
    Download,
    Map as MapIcon,
    Footprints,
    Volume2,
    VolumeX,
    X,
    Plane,
    Flag,
    Plus,
    Minus,
    Home,
    Mouse,
    Compass,
    ArrowUp,
    Check,
    Settings2,
    Box,
    Navigation,
    Menu,
    Move3D,
    Maximize2,
} from 'lucide-react';
import { CVPreview } from './CV';
import { Chart, Stick } from './world/Controls';
import {
    stops,
    detail,
    slug,
    secret,
    treasureIndex,
    isCharacter,
    allBadges,
    rides,
    skies,
    mapX,
    mapY,
    tokens,
    type Ride,
    type Sky,
} from './world/atlas';
import { createSoundscape } from './world/sound';
import { cvBoard, projects, pages } from '../content';
import type { Commands, Flight, Mode } from './engine';
import { Destination } from './world/Destination';

const blank = { time: 0, rings: 0, direction: 0, distance: 0 };
const dirs = ['arrowup', 'arrowleft', 'arrowdown', 'arrowright'];
export default function World({ full = false }: { full?: boolean }) {
    const host = useRef<HTMLDivElement>(null);
    const cmd = useRef<Commands>({
        mode: 'overview',
        selected: -1,
        paused: false,
        reduce: false,
        reset: 0,
        zoom: 0,
        target: -1,
        keys: new Set(),
        stick: { x: 0, z: 0 },
        sky: 'Auto',
        ride: 'Walk',
        found: 0,
        unlocked: false,
        photo: false,
        capture: false,
    });
    const [mode, setMode] = useState<Mode>('overview'),
        [selected, setSelected] = useState(-1),
        [near, setNear] = useState(-1);
    const [menu, setMenu] = useState(false),
        [help, setHelp] = useState(false),
        [ready, setReady] = useState(false),
        [error, setError] = useState(false);
    const [sky, setSky] = useState<Sky>('Auto');
    const [ride, setRide] = useState<Ride>('Walk');
    const [photo, setPhoto] = useState(false);
    const [music, setMusic] = useState(true);
    const [found, setFound] = useState(0);
    const [unlocked, setUnlocked] = useState(false);
    const [notice, setNotice] = useState('');
    const [area, setArea] = useState('');
    const soundscape = useRef<ReturnType<typeof createSoundscape> | null>(null);
    const playMusic = useRef(true);
    const [cvOpen, setCvOpen] = useState(false);
    const [sound, setSound] = useState(false),
        [volume, setVolume] = useState(0.45),
        [reduce, setReduce] = useState(false);
    const [seen, setSeen] = useState<number[]>([]),
        [best, setBest] = useState(0),
        [score, setScore] = useState<Flight>(blank),
        [finish, setFinish] = useState(false);
    const audio = useRef<AudioContext | null>(null),
        prev = useRef<Mode>('overview'),
        rings = useRef(0);
    const panel = useRef<HTMLDivElement>(null),
        soundLevel = useRef(0);
    const SkyIcon = { Auto: Clock, Morning: Sun, Sunset, Night: Moon }[sky];
    function lighting(value: Sky) {
        setSky(value);
        cmd.current.sky = value;
        preferences.setItem('island-sky', value);
    }
    function transport(value: Ride) {
        setRide(value);
        cmd.current.ride = value;
    }
    function photography(value: boolean) {
        cmd.current.photo = value;
        setPhoto(value);
        cmd.current.keys.clear();
        cmd.current.stick.x = cmd.current.stick.z = 0;
    }
    useEffect(() => {
        if (!notice) return;
        const timeout = setTimeout(() => setNotice(''), 3000);
        return () => clearTimeout(timeout);
    }, [notice]);
    function beep(freq: number, force = false) {
        if (!soundLevel.current && !force) return;
        try {
            const ctx = audio.current ?? (audio.current = new AudioContext());
            if (ctx.state === 'suspended') void ctx.resume();
            const oscillator = ctx.createOscillator(),
                gain = ctx.createGain();
            oscillator.frequency.value = freq;
            oscillator.connect(gain);
            gain.connect(ctx.destination);
            gain.gain.setValueAtTime((force ? volume : soundLevel.current) * 0.21, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
            oscillator.start();
            oscillator.stop(ctx.currentTime + 0.36);
        } catch {}
    }
    function visit(i: number) {
        if (i === secret && !cmd.current.unlocked) return;
        if (i === treasureIndex) {
            setUnlocked(true);
            cmd.current.unlocked = true;
            preferences.setItem('island-key', 'yes');
        }
        if (stops[i] === cvBoard) {
            setCvOpen(true);
            return;
        }
        setSelected(i);
        cmd.current.selected = i;
        setMenu(false);
        setHelp(false);
        if (i >= 0) {
            beep(460 + i * 22);
            if (i < projects.length) setSeen((old) => (old.includes(i) ? old : [...old, i]));
        }
        if (full) history.replaceState(null, '', i < 0 ? '/world' : '/world?project=' + slug(i));
    }
    function change(m: Mode, target = -1) {
        const ctl = cmd.current;
        if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
        if (m === 'map') prev.current = ctl.mode;
        visit(-1);
        setMode(m);
        setNear(-1);
        ctl.mode = m;
        ctl.target = target;
        ctl.keys.clear();
        ctl.stick.x = ctl.stick.z = 0;
        if (target >= 0 || m === 'race' || m === 'fly' || m === 'overview') transport('Walk');
        ctl.reset++;
        setFinish(false);
        setScore(blank);
        rings.current = 0;
        beep(580);
    }
    function toggleMap() {
        change(mode === 'map' ? prev.current : 'map');
    }
    useEffect(() => {
        const c = cmd.current;
        c.reduce = reduce;
        c.paused = cvOpen || menu || help || finish || selected >= 0;
        soundLevel.current = sound ? volume : 0;
        if (c.paused) {
            c.keys.clear();
            c.stick.x = c.stick.z = 0;
        }
        if (menu || help || selected >= 0 || finish) panel.current?.focus({ preventScroll: true });
    }, [cvOpen, menu, help, finish, selected, reduce, sound, volume]);
    useEffect(() => {
        let active = true,
            stop: (() => void) | undefined;
        setReduce(
            preferences.getItem('motion') === 'reduced' ||
                (preferences.getItem('motion') === null &&
                    matchMedia('(prefers-reduced-motion: reduce)').matches),
        );
        if (full) {
            const skySetting =
                skies.find((value) => value === preferences.getItem('island-sky')) ?? 'Auto';
            cmd.current.sky = skySetting;
            setSky(skySetting);
            cmd.current.unlocked = preferences.getItem('island-key') === 'yes';
            setUnlocked(cmd.current.unlocked);
            cmd.current.found = Number(preferences.getItem('island-badges')) & allBadges;
            setFound(cmd.current.found);
            setBest(Number(preferences.getItem('island-best')) || 0);
            try {
                setSeen(
                    JSON.parse(preferences.getItem('island-stamps') || '[]').filter(
                        (x: number) => projects[x],
                    ),
                );
            } catch {}
            const query = new URLSearchParams(location.search).get('project');
            const n = stops.findIndex((_, i) => slug(i) === query);
            if (n >= 0) visit(n);
        }
        function visibility() {
            const ctx = audio.current;
            if (!ctx) return;
            if (document.hidden) void ctx.suspend();
            else if (soundLevel.current) void ctx.resume();
        }
        document.addEventListener('visibilitychange', visibility);
        const root = host.current!;
        function fallback() {
            if (active) setError(true);
        }
        root.addEventListener('webglcontextlost', fallback, true);
        import('./engine')
            .then(({ startEngine }) => {
                if (!active) return;
                stop = startEngine(root, full, cmd.current, {
                    ready: () => setReady(true),
                    near: setNear,
                    place: (name) => {
                        setArea(name);
                        setNotice(name);
                    },
                    collect: (mask, name) => {
                        setFound(mask);
                        preferences.setItem('island-badges', String(mask));
                        beep(860);
                        setNotice(
                            mask === allBadges
                                ? 'All three badges collected'
                                : name + ' badge collected',
                        );
                    },
                    sound: (speed, surface) =>
                        soundscape.current?.(soundLevel.current, speed, surface, playMusic.current),
                    race: (s, done) => {
                        setScore(s);
                        if (s.rings > rings.current) {
                            beep(520 + s.rings * 86);
                            rings.current = s.rings;
                        }
                        if (done) {
                            setFinish(true);
                            cmd.current.paused = true;
                            const record = Math.min(
                                Number(preferences.getItem('island-best')) || Infinity,
                                s.time,
                            );
                            preferences.setItem('island-best', String(record));
                            setBest(record);
                        }
                    },
                });
            })
            .catch((e) => {
                console.warn('3D view unavailable', e);
                fallback();
            });
        return () => {
            active = false;
            document.removeEventListener('visibilitychange', visibility);
            root.removeEventListener('webglcontextlost', fallback, true);
            stop?.();
            void audio.current?.close();
            audio.current = null;
            soundscape.current = null;
        };
    }, [full]);
    useEffect(() => {
        if (full && seen.length) preferences.setItem('island-stamps', JSON.stringify(seen));
        if (full && seen.length === projects.length && !preferences.getItem('island-explorer')) {
            preferences.setItem('island-explorer', 'yes');
            setNotice('Achievement unlocked · Island explorer');
        }
    }, [seen, full]);
    useEffect(() => {
        if (!full) return;
        const c = cmd.current;
        function key(e: KeyboardEvent) {
            if (cvOpen || e.altKey || e.metaKey || e.ctrlKey) return;
            const k = e.key.toLowerCase();
            if (c.photo) {
                if (e.repeat) return;
                if (k === 'escape' || k === 'p') photography(false);
                if (k === 'enter' && !(e.target instanceof HTMLButtonElement)) c.capture = true;
                return;
            }
            if (k === 'tab' && c.paused && panel.current) {
                const nodes = Array.from(
                    panel.current.querySelectorAll<HTMLElement>(
                        'a,button,input,select,[tabindex="0"]',
                    ),
                );
                const first = nodes[0],
                    last = nodes[nodes.length - 1];
                if (
                    e.shiftKey &&
                    (document.activeElement === first || document.activeElement === panel.current)
                ) {
                    e.preventDefault();
                    last?.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first?.focus();
                }
            }
            if (k === 'escape') {
                if (menu) setMenu(false);
                else if (help) setHelp(false);
                else if (selected >= 0) visit(-1);
                else if (mode === 'map') toggleMap();
                else if (mode === 'race') change('walk');
                else if (mode !== 'overview') change('overview');
                else setMenu(true);
                return;
            }
            if (c.paused || e.target instanceof HTMLInputElement || !ready || error) return;
            if (k === ' ' || dirs.includes(k)) {
                if (
                    k === ' ' &&
                    e.target instanceof HTMLButtonElement &&
                    e.target.matches(':focus-visible')
                )
                    return;
                e.preventDefault();
            }
            c.keys.add(k);
            if (e.repeat) return;
            if (k === 'p' && mode !== 'race') photography(true);
            if (k === 'v' && mode === 'walk')
                transport(rides[(rides.indexOf(c.ride) + 1) % rides.length]);
            if (k === 'm' && mode !== 'race') toggleMap();
            if (k === 'f' && mode !== 'race') change(mode === 'fly' ? 'walk' : 'fly');
            if (k === 'e' && near >= 0 && mode === 'walk') visit(near);
            if (
                k === 'enter' &&
                !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)
            ) {
                if (mode === 'overview') change('walk');
                else if (near >= 0 && mode === 'walk') visit(near);
            }
            if (/^[0-9]$/.test(k) && mode !== 'race') visit(k === '0' ? 9 : +k - 1);
        }
        const release = (e: KeyboardEvent) => c.keys.delete(e.key.toLowerCase()),
            blur = () => {
                c.keys.clear();
                c.stick.x = c.stick.z = 0;
            };
        window.addEventListener('keydown', key);
        window.addEventListener('keyup', release);
        window.addEventListener('blur', blur);
        return () => {
            window.removeEventListener('keydown', key);
            window.removeEventListener('keyup', release);
            window.removeEventListener('blur', blur);
        };
    }, [cvOpen, full, mode, near, menu, help, selected, finish, ready, error]);
    const race = mode === 'race',
        moving = mode === 'walk' || mode === 'fly' || race;
    const map = mode === 'map';
    const paused = selected >= 0 || menu || help || finish;
    const toggleSound = () => {
        if (!sound) {
            beep(650, true);
            if (audio.current && !soundscape.current)
                soundscape.current = createSoundscape(audio.current);
        }
        setSound(!sound);
    };
    function hold(k: string) {
        return {
            onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                cmd.current.keys.add(k);
            },
            onLostPointerCapture: () => {
                cmd.current.keys.delete(k);
            },
            onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
        };
    }
    return (
        <div className={full ? 'world' + (photo ? ' photo-mode' : '') : 'mini-world'}>
            {cvOpen && <CVPreview onClose={() => setCvOpen(false)} />}
            <div
                className={
                    'scene ' +
                    (ready && !error ? 'ready ' : '') +
                    (!moving && !paused && full ? 'show-pins ' : '') +
                    (map ? 'map ' : '')
                }
                ref={host}
                aria-label="Interactive island"
            >
                {stops.map((s, i) =>
                    full ? (
                        <button
                            hidden={
                                (i === secret && !unlocked) ||
                                i === treasureIndex ||
                                (!map && isCharacter(i))
                            }
                            disabled={i === secret && !unlocked}
                            key={i}
                            data-pin={i}
                            className={
                                'pin ' +
                                (seen.includes(i) ? 'visited' : '') +
                                (detail(i) ? ' destination' : '')
                            }
                            onClick={() => visit(i)}
                            aria-label={s.title}
                        >
                            {detail(i) ? (
                                detail(i).icon
                            ) : s === cvBoard ? (
                                'CV'
                            ) : i === projects.length ? (
                                <Flag size={15} />
                            ) : seen.includes(i) ? (
                                <Check size={16} />
                            ) : (
                                i + 1
                            )}
                            <span>{s.title}</span>
                        </button>
                    ) : s === cvBoard || detail(i) ? null : (
                        <Link
                            href={projects[i] ? '/projects/' + projects[i].slug : '/contact'}
                            className="point"
                            aria-label={s.title}
                            data-pin={i}
                            key={i}
                        >
                            <span>{s.title}</span>
                        </Link>
                    ),
                )}
                {full && (
                    <div className={'minimap ' + (moving && !paused ? 'visible' : '')}>
                        <Chart />
                        <i data-you />
                        {stops.map((s, i) => (
                            <button
                                aria-label={'Visit ' + s.title}
                                key={i}
                                hidden={i === treasureIndex || (i === secret && !unlocked)}
                                style={{ left: mapX(s.x) + '%', top: mapY(s.z) + '%' }}
                                onClick={() => {
                                    if (!race) visit(i);
                                }}
                                disabled={race}
                            />
                        ))}
                    </div>
                )}
            </div>
            {!ready && !error && (
                <div className="scene-loader">
                    <img src="/island.png" alt="Island preview" />
                    <span>Loading island…</span>
                </div>
            )}
            {error && (
                <div className="fallback">
                    <img
                        src="/island.png"
                        alt="The island with its lighthouse, market and hillside cabins"
                    />
                    {full && (
                        <div>
                            <p>3D is unavailable on this device.</p>
                            <Link className="btn" href="/projects">
                                Browse all projects
                            </Link>
                        </div>
                    )}
                </div>
            )}
            {!full ? (
                <>
                    {ready && !error && (
                        <div className="drag-hint">
                            <Move3D size={16} /> Drag to rotate <b />
                            <Link aria-label="Open full island" href="/world">
                                Explore in 3D <Maximize2 size={15} />
                            </Link>
                        </div>
                    )}
                </>
            ) : (
                <>
                    {photo && (
                        <div className="photo-tools">
                            <button className="btn" onClick={() => (cmd.current.capture = true)}>
                                <Download /> Save photo
                            </button>
                            <button
                                className="glass"
                                aria-label="Exit photo mode"
                                onClick={() => photography(false)}
                            >
                                <X />
                            </button>
                        </div>
                    )}
                    {notice &&
                        !paused &&
                        !photo &&
                        (moving || notice.startsWith('Achievement')) &&
                        !race && (
                            <div key={notice} className="island-notice" role="status">
                                {notice}
                            </div>
                        )}
                    <div className="world-top">
                        <Link className="glass" href="/" aria-label="Home">
                            <Home />
                        </Link>
                        <button
                            className="glass"
                            aria-label="World menu"
                            onClick={() => {
                                visit(-1);
                                setMenu(true);
                            }}
                        >
                            <Menu />
                        </button>
                        <div className="grow" />
                        {!race && (
                            <button
                                className="glass"
                                aria-label="Photo mode"
                                onClick={() => photography(true)}
                            >
                                <Camera />
                            </button>
                        )}
                        <button
                            className="glass"
                            aria-label={'Sky: ' + sky}
                            title={'Sky: ' + sky}
                            onClick={() => {
                                const next = skies[(skies.indexOf(sky) + 1) % skies.length];
                                lighting(next);
                            }}
                        >
                            <SkyIcon />
                        </button>
                        {!race && (
                            <button
                                className="glass"
                                onClick={toggleMap}
                                aria-label={map ? 'Leave map' : 'Map'}
                            >
                                {map ? <X /> : <MapIcon />}
                            </button>
                        )}
                        <button
                            className="glass"
                            aria-label="Toggle sound"
                            aria-pressed={sound}
                            onClick={toggleSound}
                        >
                            {sound ? <Volume2 /> : <VolumeX />}
                        </button>
                        <button
                            className="glass"
                            aria-label="Settings and controls"
                            onClick={() => {
                                visit(-1);
                                setHelp(true);
                            }}
                        >
                            <Settings2 />
                        </button>
                    </div>
                    {!error && !paused && (
                        <>
                            {!moving && (
                                <div className="world-heading">
                                    <small>MAJBA’S ARCHIPELAGO</small>
                                    <strong>{map ? 'Island map' : 'Explore my work'}</strong>
                                    <span>
                                        {' '}
                                        {seen.length === projects.length
                                            ? '★ Island explorer'
                                            : seen.length +
                                              ' / ' +
                                              projects.length +
                                              ' projects visited'}
                                    </span>
                                </div>
                            )}
                            {!race && !map && (
                                <div className="zoom">
                                    <button
                                        className="glass"
                                        aria-label="Zoom in"
                                        onClick={() => cmd.current.zoom++}
                                    >
                                        <Plus />
                                    </button>
                                    <button
                                        className="glass"
                                        aria-label="Zoom out"
                                        onClick={() => cmd.current.zoom--}
                                    >
                                        <Minus />
                                    </button>
                                    <button
                                        className="glass"
                                        aria-label="Reset camera"
                                        onClick={() => change(mode)}
                                    >
                                        <RotateCcw />
                                    </button>
                                </div>
                            )}
                            {ready && (
                                <div className="world-bottom">
                                    {race ? (
                                        <>
                                            <div className="race-info">
                                                <Navigation
                                                    size={18}
                                                    style={{
                                                        transform:
                                                            'rotate(' +
                                                            (score.direction - 0.785) +
                                                            'rad)',
                                                    }}
                                                />
                                                {score.distance.toFixed(1)} m · {score.rings}/6
                                                rings · {score.time.toFixed(1)} s
                                            </div>
                                            <button className="btn" onClick={() => change('walk')}>
                                                Stop flight
                                            </button>
                                        </>
                                    ) : map ? (
                                        <div className="map-list">
                                            {stops.map((s, i) =>
                                                i === treasureIndex ||
                                                (i === secret && !unlocked) ? null : (
                                                    <button onClick={() => visit(i)} key={i}>
                                                        {detail(i)
                                                            ? detail(i).icon
                                                            : s === cvBoard
                                                              ? ''
                                                              : i === projects.length
                                                                ? '⚑'
                                                                : i + 1}{' '}
                                                        {s.title}
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    ) : (
                                        <>
                                            {mode === 'walk' && (
                                                <div
                                                    className="ride-picker"
                                                    role="group"
                                                    aria-label="Transport"
                                                >
                                                    {rides.map((r) => (
                                                        <button
                                                            key={r}
                                                            aria-pressed={ride === r}
                                                            onClick={() => transport(r)}
                                                        >
                                                            {r}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            {mode === 'walk' && near >= 0 && (
                                                <button
                                                    className="btn primary"
                                                    onClick={() => visit(near)}
                                                >
                                                    {stops[near].title} <kbd>E</kbd>
                                                </button>
                                            )}
                                            <div className="flex flex-wrap justify-center gap-2">
                                                <button
                                                    className="btn primary"
                                                    onClick={() =>
                                                        change(moving ? 'overview' : 'walk')
                                                    }
                                                >
                                                    {moving ? (
                                                        <>
                                                            <Box />
                                                            Overview
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Footprints />
                                                            Walk the island
                                                        </>
                                                    )}
                                                </button>
                                                {moving && (
                                                    <button
                                                        className="btn"
                                                        onClick={() =>
                                                            change(mode === 'fly' ? 'walk' : 'fly')
                                                        }
                                                    >
                                                        <Plane />
                                                        {mode === 'fly' ? 'Land' : 'Fly'}
                                                    </button>
                                                )}
                                                <button
                                                    className="btn"
                                                    onClick={() => change('race')}
                                                >
                                                    <Flag />
                                                    Ring run
                                                </button>
                                            </div>
                                        </>
                                    )}
                                    <p>
                                        {map ? (
                                            'Choose a destination'
                                        ) : moving ? (
                                            race ? (
                                                'Fly through all 6 rings · WASD to steer · Shift to boost'
                                            ) : (
                                                'WASD to move · Space to jump · F to fly · E to open · M for map'
                                            )
                                        ) : (
                                            <>
                                                Drag to rotate ·{' '}
                                                <span className="desktop-help">
                                                    Scroll to zoom · Select a pin or press 1–9 or 0
                                                </span>
                                                <span className="mobile-help">
                                                    Tap a pin to open a project
                                                </span>
                                            </>
                                        )}
                                    </p>
                                </div>
                            )}
                            {moving && (
                                <div className="touch-pad">
                                    <Stick control={cmd.current} />
                                    <button className="glass boost" {...hold('shift')}>
                                        Boost
                                    </button>
                                    {mode === 'walk' && ride === 'Walk' && (
                                        <button aria-label="Jump" className="glass" {...hold(' ')}>
                                            <ArrowUp />
                                        </button>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                    {paused && (
                        <div
                            className={'veil ' + (selected >= 0 ? 'aside' : '')}
                            onClick={() => {
                                if (finish) change('walk');
                                else {
                                    visit(-1);
                                    setHelp(false);
                                    setMenu(false);
                                }
                            }}
                        >
                            <div
                                className="world-panel"
                                role="dialog"
                                aria-modal="true"
                                tabIndex={-1}
                                aria-label={stops[selected]?.title ?? 'Island controls'}
                                ref={panel}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    className="close"
                                    aria-label="Close"
                                    onClick={() => {
                                        if (finish) change('walk');
                                        else {
                                            visit(-1);
                                            setHelp(false);
                                            setMenu(false);
                                        }
                                    }}
                                >
                                    <X />
                                </button>
                                {selected >= 0 ? (
                                    <Destination
                                        key={selected}
                                        index={selected}
                                        visit={visit}
                                        fly={() => change('walk', selected)}
                                        seen={seen}
                                    />
                                ) : finish ? (
                                    <>
                                        <small>6 / 6 RINGS</small>
                                        <h2>Flight complete</h2>
                                        <p>
                                            {score.time.toFixed(2)} seconds · Best {best.toFixed(2)}{' '}
                                            s
                                        </p>
                                        <button
                                            className="btn primary"
                                            onClick={() => change('race')}
                                        >
                                            Fly again
                                        </button>{' '}
                                        <button className="btn" onClick={() => change('overview')}>
                                            Island
                                        </button>
                                    </>
                                ) : menu ? (
                                    <>
                                        <small>Portfolio</small>
                                        <h2>Majba’s island</h2>
                                        {pages.map((x) => (
                                            <Link href={'/' + x} key={x} className="world-link">
                                                {x}
                                                <ArrowUpRight />
                                            </Link>
                                        ))}
                                        <button
                                            className="world-link"
                                            onClick={() => {
                                                setMenu(false);
                                                setHelp(true);
                                            }}
                                        >
                                            Controls & settings <Settings2 />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <small>Island guide</small>
                                        <h2>Controls</h2>
                                        <label>
                                            Sky
                                            <select
                                                value={sky}
                                                onChange={(e) => lighting(e.target.value as Sky)}
                                            >
                                                {skies.map((x) => (
                                                    <option key={x}>{x}</option>
                                                ))}
                                            </select>
                                        </label>
                                        <p>
                                            {area || 'Main Island'} ·{' '}
                                            {seen.length === projects.length
                                                ? '★ Island explorer'
                                                : seen.length +
                                                  ' / ' +
                                                  projects.length +
                                                  ' projects'}
                                        </p>
                                        <div className="tags">
                                            {tokens.map((token, i) => (
                                                <span key={token.name}>
                                                    {found & (1 << i) ? '✓' : '○'} {token.name}
                                                </span>
                                            ))}
                                        </div>
                                        <p>
                                            Walk through the three badges. Ask Mira near the pier
                                            for a treasure clue. Use V to change transport, P for
                                            photo mode and Enter to save a photo.
                                        </p>
                                        <label>
                                            Background music
                                            <input
                                                type="checkbox"
                                                checked={music}
                                                onChange={(e) => {
                                                    setMusic(e.target.checked);
                                                    playMusic.current = e.target.checked;
                                                }}
                                            />
                                        </label>
                                        <p>
                                            <Mouse className="inline" size={18} /> Drag to turn the
                                            camera. Scroll or use + and − to zoom. Select any
                                            numbered pin to open a project.
                                        </p>
                                        <p>
                                            Walk with WASD or the arrows. Use Shift to run, Space to
                                            jump, F to fly or land and E to enter. M opens the map.
                                            Press Esc to return.
                                        </p>
                                        <p>
                                            In Ring run, follow the arrow through six gold rings.
                                            Drag the joystick on touch screens.
                                        </p>
                                        <label>
                                            Sound effects{' '}
                                            <input
                                                type="checkbox"
                                                checked={sound}
                                                onChange={toggleSound}
                                            />
                                        </label>
                                        <label>
                                            Volume{' '}
                                            <input
                                                type="range"
                                                min="0"
                                                max="1"
                                                step=".05"
                                                value={volume}
                                                onChange={(e) => setVolume(+e.target.value)}
                                            />
                                        </label>
                                        <label>
                                            Reduce motion{' '}
                                            <input
                                                type="checkbox"
                                                checked={reduce}
                                                onChange={(e) => {
                                                    setReduce(e.target.checked);
                                                    preferences.setItem(
                                                        'motion',
                                                        e.target.checked ? 'reduced' : 'normal',
                                                    );
                                                }}
                                            />
                                        </label>
                                        <p>
                                            Best flight ·{' '}
                                            {best ? best.toFixed(2) + ' s' : 'No completed runs'}
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

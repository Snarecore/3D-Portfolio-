import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowUpRight,
    ArrowRight,
    ArrowLeft,
    MapPin,
    Download,
    Box,
    ArrowDownRight,
    Plus,
    Mail,
    Phone,
    Layers,
    MoveRight,
    ChevronRight,
} from 'lucide-react';
import {
    pages,
    profile,
    projects,
    work,
    skills,
    filters,
    slugRoutes,
    name,
    Project,
} from '../../content';
import { Nav, Logo, Clock, CopyEmail } from '../../components/Navigation';
import World from '../../components/World';
import Arrival from '../../components/Arrival';
import { Demo, Gallery } from '../../components/Demo';
type Props = { params: Promise<{ route?: string[] }> };
export function generateStaticParams() {
    return ['', ...slugRoutes].map((path) => ({ route: path ? path.split('/') : [] }));
}
export const dynamicParams = false;
export async function generateMetadata({ params }: Props) {
    const path = (await params).route || [];
    const project = projects.find((p) => p.slug === path[1]);
    return path.length
        ? {
              title:
                  project?.title ||
                  (path[0] === 'world' ? '3D World' : path[0][0].toUpperCase() + path[0].slice(1)),
              description: project?.description || profile.bio,
          }
        : {};
}
function CV() {
    return (
        <a
            className="btn outline-btn"
            href={profile.resume}
            download="Kazi-Ziaur-Rahman-Majba-CV.pdf"
        >
            <Download />
            Download CV
        </a>
    );
}
function Cards({ items }: { items: Project[] }) {
    return (
        <div className="cards">
            {items.map((p) => (
                <Link href={'/projects/' + p.slug} className="card" key={p.slug}>
                    <div className="art" style={{ background: p.color }}>
                        <div className="art-lines" />
                        <div className="art-logo">
                            <img src={p.image} alt="" />
                        </div>
                        <span>{('0' + (p.index + 1)).slice(-2)}</span>
                    </div>
                    <div className="flex justify-between gap-4 items-center">
                        <h3>{p.title}</h3>
                        <ArrowUpRight />
                    </div>
                    <p>
                        {p.tag} · {p.tech.slice(0, 2).join(' / ')}
                    </p>
                </Link>
            ))}
        </div>
    );
}
function Home() {
    return (
        <>
            <section className="hero">
                <div className="contours" />
                <div className="container-x hero-layout">
                    <div className="intro">
                        <div className="eyebrow">
                            <i />
                            {profile.role}
                        </div>
                        <h1>
                            Kazi Ziaur
                            <br />
                            Rahman <em>Majba</em>
                            <span>.</span>
                        </h1>
                        <p>{profile.bio}</p>
                        <div className="buttons">
                            <Link className="btn primary" href="/world">
                                <Box />
                                Explore in 3D
                                <ArrowUpRight />
                            </Link>
                            <Link className="btn outline-btn" href="/projects">
                                View projects <ArrowDownRight />
                            </Link>
                        </div>
                        <div className="location">
                            <MapPin size={16} />
                            {profile.location}
                            <b />
                            <Clock />
                        </div>
                    </div>
                    <div className="island-wrap">
                        <World />
                    </div>
                </div>
            </section>
            <section className="container-x section" id="work">
                <div className="section-heading">
                    <h2>
                        Selected work<span>.</span>
                    </h2>
                    <Link className="text-link" href="/projects">
                        All projects (9) <ArrowRight />
                    </Link>
                </div>
                <Cards items={projects.slice(0, 3)} />
            </section>
            <section className="container-x home-bio">
                <img src="/majba.png" alt={name} />
                <div>
                    <small>About me</small>
                    <h2>
                        From mentoring students to building web apps<span>.</span>
                    </h2>
                    <p>
                        I’ve taught web development, built healthcare tools and worked on e-commerce
                        platforms. I like turning a designer’s first sketch into an interface that
                        works on a phone as well as a desktop.
                    </p>
                    <Link className="text-link" href="/about">
                        Read my story <ArrowRight />
                    </Link>
                </div>
            </section>
            <section className="container-x section">
                <div className="section-heading">
                    <h2>
                        Experience<span>.</span>
                    </h2>
                    <CV />
                </div>
                <Timeline />
            </section>
            <section className="container-x cta">
                <small>Get in touch</small>
                <h2>Have a project in mind?</h2>
                <Link href="/contact" className="btn primary">
                    Let’s talk <ArrowUpRight />
                </Link>
            </section>
        </>
    );
}
function Timeline() {
    return (
        <div className="timeline">
            {work.map((w, i) => (
                <details key={w.company} open={i === 0}>
                    <summary>
                        <div>
                            <small>{w.duration}</small>
                            <h3>{w.company}</h3>
                            <p>
                                {w.title} · {w.location}
                            </p>
                        </div>
                        <Plus />
                    </summary>
                    <ul>
                        {w.responsibilities.map((r) => (
                            <li key={r}>{r}</li>
                        ))}
                    </ul>
                </details>
            ))}
        </div>
    );
}
function ProjectPage({ p }: { p: Project }) {
    const prev = projects[(p.index + projects.length - 1) % projects.length],
        next = projects[(p.index + 1) % projects.length];
    return (
        <div className="container-x section detail">
            <Link href="/projects" className="text-link">
                <ArrowLeft /> All projects
            </Link>
            <div className="project-head">
                <div>
                    <small>
                        {p.category === 'industrial' ? 'Professional' : 'Personal'} / {p.tag}
                    </small>
                    <h1>
                        {p.title}
                        <span>.</span>
                    </h1>
                    <p>{p.description}</p>
                    <div className="tags">
                        {p.tech.map((t) => (
                            <span key={t}>{t}</span>
                        ))}
                    </div>
                    <div className="buttons">
                        <a
                            className="btn primary"
                            href={p.demoLink}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Live site <ArrowUpRight />
                        </a>
                        {p.ghLink && (
                            <a
                                className="btn outline-btn"
                                href={p.ghLink}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                GitHub <ArrowUpRight />
                            </a>
                        )}
                    </div>
                </div>
                <Gallery project={p} />
            </div>
            <div className="project-info">
                <div>
                    <small>My contribution</small>
                    <h2>
                        What I built<span>.</span>
                    </h2>
                    <p>{p.story}</p>
                    <p>{p.feature}</p>
                    <Link className="text-link" href={'/world?project=' + p.slug}>
                        <Box /> Visit the {p.place.toLowerCase()} in 3D
                    </Link>
                </div>
                <Demo project={p} />
            </div>
            <div className="next-links">
                <Link href={'/projects/' + prev.slug}>
                    <ArrowLeft />
                    {prev.title}
                </Link>
                <Link href={'/projects/' + next.slug}>
                    {next.title}
                    <ArrowRight />
                </Link>
            </div>
        </div>
    );
}
function Standard({ path }: { path: string[] }) {
    const [route, second, filter] = path;
    if (route === 'projects' && second && second !== 'filter') {
        const p = projects.find((p) => p.slug === second);
        if (!p) notFound();
        return <ProjectPage p={p} />;
    }
    const title = route === 'about' ? 'About me' : route.charAt(0).toUpperCase() + route.slice(1);
    const list = projects.filter(
        (p) =>
            !filter ||
            (filter === 'professional'
                ? p.category === 'industrial'
                : filter === 'healthcare'
                  ? p.tag === 'Healthcare'
                  : p.category === filter),
    );
    return (
        <div className="container-x section inner">
            <div className="page-title">
                <small>Majba / {title}</small>
                <h1>
                    {title}
                    <span>.</span>
                </h1>
                {['experience', 'about', 'contact'].includes(route) && <CV />}
            </div>
            {route === 'projects' && (
                <>
                    <div className="filters">
                        {filters.map((f, i) => (
                            <Link
                                aria-current={
                                    (filter || 'all') === f.toLowerCase() ? 'page' : undefined
                                }
                                key={f}
                                href={i ? '/projects/filter/' + f.toLowerCase() : '/projects'}
                            >
                                {f}
                            </Link>
                        ))}
                        <small>{list.length} projects</small>
                    </div>
                    <Cards items={list} />
                </>
            )}
            {route === 'experience' && (
                <>
                    <Timeline />
                    <Link className="btn primary" href="/projects">
                        Browse projects <ArrowRight />
                    </Link>
                </>
            )}
            {route === 'skills' && (
                <div>
                    {skills.map(([group, ...items]) => (
                        <div className="skill-row" key={group}>
                            <h3>{group}</h3>
                            <div>
                                <div className="tags">
                                    {items.map((t) => (
                                        <span key={t}>{t}</span>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-4">
                                    {projects
                                        .filter((p) => p.tech.some((t) => items.includes(t)))
                                        .map((p) => (
                                            <Link
                                                key={p.slug}
                                                href={'/projects/' + p.slug}
                                                className="text-link"
                                            >
                                                {p.title} <ArrowUpRight />
                                            </Link>
                                        ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {route === 'about' && (
                <div className="bio-page">
                    <img src="/majba.png" alt={name} />
                    <article>
                        <h2>
                            Hi, I’m Majba<span>.</span>
                        </h2>
                        <p>
                            {profile.bio} I work closely with designers and spend a lot of time
                            debugging, testing and refining layouts.
                        </p>
                        <p>
                            My first role was mentoring students at Shikhbe Shobai. I then joined Code
                            Prophet as a MERN stack developer before moving to Qligence Limited in
                            Dhaka.
                        </p>
                        <h3>Education</h3>
                        <p>
                            BSc in Computer Science and Engineering, Green University of Bangladesh
                            (2020–2024). I completed my HSC at Narail Govt. Victoria College in 2018.
                        </p>
                        <h3>Research</h3>
                        <p>
                            I worked on a government budget management system using blockchain smart
                            contracts to automate fund allocation and make public expenditure easier
                            to track.
                        </p>
                        <h3>Outside work</h3>
                        <p>I enjoy playing games, watching movies and travelling.</p>
                        <div className="buttons">
                            <Link className="btn primary" href="/experience">
                                Experience <ArrowRight />
                            </Link>
                            <Link className="btn outline-btn" href="/skills">
                                My skills
                            </Link>
                        </div>
                    </article>
                </div>
            )}
            {route === 'contact' && (
                <div className="contact">
                    <p>
                        <MapPin size={18} />
                        {profile.location} · <Clock />
                    </p>
                    <div>
                        <a href={'mailto:' + profile.email}>
                            <Mail />
                            {profile.email}
                        </a>
                        <CopyEmail />
                    </div>
                    <div>
                        <a href={'tel:' + profile.phone.replaceAll(' ', '')}>
                            <Phone />
                            {profile.phone}
                        </a>
                    </div>
                    {Object.entries(profile.socials).map(([site, url]) => (
                        <a key={site} href={url} target="_blank" rel="noopener noreferrer">
                            {site}
                            <ArrowUpRight />
                        </a>
                    ))}
                    <Link href="/world?project=contact">
                        Visit the lighthouse in 3D <Box />
                    </Link>
                </div>
            )}
            {route === 'privacy' && (
                <article>
                    <h2>What stays on your device</h2>
                    <p>
                        This portfolio saves your theme, motion preference, visited island locations
                        and fastest flight time in your browser. You can clear them in your browser’s
                        site settings.
                    </p>
                    <p>
                        Project previews use sample data. They do not place orders, book appointments
                        or send applications. This version does not include analytics or session
                        recording.
                    </p>
                    <h3>External links</h3>
                    <p>
                        When you open an external project or social profile, its own privacy practices
                        apply.
                    </p>
                    <Link className="text-link" href="/contact">
                        Contact Majba <ArrowRight />
                    </Link>
                </article>
            )}
        </div>
    );
}
export default async function Page({ params }: Props) {
    const path = (await params).route || [],
        route = path.join('/');
    if (route && !slugRoutes.includes(route)) notFound();
    if (route === 'world')
        return (
            <main id="main">
                <World full />
            </main>
        );
    return (
        <>
            <Nav route={route} />
            <main id="main">{route ? <Standard path={path} /> : <Home />}</main>
            <footer>
                <div className="container-x">
                    <Logo />
                    <span>© 2026 {name}</span>
                    {!route && <Arrival />}
                    <Link href="/privacy">Privacy</Link>
                    <Link className="text-link" href="/world">
                        <Box />
                        Explore in 3D
                    </Link>
                </div>
            </footer>
        </>
    );
}

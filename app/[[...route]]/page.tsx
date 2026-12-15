import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
    ArrowUpRight,
    ArrowRight,
    ArrowLeft,
    MapPin,
    Box,
    Plus,
    Mail,
    Phone,
    Images,
} from 'lucide-react';
import { profile, projects, work, skills, filters, slugRoutes, name, Project } from '../../content';
import { Nav, Logo, Clock, CopyEmail } from '../../components/Navigation';
import { CV } from '../../components/CV';
import { Portrait } from '../../components/Portrait';
import { Home } from '../../components/Home';
import World from '../../components/World';
import Arrival from '../../components/Arrival';
import { Demo } from '../../components/Demo';
import { Gallery } from '../../components/Gallery';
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
function Cards({ items }: { items: Project[] }) {
    return (
        <div className="cards">
            {items.map((p) => (
                <Link href={'/projects/' + p.slug} className="card" key={p.slug}>
                    <div className="screen-cover">
                        <Image
                            src={p.screens[0].src}
                            alt={p.screens[0].caption}
                            width={1440}
                            height={934}
                            sizes="(max-width:560px) 90vw, (max-width:870px) 45vw, 425px"
                        />
                        <span>
                            <Images size={15} /> {p.screens.length}
                        </span>
                    </div>
                    <div className="flex justify-between gap-4 items-center">
                        <h3>{p.title}</h3>
                        <ArrowUpRight />
                    </div>
                    <p>
                        {p.tag} · {p.tech.slice(0, 2).join(' / ')}
                    </p>
                    <span className="text-link">
                        Read more <ArrowRight />
                    </span>
                </Link>
            ))}
        </div>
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
                        {p.category === 'industrial' ? 'Professional' : 'Independent'} / {p.tag}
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
                <Gallery key={p.slug} title={p.title} screens={p.screens} />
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
                <Demo key={p.slug} project={p} />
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
                    <Portrait />
                    <article>
                        <h2>
                            Hi, I’m Majba<span>.</span>
                        </h2>
                        <p>
                            {profile.bio} I work closely with designers and spend a lot of time
                            debugging, testing and refining layouts.
                        </p>
                        <p>
                            My first role was mentoring students at Shikhbe Shobai. I then joined
                            Code Prophet as a MERN stack developer before moving to Qligence Limited
                            in Dhaka.
                        </p>
                        <h3>Education</h3>
                        <p>
                            BSc in Computer Science and Engineering, Green University of Bangladesh
                            (2020–2024). I completed my HSC at Narail Govt. Victoria College in
                            2018.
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
                        and fastest flight time in your browser. You can clear them in your
                        browser’s site settings.
                    </p>
                    <p>
                        Project previews use sample data. They do not place orders, book
                        appointments or send applications. This version does not include analytics
                        or session recording.
                    </p>
                    <h3>External links</h3>
                    <p>
                        When you open an external project or social profile, its own privacy
                        practices apply.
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

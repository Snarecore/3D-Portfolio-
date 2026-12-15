import Image from 'next/image';
import Link from 'next/link';
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Box,
    Download,
    MapPin,
    Plus,
    Mail,
    Gamepad2,
    Clapperboard,
    Plane,
    ArrowUp,
    GraduationCap,
    BookOpen,
} from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import {
    SiReact,
    SiNextdotjs,
    SiTypescript,
    SiNodedotjs,
    SiTailwindcss,
    SiMongodb,
    SiGit,
    SiJavascript,
    SiHtml5,
    SiCss3,
    SiFirebase,
    SiVisualstudiocode,
    SiFigma,
    SiVercel,
    SiUbuntu,
    SiPostman,
    SiDocker,
} from 'react-icons/si';
import { GiAbstract089 } from 'react-icons/gi';
import { technologies, tools } from '../data/skills.json';
import { profile, name, projects, work } from '../content';
import World from './World';
import { Clock, CopyEmail } from './Navigation';
import { PartitionPlayground } from './Demo';
import { Postcard, Postmark } from './Postcard';

const logos = {
    React: SiReact,
    'Next.js': SiNextdotjs,
    TypeScript: SiTypescript,
    'Node.js': SiNodedotjs,
    'Tailwind CSS': SiTailwindcss,
    MongoDB: SiMongodb,
    Git: SiGit,
    JavaScript: SiJavascript,
    HTML5: SiHtml5,
    CSS3: SiCss3,
    Firebase: SiFirebase,
    Zustand: GiAbstract089,
    'VS Code': SiVisualstudiocode,
    Figma: SiFigma,
    Vercel: SiVercel,
    Ubuntu: SiUbuntu,
    Postman: SiPostman,
    Docker: SiDocker,
};
const mainStack = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS', 'MongoDB'] as const;
const featured = [
    {
        title: 'Bazaarbound',
        scene: 'market',
        note: 'I built a dashboard where sellers can list products, follow orders and check their sales.',
    },
    {
        title: 'Delta Hospital',
        scene: 'hospital',
        note: 'I visited the hospital to learn how staff book appointments, then built the patient forms.',
    },
    {
        title: 'North End',
        scene: 'coffee',
        note: 'I connected the coffee shop’s website to a dashboard so the team can update the pages themselves.',
    },
] as const;
const partition = projects.find((p) => p.slug === 'recursive-partition')!;
const fashion = projects.find((p) => p.slug === 'fashion-time')!;
const otherProjects = projects.filter(
    (p) => p !== partition && p !== fashion && !featured.some((f) => f.title === p.title),
);

export function CV() {
    return (
        <a
            className="btn outline-btn"
            href={profile.resume}
            download="Kazi-Ziaur-Rahman-Majba-CV.pdf"
        >
            <Download /> Download CV
        </a>
    );
}

function Hero() {
    return (
        <>
            <section className="hero" aria-label="Introduction">
                <div className="contours" />
                <div className="container-x hero-layout">
                    <div className="intro">
                        <svg className="flight-path" viewBox="0 0 280 96" aria-hidden="true">
                            <path
                                d="M3 85C58 63 88 35 77 25C62 9 30 62 104 69C153 75 195 51 232 23"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeDasharray="5 7"
                                strokeLinecap="round"
                                opacity=".7"
                            />
                            <path
                                d="M234 17 277 2 264 40 252 26 246 34 244 23Z"
                                fill="currentColor"
                            />
                            <path d="M244 23 277 2 250 25 246 34Z" fill="#933c22" />
                        </svg>
                        <div className="eyebrow">
                            <i /> {profile.role}
                        </div>
                        <h1>
                            Kazi Ziaur
                            <br />
                            Rahman <em>Majba.</em>
                        </h1>
                        <p>
                            I build web apps with React, Next.js and TypeScript. My work helps shop
                            owners manage orders and patients book appointments.
                        </p>
                        <div className="buttons">
                            <a className="btn primary" href="#projects">
                                View projects <ArrowDown />
                            </a>
                            <CV />
                        </div>
                        <div className="location">
                            <MapPin size={16} /> Dhaka, BD <b /> <Clock />
                            <div className="hero-socials">
                                <a href={profile.socials.GitHub} aria-label="GitHub">
                                    <FaGithub />
                                </a>
                                <a href={profile.socials.LinkedIn} aria-label="LinkedIn">
                                    <FaLinkedinIn />
                                </a>
                                <a href={'mailto:' + profile.email} aria-label="Email Majba">
                                    <Mail size={18} />
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="island-wrap">
                        <World />
                    </div>
                </div>
            </section>
            <section className="stack-strip" aria-label="Main technologies">
                <div className="container-x">
                    {mainStack.map((item) => {
                        const Icon = logos[item];
                        return (
                            <a href="#skills" key={item}>
                                <Icon aria-hidden />
                                {item}
                            </a>
                        );
                    })}
                </div>
            </section>
        </>
    );
}

function SelectedWork() {
    return (
        <section className="container-x chapter" id="projects">
            <div className="chapter-heading">
                <h2>
                    Selected <em>work.</em>
                </h2>
                <Link className="text-link" href="/projects">
                    All projects ({projects.length}) <ArrowRight />
                </Link>
            </div>
            <div className="fashion-feature">
                <Link
                    className="screen-cover"
                    href={'/projects/' + fashion.slug}
                    aria-label="Fashion Time screenshots"
                >
                    <Image
                        src={fashion.screens[0].src}
                        width={1440}
                        height={934}
                        sizes="(max-width:760px) 89vw, 700px"
                        alt={fashion.screens[0].caption}
                    />
                </Link>
                <div>
                    <small>Independent project · E-commerce</small>
                    <h3>{fashion.title}</h3>
                    <p>{fashion.description}</p>
                    <div className="buttons">
                        <Link className="btn primary" href={'/projects/' + fashion.slug}>
                            Read more <ArrowRight />
                        </Link>
                        <a
                            href={fashion.demoLink}
                            className="text-link"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Live site <ArrowUpRight />
                        </a>
                    </div>
                </div>
            </div>
            <div className="postcards">
                {featured.map(({ title, scene, note }) => {
                    const p = projects.find((p) => p.title === title)!;
                    return (
                        <div key={p.slug}>
                            <Link href={'/projects/' + p.slug} className="postcard">
                                <Postcard scene={scene} />
                                <h3>
                                    {p.title}
                                    <ArrowUpRight />
                                </h3>
                                <p>{note}</p>
                            </Link>
                            <div className="postcard-actions">
                                <Link className="text-link" href={'/projects/' + p.slug}>
                                    Read more <ArrowRight />
                                </Link>
                                <Link
                                    href={'/world?project=' + p.slug}
                                    className="island-link"
                                    aria-label={'Visit ' + p.place + ' in 3D'}
                                >
                                    <Box size={16} /> View in 3D
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

function Workshop() {
    return (
        <>
            <section className="workshop">
                <div className="container-x chapter split-layout">
                    <div>
                        <small>Interactive project</small>
                        <h2>
                            Split the <em>canvas.</em>
                        </h2>
                        <p>
                            What happens when a React component renders two copies of itself? I
                            built Recursive Partition to play with that idea.
                        </p>
                        <p>
                            Pick H or V inside a block to divide it. You can keep going up to four
                            levels deep.
                        </p>
                        <div className="buttons">
                            <Link href={'/projects/' + partition.slug} className="text-link">
                                Read more <ArrowRight />
                            </Link>
                            <a href={partition.ghLink} className="text-link">
                                <FaGithub /> Source code
                            </a>
                        </div>
                    </div>
                    <PartitionPlayground />
                </div>
            </section>
            <section className="container-x chapter archive">
                <div className="chapter-heading">
                    <h2>
                        More projects<span>.</span>
                    </h2>
                    <Link className="text-link" href="/projects">
                        Browse by type <ArrowRight />
                    </Link>
                </div>
                {otherProjects.map((p) => (
                    <div className="archive-row" key={p.slug}>
                        <Link href={'/projects/' + p.slug}>
                            <Image src={p.image} alt="" width={48} height={48} />
                            <h3>{p.title}</h3>
                            <span>{p.tag}</span>
                            <span>{p.tech.slice(0, 2).join(' · ')}</span>
                            <span className="text-link">
                                Read more <ArrowRight size={18} />
                            </span>
                        </Link>
                        <a
                            href={p.demoLink}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={'Live site for ' + p.title}
                        >
                            Live site <ArrowUpRight size={16} />
                        </a>
                    </div>
                ))}
            </section>
        </>
    );
}

function Experience() {
    return (
        <section className="container-x chapter split-layout career" id="experience">
            <div>
                <h2>
                    Experience<em>.</em>
                </h2>
                <p>
                    I started out helping students debug their first websites. Since then, I’ve
                    worked on healthcare software in Khulna and e-commerce in Dhaka.
                </p>
                <CV />
            </div>
            <div className="job-list">
                {work.map((job, i) => (
                    <details key={job.company} open={i === 0}>
                        <summary>
                            <small>{job.duration}</small>
                            <h3>{job.company}</h3>
                            <p>
                                {job.title} · {job.location}
                            </p>
                            <Plus />
                        </summary>
                        <p>{job.summary}</p>
                        <div>{job.tags.join(' · ')}</div>
                    </details>
                ))}
                <Link href="/experience" className="text-link">
                    Full experience <ArrowRight />
                </Link>
            </div>
        </section>
    );
}

function Toolkit() {
    return (
        <section className="toolkit" id="skills">
            <div className="container-x chapter">
                <div className="chapter-heading">
                    <h2>
                        My <em>toolkit.</em>
                    </h2>
                    <Link href="/skills" className="text-link">
                        All skills <ArrowRight />
                    </Link>
                </div>
                {(
                    [
                        ['Technologies', technologies],
                        ['Tools', tools],
                    ] as const
                ).map(([title, items]) => (
                    <div className="tool-row" key={title}>
                        <h3>{title}</h3>
                        <ul>
                            {items.map(({ name, description }) => {
                                const Icon = logos[name as keyof typeof logos];
                                return (
                                    <li key={name}>
                                        {Icon && <Icon aria-hidden />}
                                        <div>
                                            {name}
                                            <span>{description}</span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    );
}

function About() {
    return (
        <section className="container-x chapter split-layout portrait" id="about">
            <figure>
                <Image
                    src="/majba.png"
                    width={959}
                    height={1280}
                    sizes="(max-width: 760px) 75vw, 380px"
                    alt={name}
                />
                <figcaption>
                    Dhaka, Bangladesh <Postmark />
                </figcaption>
            </figure>
            <div>
                <small>About me</small>
                <h2>
                    Hi, I’m <em>Majba.</em>
                </h2>
                <p>
                    I like working with designers, especially on the details that change between a
                    sketch and a working page. Where should a long product name wrap? Can someone
                    book a visit with one hand on a phone?
                </p>
                <div className="pastimes" role="group" aria-label="Outside work">
                    <span>
                        <Gamepad2 /> Gaming
                    </span>
                    <span>
                        <Clapperboard /> Movies
                    </span>
                    <span>
                        <Plane /> Travel
                    </span>
                </div>
                <Link href="/about" className="text-link">
                    More about me <ArrowRight />
                </Link>
            </div>
        </section>
    );
}
function Study() {
    return (
        <section className="container-x chapter study">
            <h2>
                Education &amp; research<span>.</span>
            </h2>
            <div>
                <div>
                    <GraduationCap />
                    <small>2020 – 2024</small>
                    <h3>Green University of Bangladesh</h3>
                    <p>BSc in Computer Science and Engineering</p>
                </div>
                <div>
                    <BookOpen />
                    <small>Blockchain research</small>
                    <h3>Tracking public spending</h3>
                    <p>
                        I worked on a government budget system that uses smart contracts to allocate
                        funds and record where the money goes.
                    </p>
                </div>
            </div>
        </section>
    );
}

function Contact() {
    return (
        <section className="reach" id="contact">
            <div className="container-x chapter">
                <div>
                    <h2>
                        Let’s <em>talk.</em>
                    </h2>
                    <div className="email-line">
                        <a href={'mailto:' + profile.email}>
                            {profile.email} <ArrowUpRight />
                        </a>
                        <CopyEmail />
                    </div>
                    <Link href="/contact" className="text-link">
                        All contact details <ArrowRight />
                    </Link>
                </div>
                <div className="social-list">
                    {Object.entries(profile.socials).map(([site, url]) => (
                        <a href={url} key={site}>
                            {site} <ArrowUpRight size={17} />
                        </a>
                    ))}
                </div>
                <a href="#main" className="circle-btn" aria-label="Back to top">
                    <ArrowUp />
                </a>
            </div>
        </section>
    );
}

export function Home() {
    return (
        <>
            <Hero />
            <SelectedWork />
            <Workshop />
            <Experience />
            <Toolkit />
            <About />
            <Study />
            <Contact />
        </>
    );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    ArrowLeft,
    Plane,
    MapPin,
    CodeXml,
    BriefcaseBusiness,
    GraduationCap,
    Layers3,
    BookOpen,
    School,
    Mail,
    House,
    ChevronRight,
    MessagesSquare,
    KeyRound,
    Play,
    Check,
    Compass,
    Braces,
    Wrench,
    Globe2,
    Cpu,
    Database,
    Bot,
    Monitor,
    Copy,
} from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { name, profile, projects, skills, work, type Project } from '../../content';
import { logos } from '../skillIcons';
import { Demo } from '../Demo';
import { detail, guideIndex, isCharacter, secret, stops, treasureIndex } from './atlas';
import './destination.css';

const categories = [
    { name: 'Development', groups: [0, 1, 2, 3] },
    { name: 'Tools & AI', groups: [4, 5] },
    { name: 'More', groups: [6, 7] },
];
const groupIcons = [Braces, Monitor, Layers3, Database, Wrench, Bot, Cpu, Globe2];
function TechTags({ items }: { items: string[] }) {
    return (
        <ul className="tech-tags">
            {items.map((item) => {
                const Logo = logos[item as keyof typeof logos];
                return (
                    <li key={item} data-tech={item}>
                        {Logo && <Logo aria-hidden />}
                        {item}
                    </li>
                );
            })}
        </ul>
    );
}

function SkillGroups() {
    const [active, setActive] = useState(0);
    return (
        <>
            <div className="skill-switch" role="group" aria-label="Skill categories">
                {categories.map(({ name }, i) => (
                    <button key={name} aria-pressed={active === i} onClick={() => setActive(i)}>
                        {name}
                    </button>
                ))}
            </div>
            <div key={active} className="skill-groups">
                {categories[active].groups.map((i) => {
                    const [title, ...items] = skills[i],
                        Icon = groupIcons[i];
                    return (
                        <section key={title}>
                            <h3>
                                <Icon size={17} />
                                {title}
                            </h3>
                            <TechTags items={items} />
                        </section>
                    );
                })}
            </div>
        </>
    );
}

function ProjectSummary({ project }: { project: Project }) {
    const [preview, setPreview] = useState(false);
    return (
        <>
            {preview ? (
                <Demo project={project} />
            ) : (
                <>
                    <div className="project-window">
                        <div>
                            <i />
                            <i />
                            <i />
                            <span>{project.tag}</span>
                        </div>
                        <img src={project.screens[0].src} alt={project.screens[0].caption} />
                    </div>
                    <p>{project.story}</p>
                    <TechTags items={project.tech} />
                </>
            )}
            <button className="card-action" onClick={() => setPreview(!preview)}>
                {preview ? (
                    <>
                        <ArrowLeft /> Back to summary
                    </>
                ) : (
                    <>
                        <Play /> Try interactive preview
                    </>
                )}
            </button>
        </>
    );
}

function ContactLinks() {
    const [copied, setCopied] = useState(false);
    return (
        <div className="contact-links">
            <div>
                <Mail />
                <a href={'mailto:' + profile.email}>{profile.email}</a>
                <button
                    aria-label={copied ? 'Email copied' : 'Copy email'}
                    onClick={async () => {
                        try {
                            await navigator.clipboard.writeText(profile.email);
                            setCopied(true);
                        } catch {
                            window.location.href = 'mailto:' + profile.email;
                        }
                    }}
                >
                    {copied ? <Check /> : <Copy />}
                </button>
            </div>
            <a href={profile.socials.LinkedIn} target="_blank" rel="noreferrer">
                <FaLinkedinIn />
                LinkedIn
                <ArrowUpRight />
            </a>
            <a href={profile.socials.GitHub} target="_blank" rel="noreferrer">
                <FaGithub />
                GitHub
                <ArrowUpRight />
            </a>
        </div>
    );
}

type Props = { index: number; visit: (i: number) => void; fly: () => void; seen: number[] };
function Entries({ index, visit, seen }: Omit<Props, 'fly'>) {
    const [tips, setTips] = useState(false);
    const location = detail(index);
    const project = projects[index];
    if (project) return <ProjectSummary project={project} />;
    switch (location?.href) {
        case '/skills':
            return <SkillGroups />;
        case '/experience':
            return (
                <ol className="career-stops">
                    {work.map((job) => (
                        <li key={job.company}>
                            <time>{job.duration}</time>
                            <h3>{job.title}</h3>
                            <div>{job.company}</div>
                            <TechTags items={job.tags} />
                        </li>
                    ))}
                </ol>
            );
        case '/#education':
            return (
                <div className="study-notes">
                    <section>
                        <GraduationCap />
                        <div>
                            <small>BSc · 2020–2024</small>
                            <h3>Green University of Bangladesh</h3>
                            <p>Computer Science and Engineering</p>
                        </div>
                    </section>
                    <section>
                        <School />
                        <div>
                            <small>HSC · 2018</small>
                            <h3>Narail Govt. Victoria College</h3>
                        </div>
                    </section>
                    <section>
                        <BookOpen />
                        <div>
                            <small>SSC · 2016</small>
                            <h3>Narail Govt. High School</h3>
                        </div>
                    </section>
                </div>
            );
        case '/about':
            return (
                <>
                    <h3>{name}</h3>
                    <div className="profile-line">
                        {profile.role} · {profile.location}
                    </div>
                    <p>{profile.bio}</p>
                    <TechTags items={['React', 'Next.js', 'TypeScript']} />
                </>
            );
    }
    if (isCharacter(index))
        return (
            <>
                <blockquote>
                    {tips
                        ? index === guideIndex
                            ? 'Take the south bridge to Project City. The computer lab is west and the university is north.'
                            : 'Take a boat around the islands, then choose Walk to step onto the nearest shore.'
                        : 'text' in location
                          ? location.text
                          : null}
                </blockquote>
                <button className="card-action" onClick={() => setTips(!tips)}>
                    {tips ? (
                        <>
                            <ArrowLeft /> Back
                        </>
                    ) : (
                        <>
                            <MessagesSquare />
                            Any travel tips?
                        </>
                    )}
                </button>
            </>
        );
    if (location?.href === '/projects')
        return (
            <>
                <div className="visit-progress">
                    <span>
                        {seen.length} of {projects.length} visited
                    </span>
                    <progress max={projects.length} value={seen.length} />
                </div>
                {projects.map((p, i) => (
                    <button key={p.slug} className="project-entry" onClick={() => visit(i)}>
                        <img loading="lazy" src={p.screens[0].src} alt="" />
                        <span>
                            {p.title}
                            <small>{p.tag}</small>
                        </span>
                        {seen.includes(i) ? <Check aria-label="Visited" /> : <ChevronRight />}
                    </button>
                ))}
            </>
        );
    if (index === secret || index === treasureIndex)
        return (
            <>
                <div className="reward-line">
                    <KeyRound />
                    {index === secret ? 'Workshop unlocked' : 'Brass key collected'}
                </div>
                <p>{'text' in location ? location.text : null}</p>
                {index === treasureIndex && (
                    <button className="card-action" onClick={() => visit(secret)}>
                        Enter secret lab <ArrowUpRight />
                    </button>
                )}
            </>
        );
    return <ContactLinks />;
}

const symbols: Record<string, typeof Compass> = {
    Skills: CodeXml,
    Experience: BriefcaseBusiness,
    Education: GraduationCap,
    Projects: Layers3,
    About: House,
    Contact: Mail,
    Mailbox: Mail,
    'Open treasure': KeyRound,
    'GitHub lab': Cpu,
};
export function Destination({ index, visit, fly, seen }: Props) {
    const { place, title } = stops[index],
        project = projects[index],
        location = detail(index);
    const Icon = symbols[title] ?? (isCharacter(index) ? MessagesSquare : Compass);
    const href = project ? '/projects/' + project.slug : (location?.href ?? '/contact');
    const label = project
        ? 'View project'
        : href === profile.socials.GitHub
          ? 'GitHub'
          : href.startsWith('mailto:')
            ? 'Email Majba'
            : href === '/contact'
              ? 'Contact'
              : href === '/projects'
                ? 'All projects'
                : 'Explore';
    return (
        <>
            <div className="destination-head" data-kind={project ? 'project' : title}>
                <svg
                    className="chart-lines"
                    viewBox="0 0 440 128"
                    preserveAspectRatio="xMaxYMid slice"
                    aria-hidden="true"
                >
                    {Array.from({ length: 15 }, (_, i) => (
                        <path
                            key={i}
                            transform={`translate(${i * 10} ${-i * 5})`}
                            d="M50 220C60 90 228 190 224 78S320 -8 324 -105"
                        />
                    ))}
                </svg>
                <div className="destination-stamp">
                    <Icon size={29} strokeWidth={1.7} />
                </div>
                <div>
                    <small>
                        <MapPin size={13} />
                        {place}
                    </small>
                    <h2>{title}</h2>
                </div>
            </div>
            <div className="destination-body" tabIndex={0} aria-label={title + ' details'}>
                <Entries index={index} visit={visit} seen={seen} />
            </div>
            <div className="destination-actions">
                <button className="btn" onClick={fly}>
                    <Plane /> Fly here
                </button>
                <Link className="btn primary" href={href}>
                    {label}
                    <ArrowUpRight />
                </Link>
            </div>
        </>
    );
}

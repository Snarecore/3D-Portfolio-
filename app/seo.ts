import type { Metadata } from 'next';
import { name, profile, projects, work } from '../content';

export const site = new URL('https://kazi-ziaur-rahman-majba.vercel.app/');
export const absolute = (path: string) => new URL(path, site).href;

const sections: Record<string, [string, string]> = {
    '': [
        `${name} | Software Engineer in Dhaka`,
        `Explore ${name}’s portfolio. A software engineer in Dhaka, Bangladesh, Majba builds React and Next.js apps for healthcare and e-commerce.`,
    ],
    about: [
        'About',
        `Meet ${name}, a software engineer in Dhaka. Read about his path from frontend development to software engineering, education and research.`,
    ],
    experience: [
        'Work Experience',
        `Follow ${name}’s career from a frontend internship at Shikhbe Shobai through Code Prophet and Qligence Limited to WEBNS Technology Ltd.`,
    ],
    skills: [
        'Technical Skills',
        `See how ${name} uses React, Next.js, TypeScript, Node.js and databases, with project examples for each technology.`,
    ],
    projects: [
        'Web Development Projects',
        `Explore ${name}’s web applications, including hospital software, online stores and interactive tools. See screenshots, demos and technical details.`,
    ],
    'projects/filter/professional': [
        'Professional Projects',
        'Browse client work in e-commerce, healthcare, retail and company websites, with screenshots and implementation notes.',
    ],
    'projects/filter/personal': [
        'Personal Projects',
        'Explore independent web apps and experiments, including a fashion store, a news reader and a recursive layout tool.',
    ],
    'projects/filter/healthcare': [
        'Healthcare Projects',
        'Explore Delta Hospital and Doctor-Hub, including appointment scheduling, hospital dashboards and patient information.',
    ],
    contact: [
        'Contact',
        `Contact ${name}, a software engineer based in Dhaka, Bangladesh. Find his email, LinkedIn, GitHub and CV.`,
    ],
    world: [
        'Interactive 3D Portfolio',
        `Visit ${name}’s interactive island. Explore web projects, skills and work experience in a 3D world built with Three.js.`,
    ],
    privacy: [
        'Privacy',
        'Learn how this portfolio stores theme preferences, island progress and settings on your device.',
    ],
};

export function isIndexable(route: string) {
    return route !== 'privacy' && !route.startsWith('projects/filter/');
}

export function pageMetadata(route: string): Metadata {
    const project = projects.find((p) => route === 'projects/' + p.slug);
    const [heading, description] = project
        ? [project.title, project.searchDescription]
        : sections[route];
    const title =
        route === '' ? heading : route === 'about' ? `About ${name}` : `${heading} | ${name}`;
    const url = absolute(route);
    const image = project
        ? {
              url: absolute(project.screens[0].src),
              alt: project.title + ' — ' + project.screens[0].caption,
          }
        : {
              url: absolute('/portfolio-card.png'),
              alt: `${name} — ${profile.role}, ${profile.location}`,
              width: 1200,
              height: 630,
          };

    return {
        title,
        description,
        alternates: { canonical: url },
        robots: {
            index: isIndexable(route) && process.env.VERCEL_ENV !== 'preview',
            follow: true,
            'max-image-preview': 'large',
        },
        openGraph: { type: 'website', siteName: name, url, title, description, images: [image] },
        twitter: { card: 'summary_large_image', title, description, images: [image] },
    };
}

export function structuredData(route: string) {
    const personId = absolute('#person');
    const websiteId = absolute('#website');
    const url = absolute(route);
    if (!route || route === 'about') {
        const employer = work.find((company) => company.roles.some((role) => !role.end));
        const person = {
            '@type': 'Person',
            '@id': personId,
            name,
            alternateName: ['Majba', 'Kazi Ziaur Rahman', 'Ziaur Rahman Majba'],
            url: site.href,
            image: absolute('/zia.jpg'),
            jobTitle: profile.role,
            homeLocation: { '@type': 'Place', name: profile.location },
            worksFor: employer && { '@type': 'Organization', name: employer.company },
            alumniOf: { '@type': 'CollegeOrUniversity', name: 'Green University of Bangladesh' },
            knowsAbout: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Web development'],
            sameAs: Object.values(profile.socials),
        };
        return {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'WebSite',
                    '@id': websiteId,
                    url: site.href,
                    name,
                    alternateName: 'Majba',
                    publisher: { '@id': personId },
                },
                {
                    '@type': 'ProfilePage',
                    '@id': url + '#profile',
                    url,
                    name: route ? `About ${name}` : name,
                    isPartOf: { '@id': websiteId },
                    mainEntity: person,
                },
            ],
        };
    }

    const project = projects.find((p) => route === 'projects/' + p.slug);
    if (project) {
        return {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project.title,
            url,
            description: project.description,
            image: absolute(project.screens[0].src),
            creator: { '@type': 'Person', '@id': personId, name, url: site.href },
            isPartOf: { '@id': websiteId },
        };
    }
}

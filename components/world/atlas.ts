import { isles } from './navigation';
import { profile, projects, stops as central } from '../../content';

export const skies = ['Auto', 'Morning', 'Sunset', 'Night'] as const;
export type Sky = (typeof skies)[number];
export const rides = ['Walk', 'Bike', 'Car', 'Boat'] as const;
export type Ride = (typeof rides)[number];
export { isles, bridges, mapX, mapY, islandAt, openWater, nearestGround } from './navigation';
export const tokens = [
    { x: 1.75, z: 2.65, name: 'React' },
    { x: -3.85, z: 0.55, name: 'Next.js' },
    { x: 3.75, z: 1.15, name: 'JavaScript' },
];
export const chest = { x: -5.65, z: 2.22 };
export const guide = { x: 0.43, z: 1.67 };
export const keeper = { x: 8, z: 8.85 };
export const lab = { x: -3.12, z: -1.14 };
export const landmarks = [
    {
        x: -1.98,
        z: -0.06,
        title: 'About',
        place: 'Garden cottage',
        icon: '⌂',
        href: '/about',
    },
    ...[
        {
            title: 'Skills',
            place: 'Computer lab',
            icon: '</>',
            href: '/skills',
        },
        {
            title: 'Experience',
            place: 'Harbour offices',
            icon: 'EX',
            href: '/experience',
        },
        {
            title: 'Education',
            place: 'University campus',
            icon: 'ED',
            href: '/#education',
        },
        {
            title: 'Projects',
            place: 'Project City',
            icon: 'PC',
            href: '/projects',
        },
        {
            title: 'Mailbox',
            place: 'Contact Island',
            icon: '@',
            href: 'mailto:' + profile.email,
        },
    ].map((landmark, i) => {
        const { x, z } = isles[i + 1];
        return { ...landmark, x, z: z - 0.4 };
    }),
    {
        ...guide,
        title: 'Talk to Mira',
        place: 'Island guide',
        icon: '?',
        href: '/projects',
        text: 'Welcome! Follow the sandy paths to collect three floating tech badges. I saw something shiny on the west beach, past the market…',
    },
    {
        ...keeper,
        title: 'Talk to Finn',
        place: 'Lighthouse keeper',
        icon: '?',
        href: '/contact',
        text: 'I keep the beacon lit after sunset. Try Night in the sky controls and see if you can follow its beam back to the harbour.',
    },
    {
        ...chest,
        title: 'Open treasure',
        place: 'West beach',
        icon: '✦',
        href: profile.socials.GitHub,
        text: 'A brass key! The hidden hatch northwest of the cottage is now open. Look for the diamond on the map.',
    },
    {
        ...lab,
        title: 'GitHub lab',
        place: 'Underground workshop',
        icon: '◇',
        href: profile.socials.GitHub,
        text: 'You found the hidden workshop. Explore Majba’s repositories, experiments and open source code.',
    },
];
export const stops = [...central, ...landmarks];
export const detail = (i: number) => landmarks[i - central.length];
export const slug = (i: number) =>
    projects[i]?.slug ?? stops[i]?.title.toLowerCase().replaceAll(' ', '-');
export const secret = stops.findIndex((stop) => stop.place === 'Underground workshop');
export const treasureIndex = stops.findIndex((stop) => stop.place === 'West beach');
export const guideIndex = stops.findIndex((stop) => stop.place === 'Island guide');
export const allBadges = (1 << tokens.length) - 1;
export function isCharacter(index: number) {
    return ['Island guide', 'Lighthouse keeper'].includes(stops[index]?.place);
}

import data from './data/projects.json';
import screenshots from './data/screenshots.json';
export { experiences as work } from './data/experience.json';

export const name = 'Kazi Ziaur Rahman Majba';
export const profile = {
    email: 'majba9399@gmail.com',
    phone: '+880 1317020309',
    location: 'Dhaka, Bangladesh',
    role: 'Software Engineer',
    resume: '/majba-cv.pdf',
    bio: 'I build web applications with React, Next.js and TypeScript, from multi-vendor marketplaces to hospital dashboards.',
    socials: {
        GitHub: 'https://github.com/kazi-ziaur-rahman-majba',
        LinkedIn: 'https://www.linkedin.com/in/kazi-ziaur-rahman-majba-a089b71ba/',
        Facebook: 'https://www.facebook.com/maj.ba.963/',
        Instagram: 'https://www.instagram.com/___majba___/',
    },
};
export const skills = [
    ['Languages', 'JavaScript', 'TypeScript', 'C++', 'Go (beginner)'],
    [
        'Front end',
        'React',
        'Next.js',
        'HTML5',
        'CSS3',
        'Tailwind CSS',
        'Bootstrap',
        'Framer Motion',
    ],
    ['State & data', 'Zustand', 'Jotai', 'TanStack Query', 'Redux', 'REST APIs'],
    ['Back end', 'Node.js', 'NestJS', 'Firebase', 'MongoDB', 'MySQL'],
    ['Tools', 'Git', 'GitHub', 'VS Code', 'Figma', 'Docker', 'Postman', 'Vercel', 'Ubuntu', 'Jest'],
    ['AI tools', 'Gemini', 'Cursor', 'Antigravity'],
    ['Foundations', 'Data structures', 'OOP', 'Blockchain', 'Smart contracts'],
    ['Languages spoken', 'Bangla', 'English', 'Hindi'],
];
const details: Record<string, [string, string, number, number, string[], string, string, string]> =
    {
        Bazaarbound: [
            'Market square',
            'E-commerce',
            -3.4,
            1.65,
            ['React', 'TypeScript', 'Jotai', 'REST APIs'],
            'I built the vendor dashboard and worked on the admin panel. Sellers can upload products, follow orders and check sales in one place.',
            'Product search, category filters, pagination and related items help customers navigate a multi-vendor catalog.',
            '#ffcf9a',
        ],
        'Delta Hospital': [
            'Hospital',
            'Healthcare',
            4.9,
            -0.85,
            ['REST APIs', 'Gemini', 'RAG'],
            'I worked across the admin dashboard, patient interface and back-end services. I also visited the hospital to gather requirements from staff.',
            'I built reusable appointment forms, physician profiles and department listings, and integrated a retrieval-based chat assistant.',
            '#b9e1e3',
        ],
        'North End': [
            'Coffee cabin',
            'Coffee & retail',
            -5.35,
            -0.55,
            ['Next.js', 'Tailwind CSS', 'REST APIs'],
            'I built the responsive website for North End Coffee Shop, connecting its pages to live content through REST APIs.',
            'I built an admin dashboard so the team could update the site without editing individual pages.',
            '#e0c8ac',
        ],
        Nextfio: [
            'Design office',
            'Company site',
            2.75,
            -3.15,
            ['Tailwind CSS', 'Responsive design', 'UI'],
            'A compact company site for visitors comparing services and looking for a point of contact.',
            'The Home, About, Services and Contact pages share a responsive layout across devices.',
            '#ccd3fb',
        ],
        'News-Wave': [
            'Radio tower',
            'News',
            -4.4,
            -3.1,
            ['React', 'Firebase'],
            'I connected a React news reader to Firebase authentication.',
            'Readers can use an existing Google or GitHub account to access the app.',
            '#f4c8af',
        ],
        'Donation Campaign': [
            'Community hall',
            'Data visualization',
            4.65,
            2.5,
            ['React', 'Tailwind CSS', 'Chart.js', 'JavaScript'],
            'I built the home and statistics views for a donation campaign.',
            'Chart.js turns the campaign’s JSON data into an interactive view of donation patterns.',
            '#eabbc4',
        ],
        'Recursive-Partition': [
            'Workshop',
            'Layout tool',
            -0.45,
            3.25,
            ['React', 'Recursion'],
            'I built an interactive canvas that divides a region horizontally or vertically.',
            'Each region can be split again or removed independently. The tree of regions drives the layout.',
            '#c2dcd0',
        ],
        'Career-Hub': [
            'Lookout',
            'Jobs',
            1.55,
            0.15,
            ['React', 'Tailwind CSS', 'Data visualization'],
            'A job application flow that connects vacancy search, job details and submitted applications.',
            'The Applied Jobs and Statistics views give applicants a way to review their progress.',
            '#d6cdf0',
        ],
        'Doctor-Hub': [
            'Beach clinic',
            'Healthcare',
            2.65,
            3.65,
            ['React', 'Tailwind CSS', 'Framer Motion'],
            'I built a responsive single-page application for healthcare information.',
            'Framer Motion transitions connect sections as the layout adapts from phones to desktop screens.',
            '#baddf5',
        ],
        'Fashion Time': [
            'Clothing shop',
            'E-commerce',
            -2.66,
            3.55,
            ['Next.js', 'TypeScript', 'TanStack Query', 'Jotai', 'Stripe'],
            'I built the storefront and admin panel with reusable components, a shared API layer and centralized state. JWT authentication and role-based permissions separate customer and admin features.',
            'At checkout, the server checks coupon codes and calculates the final price. I integrated Stripe, SSLCommerz and cash on delivery, then added payment retries, order tracking and purchase history.',
            '#c3e3eb',
        ],
    };
export const projects = data.projects.map((p, i) => {
    const [place, tag, x, z, tech, story, feature, color] = details[p.title];
    const slug = p.title.toLowerCase().replaceAll(' ', '-');
    const screens = screenshots[slug as keyof typeof screenshots].map(([file, caption]) => ({
        src: `/screens/${slug}/${file}.webp`,
        caption,
    }));
    return {
        ...p,
        place,
        tag,
        x,
        z,
        tech,
        story,
        feature,
        color,
        index: i,
        slug,
        screens,
        image: p.imgPath ? '/projects/' + p.imgPath : screens[0].src,
    };
});
export type Project = (typeof projects)[number];
export const cvBoard = { x: 0.38, z: 4.55, title: 'Preview CV', place: 'Pier' };
export const stops = [
    ...projects.map((p) => ({ x: p.x, z: p.z, title: p.title, place: p.place })),
    { x: -0.65, z: -3.45, title: 'Contact', place: 'Lighthouse' },
    cvBoard,
];
export const pages = ['projects', 'experience', 'skills', 'about', 'contact'];
export const filters = ['All', 'Professional', 'Personal', 'Healthcare'];
export const slugRoutes = [
    ...pages,
    'privacy',
    'world',
    ...projects.map((p) => 'projects/' + p.slug),
    ...filters.slice(1).map((x) => 'projects/filter/' + x.toLowerCase()),
];

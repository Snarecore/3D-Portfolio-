import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import './world.css';
import './arrival.css';
import type { Metadata } from 'next';
import { name, profile } from '../content';
export const metadata: Metadata = {
    title: { default: name + ' — Software Engineer', template: '%s — ' + name },
    description: profile.bio,
    openGraph: { title: name, description: profile.bio, type: 'website' },
};
export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
            <body>
                <script
                    dangerouslySetInnerHTML={{
                        __html: "try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch{}",
                    }}
                />
                {children}
            </body>
        </html>
    );
}

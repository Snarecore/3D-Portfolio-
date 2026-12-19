import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import './world.css';
import './home.css';
import './gallery.css';
import './arrival.css';
import type { Metadata } from 'next';
import { name } from '../content';
import { site } from './seo';

export const metadata: Metadata = {
    metadataBase: site,
    authors: [{ name, url: site.href }],
    creator: name,
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};
export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
            {/* Extensions may add body attributes before hydration, e.g. cz-shortcut-listen. */}
            <body suppressHydrationWarning>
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

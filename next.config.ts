import type { NextConfig } from 'next';
const config: NextConfig = {
    turbopack: { root: process.cwd() },
    devIndicators: false,
    async headers() {
        // Keep the downloadable CV and its reference contacts out of search results.
        return [
            {
                source: '/majba-cv.pdf',
                headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
            },
        ];
    },
};
export default config;

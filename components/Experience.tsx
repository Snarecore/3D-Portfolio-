import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { CV } from './CV';
import { ExperienceTimeline } from './ExperienceTimeline';
import styles from './experience.module.css';

export function Experience({ full = false }: { full?: boolean }) {
    const Heading = full ? 'h1' : 'h2';
    return (
        <section
            className={`container-x ${styles.layout} ${full ? 'section inner' : 'chapter ' + styles.home}`}
            id="experience"
            aria-labelledby="experience-title"
        >
            <div className={styles.intro}>
                <small>Work history</small>
                <Heading id="experience-title">
                    Experience<span>.</span>
                </Heading>
                <p>
                    I started as a frontend intern in Dhaka. Since then, I’ve built healthcare
                    software in Khulna and e-commerce tools in Dhaka.
                </p>
                <CV />
                <Image
                    className={styles.skyline}
                    src="/career-skyline.svg"
                    width={480}
                    height={230}
                    alt=""
                    loading={full ? 'eager' : 'lazy'}
                    unoptimized
                />
            </div>
            <div>
                <ExperienceTimeline expanded={full} />
                <Link
                    href={full ? '/projects' : '/experience'}
                    className={`text-link ${styles.more}`}
                >
                    {full ? 'Browse projects' : 'Full experience'} <ArrowRight size={19} />
                </Link>
            </div>
        </section>
    );
}

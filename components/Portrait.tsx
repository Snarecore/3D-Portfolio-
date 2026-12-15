import { name } from '../content';

export function Portrait() {
    return (
        <div className="zia-portrait">
            <svg viewBox="355 310 740 1000" role="img" aria-label={name}>
                {/* The silhouette uses the original zia.jpg pixel coordinates. */}
                <defs>
                    <clipPath id="zia-silhouette">
                        <path d="M515 1310 L518 1203 Q478 1203 464 1166 Q446 1126 440 1035 L438 992 L448 912 Q450 800 472 784 Q490 763 554 743 L612 716 Q623 668 646 667 L641 593 Q616 592 604 563 Q599 540 613 529 L618 509 Q602 446 687 401 Q741 374 767 406 Q809 401 843 441 Q874 486 821 507 L817 566 Q816 598 787 659 Q812 669 821 715 L893 744 Q961 755 976 782 Q997 813 997 888 Q1014 978 1010 1062 L1005 1137 Q1001 1192 986 1203 Q974 1215 934 1218 L943 1310Z" />
                    </clipPath>
                </defs>
                <image href="/zia.jpg" width="1365" height="2048" clipPath="url(#zia-silhouette)" />
            </svg>
        </div>
    );
}

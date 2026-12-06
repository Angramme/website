'use client';

import Link from 'next/link';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';


// The arrow trails the word, so the word itself starts on the column line.
function Inner({ children, disabled }: Readonly<{ children: React.ReactNode, disabled?: boolean }>) {
    return (
        <>
            <span className='text-[var(--foreground)] md:text-[var(--art)] group-hover/link:text-[var(--accent)]'>
                {children}
            </span>
            <ArrowOutwardIcon fontSize="inherit" className={`ml-[0.1em] ${disabled ? 'text-[var(--foreground)]' : 'text-[var(--accent)]'}`} />
        </>
    );
}

// From md the link's box is trimmed to cap height, so its capitals hang from the row line like the title's, and the
// nav's whole fields are cleared of art instead of a box behind each link.
const linkClass = 'group/link max-md:bg-[var(--background)] md:[text-box:trim-both_cap_alphabetic]';

export default function Llink({ href, onClick, target, children, disabled }: Readonly<{ onClick?: () => void, href?: string, children: React.ReactNode, target?: string, disabled?: boolean }>) {
    if (href && onClick) throw new Error('Llink: cannot have both href and onClick');
    return (
        href ?
            <Link
                href={href}
                onClick={onClick}
                target={target}
                className={`${linkClass} ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
            >
                <Inner disabled={disabled}>
                    {children}
                </Inner>
            </Link>
            :
            <span
                onClick={onClick}
                className={`${linkClass} ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
            >
                <Inner disabled={disabled}>
                    {children}
                </Inner>
            </span>
    );
}
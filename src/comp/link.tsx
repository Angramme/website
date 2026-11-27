'use client';

import Link from 'next/link';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';


function Inner({ children, disabled }: Readonly<{ children: React.ReactNode, disabled?: boolean }>) {
    return (
        <>
            <ArrowOutwardIcon fontSize="inherit" className={disabled ? 'text-[var(--foreground)]' : 'text-[var(--accent)]'} />
            <span className='text-[var(--foreground)] md:text-[var(--art)] group-hover/link:text-[var(--accent)]'>
                {children}
            </span>
        </>
    );
}

export default function Llink({ href, onClick, target, children, disabled }: Readonly<{ onClick?: () => void, href?: string, children: React.ReactNode, target?: string, disabled?: boolean }>) {
    if (href && onClick) throw new Error('Llink: cannot have both href and onClick');
    return (
        href ?
            <Link
                href={href}
                onClick={onClick}
                target={target}
                className={`group/link bg-[var(--background)] ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
            >
                <Inner disabled={disabled}>
                    {children}
                </Inner>
            </Link>
            :
            <span
                onClick={onClick}
                className={`group/link bg-[var(--background)] ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
            >
                <Inner disabled={disabled}>
                    {children}
                </Inner>
            </span>
    );
}
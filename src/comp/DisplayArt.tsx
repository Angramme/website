"use client";

import Canvas from "@/comp/canvas";
import dancing_shapes from "../lib/animated_backgrounds/dancing_shapes";
import lines from "../lib/animated_backgrounds/lines";
import lines2 from "../lib/animated_backgrounds/lines2";
import grids from "../lib/animated_backgrounds/grids";
import boids from "../lib/animated_backgrounds/boids";
// import dots from "../lib/animated_backgrounds/dots";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Runner } from "@/lib/animated_backgrounds/interface";
import is_mobile from "@/lib/is_mobile";
import Tooltip from '@mui/material/Tooltip';

const ART: [Runner, string][] = [
    [dancing_shapes, "dancing shapes"],
    [lines, "lines"],
    [lines2, "lines 2"],
    [grids, "grids"],
    [boids, "boids"],
    //[dots, "dots"],
];

const duration = 10000;

// Hand-drawn so all four share one 16×16 box and stroke, and so read as the same size. Sized 1em, like the link arrows.
const ICONS = {
    prev: <polyline points="11,1.5 4.5,8 11,14.5" />,
    next: <polyline points="5,1.5 11.5,8 5,14.5" />,
    pause: <path d="M5 1.5v13M11 1.5v13" />,
    play: <polygon points="4,1.5 13,8 4,14.5" />,
};

function IconButton({ icon, title, onClick }: { icon: keyof typeof ICONS, title: string, onClick: () => void }) {
    return <Tooltip title={title}>
        <button onClick={onClick} aria-label={title} className="block hover:text-[var(--accent)]">
            <svg viewBox="0 0 16 16" className="w-[1em] h-[1em] fill-none stroke-current" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
                {ICONS[icon]}
            </svg>
        </button>
    </Tooltip>;
}

function Controls({ left, right, name }: { left: () => void, right: () => void, name: string }) {
    const [shuffleOn, setShuffleOn] = useState(true);

    useEffect(() => {
        if (shuffleOn) {
            const timeout = setInterval(right, duration);
            return () => { clearInterval(timeout) };
        }
    }, [shuffleOn, right]);

    // Grid item of the page: column 5, row 1. Icons sit in the cell's top-right corner; the art's name
    // hangs from the cell's vertical middle.
    return <div className="hidden md:block relative col-start-5 row-start-1 text-[clamp(1.125rem,2vw,2rem)] text-[var(--art)]">
        <div className="absolute top-0 right-0 flex gap-[1em] bg-[var(--background)]">
            <IconButton
                icon={shuffleOn ? "pause" : "play"}
                title={shuffleOn ? "shuffling - click to pause" : "paused - click to resume shuffling"}
                onClick={() => setShuffleOn(x => !x)} />
            <IconButton icon="prev" title="previous animation" onClick={left} />
            <IconButton icon="next" title="next animation" onClick={right} />
        </div>
        <div className="absolute top-1/2 right-0 bg-[var(--background)] [text-box:trim-both_cap_alphabetic]">
            {name}
        </div>
    </div>;
}

export default function DisplayArt() {
    const [artpiece, setArtpiece] = useState(0);
    const name = useMemo(() => ART[artpiece][1], [artpiece]);
    const func = useMemo(() => ART[artpiece][0], [artpiece]);

    const left = useCallback(() => {
        setArtpiece(a => (a - 1 + ART.length) % ART.length);
    }, []);
    const right = useCallback(() => {
        setArtpiece(a => (a + 1) % ART.length);
    }, []);

    return <>
        <Canvas
            script={runArt}
            args={{ func, duration }}
            className="opacity-[0.55] fixed top-0 left-0 w-screen h-screen z-[-2]" />
        <Controls left={left} right={right} name={name} />
    </>
}

function runArt(CAN: HTMLCanvasElement, { func }: { func: Runner }) {
    type EventBundle = { t: string, cb: EventListener, opt?: AddEventListenerOptions };
    const eventListenerCleanup: EventBundle[] = [];
    const safeAddEventListener = (t: string, cb: EventListener, opt?: AddEventListenerOptions) => {
        eventListenerCleanup.push({ t, cb, opt });
        window.addEventListener(t, cb, opt);
    };
    const cleanupEventListeners = () => {
        for (const { t, cb, opt } of eventListenerCleanup) {
            window.removeEventListener(t, cb, opt);
        }
    };

    const is_phone = is_mobile();

    // Cursor lens the art applies to its shapes' origins: points near the cursor are pushed outward, so shapes
    // spread around it without being resized. The lens eases after the cursor and fades in/out with it.
    const LENS_STRENGTH = .15;  // outward push at the centre, as a fraction of the distance to the cursor
    const LENS_RADIUS = .25;    // falloff, as a fraction of the canvas height
    const lens = { x: 0, y: 0, tx: 0, ty: 0, s: 0, on: 0 };
    safeAddEventListener("pointermove", e => {
        const p = e as PointerEvent;
        lens.tx = p.clientX;
        lens.ty = p.clientY;
        if (!lens.on) { lens.x = lens.tx; lens.y = lens.ty; }
        lens.on = 1;
    });
    safeAddEventListener("mouseout", e => { if (!(e as MouseEvent).relatedTarget) lens.on = 0; });
    let lensFrame = 0;
    const easeLens = () => {
        lens.x += (lens.tx - lens.x) * .12;
        lens.y += (lens.ty - lens.y) * .12;
        lens.s += (lens.on * LENS_STRENGTH - lens.s) * .06;
        lensFrame = requestAnimationFrame(easeLens);
    };
    easeLens();
    // Cells for grid-based art, read off the page grid: each column split into 4 square cells (5-column layout) or
    // 2 (2-column layout), stacked down the content height. Gutters and margins stay empty.
    let artCells = { size: 90, xs: [] as number[], ys: [] as number[] };
    const measureCells = () => {
        const main = document.querySelector("main");
        if (!main) return;
        const cs = getComputedStyle(main);
        const cols = cs.gridTemplateColumns.split(" ").map(parseFloat);
        const gap = parseFloat(cs.columnGap);
        const perColumn = cols.length >= 5 ? 4 : 2;
        const size = cols[0] / perColumn;
        const xs: number[] = [];
        let left = parseFloat(cs.paddingLeft);
        for (const w of cols) {
            for (let k = 0; k < perColumn; k++) xs.push(left + k * size);
            left += w + gap;
        }
        const ys: number[] = [];
        const bottom = main.clientHeight - parseFloat(cs.paddingBottom);
        for (let top = parseFloat(cs.paddingTop); top + size <= bottom + .5; top += size) ys.push(top);
        artCells = { size, xs, ys };
    };
    measureCells();
    safeAddEventListener("resize", measureCells);

    const warp = (x: number, y: number): [number, number] => {
        if (lens.s < 1e-3) return [x, y];
        const dx = x - lens.x, dy = y - lens.y;
        const R = LENS_RADIUS * CAN.height;
        const k = lens.s * Math.exp(-(dx * dx + dy * dy) / (R * R));
        return [x + dx * k, y + dy * k];
    };

    // const start = Date.now();
    // const transition_duration = 400;
    // const transition = () => Math.max(Date.now() - start - duration + transition_duration, 0) / transition_duration;

    const cleanup_fonc = func({
        canvas: CAN,
        is_phone,
        safeAddEventListener,
        darkmode: window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches,
        getwinsize: () => {
            return [
                CAN.width = CAN.offsetWidth | 0,
                CAN.height = CAN.offsetHeight | 0,
            ];
        },
        isVisible: () => true,
        transition: () => 0,
        warp,
        cells: () => artCells,
    });

    return function cleanup() {
        cleanup_fonc();
        cleanupEventListeners();
        cancelAnimationFrame(lensFrame);
    };
}
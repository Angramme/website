"use client";

import Canvas from "@/comp/canvas";
import dancing_shapes from "../lib/animated_backgrounds/dancing_shapes";
import lines from "../lib/animated_backgrounds/lines";
import lines2 from "../lib/animated_backgrounds/lines2";
import grids from "../lib/animated_backgrounds/grids";
import boids from "../lib/animated_backgrounds/boids";
// import dots from "../lib/animated_backgrounds/dots";
import { useEffect, useState } from "react";
import { Runner } from "@/lib/animated_backgrounds/interface";
import is_mobile from "@/lib/is_mobile";

// Played in this order, each for `duration` ms, looping.
const ART: Runner[] = [
    grids,
    lines2,
    boids,
    lines,
    dancing_shapes,
    //dots,
];

const duration = 10000;

export default function DisplayArt() {
    const [artpiece, setArtpiece] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => setArtpiece(a => (a + 1) % ART.length), duration);
        return () => clearInterval(interval);
    }, []);

    // The art draws in the canvas's text colour, then each column is recoloured in its own (see runArt).
    return <Canvas
        script={runArt}
        args={{ func: ART[artpiece], duration }}
        className="fixed top-0 left-0 w-screen h-screen z-[-2] text-[var(--art)]" />;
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
        const box = CAN.getBoundingClientRect();
        lens.tx = p.clientX - box.left;
        lens.ty = p.clientY - box.top;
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
    // Where the art keeps clear of the page's text, instead of the text sitting on black boxes that cut the art: the
    // rects (canvas px: CSS px from the canvas's top-left) of every element marked data-art-avoid, padded, and further
    // at the bottom to take in descenders hanging below a cap-trimmed box. data-art-avoid="md" applies only from md, for
    // blocks that only hold together at that layout.
    type Rect = { x: number, y: number, w: number, h: number };
    const AVOID_PAD = 6;
    const DESCENDER_PAD = .22;  // of the box's height
    let avoidRects: Rect[] = [];
    const avoidEls = [...document.querySelectorAll("[data-art-avoid]")];
    const measureAvoid = () => {
        const box = CAN.getBoundingClientRect();
        const md = matchMedia("(min-width: 768px)").matches;
        avoidRects = avoidEls
            .filter(el => md || (el as HTMLElement).dataset.artAvoid !== "md")
            .map(el => el.getBoundingClientRect())
            .filter(r => r.width && r.height)
            .map(r => ({
                x: r.left - box.left - AVOID_PAD,
                y: r.top - box.top - AVOID_PAD,
                w: r.width + 2 * AVOID_PAD,
                h: r.height * (1 + DESCENDER_PAD) + 2 * AVOID_PAD,
            }));
        rebuildFreeCells();
    };
    // Signed distance (canvas px) from a point to the nearest avoided rect: negative inside one.
    const clearance = (x: number, y: number) => {
        let best = Infinity;
        for (const r of avoidRects) {
            const dx = Math.max(r.x - x, 0, x - r.x - r.w), dy = Math.max(r.y - y, 0, y - r.y - r.h);
            const d = dx || dy ? Math.hypot(dx, dy) : -Math.min(x - r.x, r.x + r.w - x, y - r.y, r.y + r.h - y);
            best = Math.min(best, d);
        }
        return best;
    };

    // Cells for grid-based art, read off the page grid: each column split into 4 square cells (5-column layout) or
    // 2 (2-column layout), stacked down the content height, keeping those inside the canvas (all of them below md;
    // columns 4–5 from md). Gutters and margins stay empty, and so does any cell touching an avoided rect, so shapes
    // end on cell edges rather than being cut.
    let grid = { size: 90, xs: [] as number[], ys: [] as number[] };
    let artCells = { size: 90, list: [] as [number, number][] };
    const rebuildFreeCells = () => {
        const { size, xs, ys } = grid;
        const list: [number, number][] = [];
        for (const x of xs) for (const y of ys) {
            if (!avoidRects.some(r => x < r.x + r.w && r.x < x + size && y < r.y + r.h && r.y < y + size)) list.push([x, y]);
        }
        artCells = { size, list };
    };
    const measureCells = () => {
        const main = document.querySelector("main");
        if (!main) return;
        const cs = getComputedStyle(main);
        const box = CAN.getBoundingClientRect();
        const cols = cs.gridTemplateColumns.split(" ").map(parseFloat);
        const gap = parseFloat(cs.columnGap);
        const perColumn = cols.length >= 5 ? 4 : 2;
        const size = cols[0] / perColumn;
        const inside = (v: number, origin: number, extent: number) => v >= origin - .5 && v + size <= origin + extent + .5;
        const xs: number[] = [];
        let left = parseFloat(cs.paddingLeft);
        for (const w of cols) {
            for (let k = 0; k < perColumn; k++) xs.push(left + k * size);
            left += w + gap;
        }
        const ys: number[] = [];
        const bottom = main.clientHeight - parseFloat(cs.paddingBottom);
        for (let top = parseFloat(cs.paddingTop); top + size <= bottom + .5; top += size) ys.push(top);
        grid = {
            size,
            xs: xs.filter(x => inside(x, box.left, box.width)).map(x => x - box.left),
            ys: ys.filter(y => inside(y, box.top, box.height)).map(y => y - box.top),
        };
        rebuildFreeCells();
        // The column colour bands (see --columns in globals.css), in canvas px: each column to the middle of the gutter
        // after it, the first and last out to the canvas's edges.
        const colours = cols.map((_, k) => cs.getPropertyValue(`--c${k + 1}`).trim());
        bands = cols.map((w, k) => {
            const from = k === 0 ? 0 : parseFloat(cs.paddingLeft) + k * (w + gap) - gap / 2 - box.left;
            const to = k === cols.length - 1 ? box.width : parseFloat(cs.paddingLeft) + (k + 1) * (w + gap) - gap / 2 - box.left;
            return { x: from, w: to - from, colour: colours[k] };
        });
    };
    let bands: { x: number, w: number, colour: string }[] = [];
    measureCells();
    measureAvoid();
    safeAddEventListener("resize", measureCells);
    safeAddEventListener("resize", measureAvoid);
    // Text boxes also move without a window resize, e.g. when the web fonts arrive.
    const avoidObserver = new ResizeObserver(measureAvoid);
    for (const el of avoidEls) avoidObserver.observe(el);
    document.fonts.ready.then(measureAvoid);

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
        darkmode: true,  // the site is always dark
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
        clearance,
        ink: getComputedStyle(CAN).color,
    });

    // Recolour whatever the art drew in each column band, keeping its alpha (source-atop paints only over existing
    // pixels). This loop starts after the art's, so each frame its callback runs after the art has drawn.
    const ctx = CAN.getContext("2d")!;
    let bandFrame = 0;
    const recolour = () => {
        ctx.save();
        ctx.globalCompositeOperation = "source-atop";
        for (const b of bands) {
            ctx.fillStyle = b.colour;
            ctx.fillRect(b.x, 0, b.w, CAN.height);
        }
        ctx.restore();
        bandFrame = requestAnimationFrame(recolour);
    };
    recolour();

    return function cleanup() {
        cleanup_fonc();
        cleanupEventListeners();
        avoidObserver.disconnect();
        cancelAnimationFrame(lensFrame);
        cancelAnimationFrame(bandFrame);
    };
}
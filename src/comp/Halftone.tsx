"use client";

import { StaticImageData } from "next/image";
import { useEffect, useRef } from "react";

// A photo as an amplitude-modulated print halftone, like a newspaper screen: every device pixel is inked when the photo's
// brightness there beats a 45° cosine screen, so highlights become small dots, mid-greys a checkerboard, and near-white
// solid ink with small holes. Ink is the element's text colour on a transparent canvas, so the photo's dark backdrop
// stays bare and is the page's own background. The photo is cropped to cover the box like object-cover, anchored at
// focusY (0 top, 1 bottom), zoomed in by ZOOM. The screen has DOTS_ACROSS dots across the box and is redrawn when the
// box resizes.
const DOTS_ACROSS = 110;
const CONTRAST = 1.1;
const BLACK_POINT = 0.12;  // brightness at or below this prints nothing, so the backdrop has no stray dots
const ZOOM = 1.3;  // crop past object-cover to bring the face up
const SOFTNESS = 0.1;  // brightness band over which a pixel fades from bare to inked: antialiases the dot edges

export default function Halftone({ src, alt, focusY = 0.5, ...rest }: { src: StaticImageData, alt: string, focusY?: number } & React.CanvasHTMLAttributes<HTMLCanvasElement>) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const img = new Image();
        img.src = src.src;

        const draw = () => {
            if (!img.complete || !img.naturalWidth) return;
            const dpr = devicePixelRatio || 1;
            const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
            if (!w || !h) return;
            canvas.width = w;
            canvas.height = h;

            // The cropped photo in grey, at device-pixel size, drawn into the canvas only to read it back.
            const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
            const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
            const sw = w / scale / ZOOM, sh = h / scale / ZOOM;
            ctx.filter = `grayscale(1) contrast(${CONTRAST})`;
            ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * focusY, sw, sh, 0, 0, w, h);
            ctx.filter = "none";
            const out = ctx.getImageData(0, 0, w, h);
            const px = out.data;

            const [r, g, b] = getComputedStyle(canvas).color.match(/\d+/g)!.map(Number);
            const k = 2 * Math.PI / (w / DOTS_ACROSS) * Math.SQRT1_2;  // screen frequency, folded with the 45° turn
            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const i = (y * w + x) * 4;
                    const lum = (px[i] / 255 - BLACK_POINT) / (1 - BLACK_POINT);
                    const screen = 0.5 + 0.25 * (Math.cos((x + y) * k) + Math.cos((y - x) * k));
                    const ink = Math.min(1, Math.max(0, (lum - screen) / SOFTNESS + 0.5));
                    px[i] = r; px[i + 1] = g; px[i + 2] = b;
                    px[i + 3] = ink * 255;
                }
            }
            ctx.putImageData(out, 0, 0);
        };

        img.onload = draw;
        const ro = new ResizeObserver(draw);
        ro.observe(canvas);
        return () => { ro.disconnect(); img.onload = null; };
    }, [src, focusY]);

    return <canvas ref={ref} role="img" aria-label={alt} {...rest} />;
}

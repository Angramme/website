"use client";

import { useEffect, useRef } from "react";

// The title is sized by row height and the columns by viewport width, so on tall, narrow screens "Ozieblowski"
// runs into column 4 where the photo sits. This sets data-tight on the page grid when that happens; the photo
// then moves to the empty top-left cell (see page.tsx). The 5 columns mirror main's md grid.
export default function FitWatcher() {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const main = ref.current?.closest("main");
        const surname = main?.querySelector("[data-surname]");
        if (!main || !surname) return;

        const check = () => {
            const cs = getComputedStyle(main);
            const pad = parseFloat(cs.paddingLeft), gap = parseFloat(cs.columnGap);
            const col = (main.clientWidth - 2 * pad - 4 * gap) / 5;
            const col4 = main.getBoundingClientRect().left + pad + 3 * (col + gap);
            main.dataset.tight = String(surname.getBoundingClientRect().right > col4);
        };
        const ro = new ResizeObserver(check);
        ro.observe(main);
        ro.observe(surname);
        document.fonts.ready.then(check);
        return () => ro.disconnect();
    }, []);

    return <span ref={ref} hidden />;
}
